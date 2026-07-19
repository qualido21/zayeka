import "server-only";
import { GoogleGenAI, type GenerateContentConfig, type GenerateContentResponse } from "@google/genai";
import type { Content } from "@google/genai";

// The PRD originally specified gemini-2.5-flash-lite, but Google now returns 404 "no longer
// available to new users" for it on new API projects (found during live verification, 2026-07-18).
// gemini-3.1-flash-lite is its stable same-tier successor; override via GEMINI_MODEL if needed.
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";

let client: GoogleGenAI | undefined;

function getClient(): GoogleGenAI {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}

export interface GenerateDialogTurnParams {
  contents: Content[];
  config?: GenerateContentConfig;
}

export async function generateContent(params: GenerateDialogTurnParams): Promise<GenerateContentResponse> {
  return getClient().models.generateContent({
    model: GEMINI_MODEL,
    contents: params.contents,
    config: {
      // Latency-critical voice/chat turns: disable model "thinking" — this is a constrained
      // tool-driven dialog, not a reasoning task, and thinking tokens add seconds per turn.
      thinkingConfig: { thinkingBudget: 0 },
      ...params.config,
    },
  });
}

// Gemini's officially documented audio MIME types for inline audio input (Gemini Live API is not
// supported by Flash Lite; browser-recorded audio/webm is not on this list, so callers should
// prefer audio/ogg or audio/wav where the platform allows it).
export const SUPPORTED_STT_MIME_TYPES = [
  "audio/wav",
  "audio/mp3",
  "audio/aiff",
  "audio/aac",
  "audio/ogg",
  "audio/flac",
] as const;

export interface TranscribeAudioParams {
  mimeType: string;
  audioBase64: string;
}

/** One-shot speech-to-text: sends the full audio clip to Gemini with a transcription-only prompt. */
export async function transcribeAudio(params: TranscribeAudioParams): Promise<string> {
  const response = await generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType: params.mimeType, data: params.audioBase64 } },
          {
            text: "Transcribe the speech in this audio clip exactly as spoken. Reply with only the transcript text, no preamble, no quotes, no commentary.",
          },
        ],
      },
    ],
  });
  return (response.text ?? "").trim();
}
