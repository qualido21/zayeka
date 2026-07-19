import { NextResponse } from "next/server";
import { transcribeAudio } from "@saffron-table/ai-clients";
import { handleMessage, logEvent, sessionStore } from "@saffron-table/agent-core";

// STT + dialog only — speech synthesis moved to the parallel /tts route so the client can render
// the transcript/reply bubbles immediately instead of waiting behind TTS (~1-2s perceived win).
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await sessionStore.get(id);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const formData = await request.formData().catch(() => null);
  const audio = formData?.get("audio");

  if (!(audio instanceof Blob) || audio.size === 0) {
    return NextResponse.json({ error: "audio (non-empty file field) is required" }, { status: 400 });
  }

  const audioBase64 = Buffer.from(await audio.arrayBuffer()).toString("base64");
  const mimeType = audio.type || "audio/wav";

  const sttStart = Date.now();
  const transcript = await transcribeAudio({ mimeType, audioBase64 });
  const sttMs = Date.now() - sttStart;

  if (!transcript) {
    logEvent("voice.turn", { sessionId: id, sttMs, outcome: "empty_transcript" });
    return NextResponse.json(
      { error: "Could not understand the audio — please try again or switch to text." },
      { status: 422 }
    );
  }

  const llmStart = Date.now();
  const { reply, state } = await handleMessage(id, transcript);
  logEvent("voice.turn", {
    sessionId: id,
    sttMs,
    llmMs: Date.now() - llmStart,
    audioBytes: audio.size,
    outcome: "ok",
  });

  return NextResponse.json({
    transcript,
    reply,
    state,
    slots: state.slots,
    code: state.slots.code,
    lastOffer: state.lastOffer ?? null,
  });
}
