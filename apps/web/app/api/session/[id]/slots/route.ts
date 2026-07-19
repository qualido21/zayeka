import { NextResponse } from "next/server";
import { mockInventoryService, sessionStore, OCCASION_TYPES, type OccasionType } from "@saffron-table/agent-core";

interface SlotsRequestBody {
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

  const body = (await request.json().catch(() => null)) as SlotsRequestBody | null;
  const { date, time, occasion } = body ?? {};

  if (typeof date !== "string" || typeof occasion !== "string" || !OCCASION_TYPES.includes(occasion as OccasionType)) {
    return NextResponse.json(
      { error: `date (string) and occasion (one of ${OCCASION_TYPES.join(", ")}) are required` },
      { status: 400 }
    );
  }
  if (time !== undefined && typeof time !== "string") {
    return NextResponse.json({ error: "time must be a string (HH:mm) if provided" }, { status: 400 });
  }

  const result = await mockInventoryService.getSlots({ date, occasion: occasion as OccasionType, time });

  await sessionStore.update(id, {
    intent: session.intent ?? "book_new",
    slots: { date, time, occasion: occasion as OccasionType },
  });
  await sessionStore.incrementTurn(id);

  return NextResponse.json(result);
}
