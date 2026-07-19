import { NextResponse } from "next/server";
import { synthesizeSpeech, transcribeAudio } from "@saffron-table/ai-clients";
import { handleMessage, logEvent, sessionStore } from "@saffron-table/agent-core";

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

  const transcript = await transcribeAudio({ mimeType, audioBase64 });

  if (!transcript) {
    return NextResponse.json(
      { error: "Could not understand the audio — please try again or switch to text." },
      { status: 422 }
    );
  }

  const { reply, state } = await handleMessage(id, transcript);

  let audioReply: { mimeType: string; audioBase64: string } | null = null;
  try {
    audioReply = await synthesizeSpeech({ text: reply });
    logEvent("tts.synthesized", { sessionId: id, bytes: audioReply.audioBase64.length });
  } catch (error) {
    // Degrade gracefully to text-only; the widget can still show the transcript. But never
    // silently — a swallowed error here hid a real protocol bug during live verification.
    logEvent("tts.failed", { sessionId: id, error: String(error) });
    audioReply = null;
  }

  return NextResponse.json({
    transcript,
    reply,
    state,
    slots: state.slots,
    code: state.slots.code,
    lastOffer: state.lastOffer ?? null,
    audio: audioReply,
  });
}
