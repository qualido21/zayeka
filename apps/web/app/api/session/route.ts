import { NextResponse } from "next/server";
import { sessionStore } from "@saffron-table/agent-core";

export async function POST() {
  const session = await sessionStore.create();
  return NextResponse.json({ sessionId: session.sessionId, state: session }, { status: 201 });
}
