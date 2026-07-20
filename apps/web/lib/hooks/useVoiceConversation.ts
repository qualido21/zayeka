"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Gemini's inline-audio input doesn't officially list audio/webm (the Chrome MediaRecorder
// default) — prefer audio/ogg where the platform can record it. webm transcribes in practice.
const MIME_TYPE_PREFERENCE = ["audio/ogg;codecs=opus", "audio/ogg", "audio/webm;codecs=opus", "audio/webm"];

// VAD tuning (all wall-clock ms)
const CALIBRATION_MS = 350; // measure ambient noise floor before arming speech detection
const SILENCE_END_MS = 1100; // this much quiet after speech = end of utterance
const MIN_SPEECH_MS = 250; // shorter bursts are treated as noise, not speech
const MAX_UTTERANCE_MS = 15_000; // hard cap per turn
const NO_SPEECH_TIMEOUT_MS = 9_000; // listening but nothing said → give the mic back

export type VoiceStatus = "idle" | "listening" | "thinking" | "speaking";

export interface VoiceTurnResult {
  transcript: string;
  reply: string;
  data: Record<string, unknown>;
}

export class MicAccessError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MicAccessError";
  }
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MIME_TYPE_PREFERENCE.find((type) => MediaRecorder.isTypeSupported(type));
}

function micError(error: unknown): MicAccessError {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return new MicAccessError("Microphone access was denied — you can allow it in your browser settings, or type instead.");
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return new MicAccessError("No microphone was found on this device.");
    }
  }
  return new MicAccessError("Couldn't access the microphone.");
}

interface UtteranceOptions {
  stream: MediaStream;
  analyser: AnalyserNode;
  onLevel: (level: number) => void;
  isActive: () => boolean;
  forceStopRef: { current: (() => void) | null };
}

/** Records one utterance with silence-based end detection. Resolves null if no speech was heard. */
function recordUtterance({ stream, analyser, onLevel, isActive, forceStopRef }: UtteranceOptions): Promise<Blob | null> {
  return new Promise((resolve) => {
    const mimeType = pickMimeType();
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    const samples = new Float32Array(analyser.fftSize);

    const t0 = performance.now();
    let noiseSum = 0;
    let noiseCount = 0;
    let threshold = Infinity; // armed after calibration
    let speechStartedAt = 0;
    let lastVoiceAt = 0;
    let raf = 0;
    let heardSpeech = false;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      cancelAnimationFrame(raf);
      forceStopRef.current = null;
      onLevel(0);
      const spokeLongEnough = heardSpeech && lastVoiceAt - speechStartedAt >= MIN_SPEECH_MS;
      resolve(spokeLongEnough ? new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" }) : null);
    };

    const stop = () => {
      if (recorder.state === "recording") recorder.stop();
    };
    // "Tap to send now" manual override while the VAD is counting silence.
    forceStopRef.current = () => {
      heardSpeech = true;
      if (speechStartedAt === 0) speechStartedAt = t0;
      lastVoiceAt = performance.now();
      stop();
    };

    recorder.start();

    const tick = () => {
      if (!isActive()) return stop();
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
      const rms = Math.sqrt(sum / samples.length);
      onLevel(Math.min(1, rms * 9));

      const now = performance.now();
      const elapsed = now - t0;

      if (elapsed < CALIBRATION_MS) {
        noiseSum += rms;
        noiseCount += 1;
      } else if (threshold === Infinity) {
        const noiseFloor = noiseCount ? noiseSum / noiseCount : 0;
        threshold = Math.max(0.012, noiseFloor * 2.5 + 0.006);
      } else {
        if (rms >= threshold) {
          if (!heardSpeech) {
            heardSpeech = true;
            speechStartedAt = now;
          }
          lastVoiceAt = now;
        }
        if (heardSpeech && now - lastVoiceAt >= SILENCE_END_MS) return stop();
        if (!heardSpeech && elapsed >= NO_SPEECH_TIMEOUT_MS) return stop();
      }
      if (elapsed >= MAX_UTTERANCE_MS) return stop();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

/** Splits a reply into speakable chunks (sentences, tiny ones merged forward) so synthesis can be
 *  parallelized and playback can begin after the FIRST sentence instead of the whole reply. */
function splitIntoSpeakableChunks(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    current = current ? `${current} ${sentence}` : sentence;
    if (current.length >= 40) {
      chunks.push(current);
      current = "";
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [text];
}

export interface UseVoiceConversationOptions {
  /** Runs one full backend turn for a recorded clip; returns the reply text + response payload. */
  runTurn: (blob: Blob) => Promise<VoiceTurnResult>;
  /** Fetches synthesized speech for a reply (base64), or null to skip playback. */
  fetchSpeech: (text: string) => Promise<string | null>;
  /** Called once per sentence chunk right as its audio starts playing (or immediately, as a
   *  fallback, if that chunk's speech failed to synthesize/decode) — drives on-screen text that
   *  reveals in step with what's being spoken instead of dumping the whole reply up front. */
  onReplyChunk: (chunk: string, isFirst: boolean) => void;
  onNoSpeech: () => void;
  onError: (message: string) => void;
  /** Return false to end the conversation loop after a turn (e.g. session turn cap reached). */
  shouldContinue: (turn: VoiceTurnResult) => boolean;
}

export function useVoiceConversation(options: UseVoiceConversationOptions) {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [micLevel, setMicLevel] = useState(0);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const activeRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const playbackSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const forceStopRef = useRef<(() => void) | null>(null);

  const cleanup = useCallback(() => {
    activeRef.current = false;
    forceStopRef.current?.();
    try {
      playbackSourceRef.current?.stop();
    } catch {
      /* already stopped */
    }
    playbackSourceRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setMicLevel(0);
    setStatus("idle");
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const stopConversation = useCallback(() => cleanup(), [cleanup]);

  /** Skips the current agent speech (playback) — the loop then reopens the mic. */
  const skipSpeech = useCallback(() => {
    try {
      playbackSourceRef.current?.stop();
    } catch {
      /* already stopped */
    }
  }, []);

  /** During listening: send what we have right now instead of waiting for the silence timer. */
  const sendNow = useCallback(() => {
    forceStopRef.current?.();
  }, []);

  const startConversation = useCallback(async () => {
    if (activeRef.current) return;

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      optionsRef.current.onError("Voice input isn't supported in this browser — please type instead.");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch (error) {
      optionsRef.current.onError(micError(error).message);
      return;
    }

    activeRef.current = true;
    streamRef.current = stream;
    const audioContext = audioContextRef.current ?? new AudioContext();
    audioContextRef.current = audioContext;
    if (audioContext.state === "suspended") await audioContext.resume();
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;
    audioContext.createMediaStreamSource(stream).connect(analyser);

    try {
      while (activeRef.current) {
        setStatus("listening");
        const blob = await recordUtterance({
          stream,
          analyser,
          onLevel: setMicLevel,
          isActive: () => activeRef.current,
          forceStopRef,
        });
        if (!activeRef.current) break;

        if (!blob) {
          optionsRef.current.onNoSpeech();
          break;
        }

        setStatus("thinking");
        let turn: VoiceTurnResult;
        try {
          turn = await optionsRef.current.runTurn(blob);
        } catch (error) {
          optionsRef.current.onError(error instanceof Error ? error.message : "Something went wrong — please try again.");
          break;
        }
        if (!activeRef.current) break;

        // Sentence-chunked: every sentence synthesizes in PARALLEL, playback runs in order, and
        // each chunk's TEXT is revealed right as its audio starts — so the transcript rolls out in
        // step with the voice instead of appearing all at once before speech begins.
        const chunks = splitIntoSpeakableChunks(turn.reply);
        const speechPromises = chunks.map((chunk) => optionsRef.current.fetchSpeech(chunk).catch(() => null));
        let skipped = false;
        for (let i = 0; i < chunks.length; i++) {
          if (!activeRef.current) break;
          const speech = await speechPromises[i];
          if (!activeRef.current) break;

          // Skipped, or this chunk's TTS failed: reveal the text immediately with no audio, so
          // nothing is silently dropped from the transcript.
          if (skipped || !speech) {
            optionsRef.current.onReplyChunk(chunks[i], i === 0);
            continue;
          }

          setStatus("speaking");
          let revealed = false;
          try {
            const buffer = await audioContext.decodeAudioData(base64ToArrayBuffer(speech));
            optionsRef.current.onReplyChunk(chunks[i], i === 0);
            revealed = true;
            await new Promise<void>((resolve) => {
              const source = audioContext.createBufferSource();
              playbackSourceRef.current = source;
              source.buffer = buffer;
              source.connect(audioContext.destination);
              source.onended = () => resolve();
              // Tap-to-skip stops the current source; treat it as skipping the rest of the reply
              // (remaining chunks still reveal their text below, just without audio).
              const originalStop = source.stop.bind(source);
              source.stop = (...stopArgs: Parameters<AudioBufferSourceNode["stop"]>) => {
                skipped = true;
                originalStop(...stopArgs);
              };
              source.start();
            });
          } catch {
            if (!revealed) optionsRef.current.onReplyChunk(chunks[i], i === 0);
          }
          playbackSourceRef.current = null;
        }

        if (!optionsRef.current.shouldContinue(turn)) break;
      }
    } finally {
      cleanup();
    }
  }, [cleanup]);

  return { status, micLevel, startConversation, stopConversation, skipSpeech, sendNow };
}
