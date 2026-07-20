import { NextResponse } from "next/server";
import { synthesizeSpeech } from "@saffron-table/ai-clients";
import { logEvent, sessionStore } from "@saffron-table/agent-core";

interface TtsRequestBody {
  text?: unknown;
}

// Fetched by the widget in parallel with rendering the reply text, so speech synthesis time is
// no longer on the critical path of showing the conversation.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await sessionStore.get(id);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as TtsRequestBody | null;
  const text = body?.text;

  if (typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json({ error: "text (non-empty string) is required" }, { status: 400 });
  }
  // Guardrail: only synthesize what the agent actually said in this session (the client streams
  // speech sentence-by-sentence, so any substring of the latest reply is legitimate) — this
  // endpoint must not be usable as a free-form TTS service.
  if (!session.lastAgentMessage?.includes(text.trim())) {
    return NextResponse.json({ error: "text must come from the session's latest agent reply" }, { status: 403 });
  }

  const start = Date.now();
  try {
    const audio = await synthesizeSpeech({ text });
    logEvent("tts.synthesized", { sessionId: id, ttsMs: Date.now() - start, bytes: audio.audioBase64.length });
    return NextResponse.json({ audio });
  } catch (error) {
    logEvent("tts.failed", { sessionId: id, ttsMs: Date.now() - start, error: String(error) });
    return NextResponse.json({ error: "Speech synthesis failed" }, { status: 502 });
  }
}
