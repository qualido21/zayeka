import "server-only";
import WebSocket from "ws";

// Protocol confirmed against https://docs.sarvam.ai/api-reference/text-to-speech/stream.md
const SARVAM_WS_URL = "wss://api.sarvam.ai/text-to-speech/ws";
export const SARVAM_MODEL = "bulbul:v3";
export const SARVAM_DEFAULT_SPEAKER = "shubh";
export const SARVAM_DEFAULT_SAMPLE_RATE = 24000;

const CONNECT_TIMEOUT_MS = 10_000;
const SYNTHESIS_TIMEOUT_MS = 20_000;

export interface SynthesizeSpeechParams {
  text: string;
  speaker?: string;
  targetLanguageCode?: string;
  sampleRate?: number;
}

export interface SynthesizedSpeech {
  mimeType: string;
  audioBase64: string;
}

interface SarvamServerMessage {
  type?: "audio" | "event" | "error";
  data?: {
    content_type?: string;
    audio?: string;
    event_type?: string;
    message?: string;
    code?: number;
  };
}

export async function synthesizeSpeech(params: SynthesizeSpeechParams): Promise<SynthesizedSpeech> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    throw new Error("SARVAM_API_KEY is not set");
  }

  const url = `${SARVAM_WS_URL}?model=${encodeURIComponent(SARVAM_MODEL)}&send_completion_event=true`;

  return new Promise((resolve, reject) => {
    const chunks: string[] = [];
    let contentType = "audio/wav";
    let settled = false;

    const ws = new WebSocket(url, { headers: { "api-subscription-key": apiKey } });

    const timeout = setTimeout(() => fail(new Error("Sarvam TTS: synthesis timed out")), SYNTHESIS_TIMEOUT_MS);
    const connectTimeout = setTimeout(() => {
      if (ws.readyState !== WebSocket.OPEN) {
        fail(new Error("Sarvam TTS: connection did not open in time"));
      }
    }, CONNECT_TIMEOUT_MS);

    function fail(error: Error) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      clearTimeout(connectTimeout);
      ws.terminate();
      reject(error);
    }

    function succeed() {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      clearTimeout(connectTimeout);
      if (ws.readyState === WebSocket.OPEN) ws.close();
      if (chunks.length === 0) {
        reject(new Error("Sarvam TTS: no audio returned"));
        return;
      }
      try {
        resolve(mergeWavChunks(chunks, contentType));
      } catch (error) {
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    }

    ws.on("open", () => {
      ws.send(
        JSON.stringify({
          type: "config",
          data: {
            target_language_code: params.targetLanguageCode ?? "en-IN",
            speaker: params.speaker ?? SARVAM_DEFAULT_SPEAKER,
            model: SARVAM_MODEL,
            pace: 1.0,
            speech_sample_rate: String(params.sampleRate ?? SARVAM_DEFAULT_SAMPLE_RATE),
            output_audio_codec: "wav",
          },
        })
      );
      ws.send(JSON.stringify({ type: "text", data: { text: params.text } }));
      ws.send(JSON.stringify({ type: "flush" }));
    });

    ws.on("message", (raw) => {
      let message: SarvamServerMessage;
      try {
        message = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (message.type === "audio" && message.data?.audio) {
        chunks.push(message.data.audio);
        contentType = message.data.content_type ?? contentType;
      } else if (message.type === "event" && message.data?.event_type === "final") {
        succeed();
      } else if (message.type === "error") {
        fail(new Error(`Sarvam TTS error: ${message.data?.message ?? "unknown error"}`));
      }
    });

    ws.on("error", (error) => fail(error instanceof Error ? error : new Error(String(error))));
    // Safety net: some deployments close the socket right after the last audio frame
    // without an explicit "final" event.
    ws.on("close", () => succeed());
  });
}

/** Locates the "data" subchunk in a WAV buffer rather than assuming a fixed 44-byte header,
 *  since encoders may insert extra chunks (e.g. LIST/INFO) before the PCM payload. */
function findWavDataOffset(buffer: Buffer): number {
  const marker = buffer.indexOf("data", 12, "ascii");
  if (marker === -1) {
    throw new Error("Sarvam TTS: could not locate WAV data chunk");
  }
  return marker + 8; // skip the 4-byte "data" tag and its 4-byte size field
}

function isRiff(buffer: Buffer): boolean {
  return buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "RIFF";
}

/** Merges Sarvam's streamed audio chunks into one playable WAV. Handles both observed shapes:
 *  - LIVE API (verified 2026-07-18): ONE WAV split across chunks — the first chunk is a bare
 *    44-byte header, later chunks are raw PCM. Concatenate, then fix up the size fields (the
 *    streamed header can't know the final length).
 *  - Documented shape (docs.sarvam.ai): every chunk is a complete WAV — keep the first chunk's
 *    header, concatenate every chunk's PCM payload.
 *  Size fields are rewritten in both cases, so single-chunk audio with bogus streaming sizes is
 *  normalized too. */
export function mergeWavChunks(base64Chunks: string[], contentType: string): SynthesizedSpeech {
  const buffers = base64Chunks.map((chunk) => Buffer.from(chunk, "base64"));

  let header: Buffer;
  let pcm: Buffer;
  if (buffers.length > 1 && buffers.slice(1).every(isRiff)) {
    // Documented shape: every chunk is a self-contained WAV.
    const firstDataOffset = findWavDataOffset(buffers[0]);
    header = Buffer.from(buffers[0].subarray(0, firstDataOffset));
    pcm = Buffer.concat(buffers.map((buffer) => buffer.subarray(findWavDataOffset(buffer))));
  } else {
    // Live shape: header in the first chunk, raw PCM after — the concatenation IS the WAV.
    const all = buffers.length === 1 ? buffers[0] : Buffer.concat(buffers);
    const dataOffset = findWavDataOffset(all);
    header = Buffer.from(all.subarray(0, dataOffset));
    pcm = Buffer.from(all.subarray(dataOffset));
  }

  header.writeUInt32LE(header.length - 8 + pcm.length, 4); // RIFF chunk size
  header.writeUInt32LE(pcm.length, header.length - 4); // data subchunk size

  return { mimeType: contentType, audioBase64: Buffer.concat([header, pcm]).toString("base64") };
}
