import { NextResponse } from "next/server";
import { handleMessage, sessionStore } from "@saffron-table/agent-core";

interface MessageRequestBody {
  text?: unknown;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await sessionStore.get(id);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as MessageRequestBody | null;
  const text = body?.text;

  if (typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json({ error: "text (non-empty string) is required" }, { status: 400 });
  }

  const { reply, state } = await handleMessage(id, text);

  return NextResponse.json({
    reply,
    state,
    slots: state.slots,
    code: state.slots.code,
    lastOffer: state.lastOffer ?? null,
  });
}
