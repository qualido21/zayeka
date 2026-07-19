import { NextResponse } from "next/server";
import { confirmBooking, sessionStore, OCCASION_TYPES, type OccasionType } from "@saffron-table/agent-core";

interface ConfirmRequestBody {
  date?: unknown;
  time?: unknown;
  occasion?: unknown;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await sessionStore.get(id);

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as ConfirmRequestBody | null;
  const occasion = (body?.occasion ?? session.slots.occasion) as OccasionType | undefined;
  const date = (body?.date ?? session.slots.date) as string | undefined;
  const time = (body?.time ?? session.slots.time) as string | undefined;

  if (typeof occasion !== "string" || !OCCASION_TYPES.includes(occasion) || typeof date !== "string" || typeof time !== "string") {
    return NextResponse.json(
      { error: "occasion, date, and time are required to confirm (provide in body or via prior /slots call)" },
      { status: 400 }
    );
  }

  const result = await confirmBooking({ occasion, date, time });

  if (!result.ok) {
    await sessionStore.incrementTurn(id);
    const status = result.reason === "slot_taken" ? 409 : 502;
    return NextResponse.json({ error: result.error, reason: result.reason }, { status });
  }

  await sessionStore.update(id, {
    intent: "book_new",
    slots: { occasion, date, time, code: result.reservation.code },
  });
  await sessionStore.incrementTurn(id);

  return NextResponse.json(result.reservation, { status: 201 });
}
