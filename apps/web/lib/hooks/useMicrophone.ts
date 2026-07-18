"use client";

import { useCallback, useRef, useState } from "react";

// Gemini's inline-audio input doesn't officially support audio/webm (the browser
// MediaRecorder default) — prefer audio/ogg where the platform can record it.
const MIME_TYPE_PREFERENCE = ["audio/ogg;codecs=opus", "audio/ogg", "audio/webm;codecs=opus", "audio/webm"];

const MAX_RECORDING_MS = 60_000;

export type MicrophoneErrorReason = "permission-denied" | "no-microphone" | "unsupported" | "unknown";

export class MicrophoneAccessError extends Error {
  reason: MicrophoneErrorReason;

  constructor(reason: MicrophoneErrorReason, message: string) {
    super(message);
    this.name = "MicrophoneAccessError";
    this.reason = reason;
  }
}

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  return MIME_TYPE_PREFERENCE.find((type) => MediaRecorder.isTypeSupported(type));
}

function toMicrophoneAccessError(error: unknown): MicrophoneAccessError {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      return new MicrophoneAccessError("permission-denied", "Microphone access was denied.");
    }
    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return new MicrophoneAccessError("no-microphone", "No microphone was found on this device.");
    }
  }
  return new MicrophoneAccessError("unknown", "Couldn't access the microphone.");
}

export function useMicrophone() {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopResolverRef = useRef<((blob: Blob) => void) | null>(null);

  const cleanupStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
  }, []);

  const startRecording = useCallback(async (): Promise<void> => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      throw new MicrophoneAccessError("unsupported", "Voice input isn't supported in this browser.");
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      throw toMicrophoneAccessError(error);
    }

    const mimeType = pickMimeType();
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    chunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
      chunksRef.current = [];
      cleanupStream();
      setIsRecording(false);
      stopResolverRef.current?.(blob);
      stopResolverRef.current = null;
    };

    streamRef.current = stream;
    mediaRecorderRef.current = recorder;
    recorder.start();
    setIsRecording(true);

    stopTimerRef.current = setTimeout(() => {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    }, MAX_RECORDING_MS);
  }, [cleanupStream]);

  /** Resolves with the recorded clip once MediaRecorder flushes its final chunk. */
  const stopRecording = useCallback((): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state !== "recording") {
        reject(new Error("Not currently recording"));
        return;
      }
      stopResolverRef.current = resolve;
      recorder.stop();
    });
  }, []);

  const cancelRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state === "recording") {
      stopResolverRef.current = null;
      recorder.onstop = null;
      recorder.stop();
    }
    cleanupStream();
    setIsRecording(false);
  }, [cleanupStream]);

  return { isRecording, startRecording, stopRecording, cancelRecording };
}
