import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Content, FunctionCall, GenerateContentResponse } from "@saffron-table/ai-clients";
import { confirmBooking } from "../src/confirmBooking";
import {
  handleMessage,
  MAX_TURNS_PER_SESSION,
  MEDICAL_REFUSAL_MESSAGE,
  TURN_CAP_MESSAGE,
} from "../src/dialogManager";
import { mockInventoryService } from "../src/mockInventoryService";
import { sessionStore } from "../src/sessionStore";

// confirmBooking marks slots booked in the shared singleton (E14) — reset between tests.
beforeEach(() => mockInventoryService.clearBookings());

interface GenerateParams {
  contents: Content[];
}

function stubModel(
  turns: Array<(params: GenerateParams) => { text?: string; functionCalls?: FunctionCall[] }>
) {
  let call = 0;
  const fn = vi.fn(async (params: GenerateParams): Promise<GenerateContentResponse> => {
    const turn = turns[call];
    call += 1;
    if (!turn) {
      throw new Error(`stubModel: no scripted response for call #${call}`);
    }
    const { text, functionCalls } = turn(params);
    const parts = functionCalls
      ? functionCalls.map((fc) => ({ functionCall: fc }))
      : [{ text: text ?? "" }];
    return {
      candidates: [{ content: { role: "model", parts } }],
      text,
      functionCalls,
    } as unknown as GenerateContentResponse;
  });
  return fn;
}

function functionResponseByName(
  params: GenerateParams,
  name: string
): { name?: string; response?: Record<string, unknown> } {
  const last = params.contents[params.contents.length - 1];
  const parts = (last.parts ?? []) as Array<{
    functionResponse?: { name?: string; response?: Record<string, unknown> };
  }>;
  const match = parts.find((part) => part.functionResponse?.name === name);
  return match?.functionResponse ?? {};
}

describe("DialogManager", () => {
  it("never calls the model for medical/nutritional questions and short-circuits with the canned refusal", async () => {
    const session = await sessionStore.create();
    const generate = stubModel([]);

    const result = await handleMessage(session.sessionId, "Is this dish safe for my peanut allergy?", {
      generateContent: generate,
    });

    expect(result.reply).toBe(MEDICAL_REFUSAL_MESSAGE);
    expect(generate).not.toHaveBeenCalled();
    expect(result.state.turnCount).toBe(1);
    expect(result.state.intent).toBeUndefined();
  });

  it("runs the book_new happy path: occasion -> date/time -> offer -> confirm with a TABLE-XXX code", async () => {
    const session = await sessionStore.create();

    // Turn 1: guest states the occasion.
    const turn1 = stubModel([
      () => ({
        functionCalls: [
          { name: "classify_intent", args: { intent: "book_new" } },
          { name: "set_slots", args: { occasion: "special_occasion" } },
        ],
      }),
      () => ({
        text: "Wonderful — I'll mark this as a Special Occasion. What day and time work for you? All times are in IST.",
      }),
    ]);
    const reply1 = await handleMessage(session.sessionId, "I'd like to book a table for our anniversary.", {
      generateContent: turn1,
    });
    expect(reply1.reply).toMatch(/IST/);
    expect(reply1.state.intent).toBe("book_new");
    expect(reply1.state.slots.occasion).toBe("special_occasion");

    // Turn 2: guest gives date/time; offer_slots hits the real mock inventory (2026-05-30 has an exact 20:00 special_occasion slot).
    const turn2 = stubModel([
      () => ({
        functionCalls: [
          { name: "set_slots", args: { date: "2026-05-30", time: "20:00" } },
          { name: "offer_slots", args: { date: "2026-05-30", occasion: "special_occasion", time: "20:00" } },
        ],
      }),
      (params) => {
        const offerResponse = functionResponseByName(params, "offer_slots").response as { status?: string };
        expect(offerResponse.status).toBe("exact");
        return { text: "I have Friday, May 30th at 8:00 PM IST available. Shall I confirm that?" };
      },
    ]);
    const reply2 = await handleMessage(session.sessionId, "This Friday at 8 PM.", { generateContent: turn2 });
    expect(reply2.reply).toMatch(/IST/);
    expect(reply2.state.slots.date).toBe("2026-05-30");
    expect(reply2.state.slots.time).toBe("20:00");
    // occasion set in turn 1 must survive the turn-2 partial set_slots call (no clobbering by undefined fields).
    expect(reply2.state.slots.occasion).toBe("special_occasion");
    // lastOffer is persisted (unlabeled, raw) so the widget can render real tappable slot cards.
    expect(reply2.state.lastOffer).toEqual({
      status: "exact",
      offers: [{ date: "2026-05-30", time: "20:00", occasion: "special_occasion", isExactMatch: true }],
    });

    // Turn 3: guest confirms; confirm_booking issues a real TABLE-XXX code from the Sprint 4 store.
    const turn3 = stubModel([
      () => ({
        functionCalls: [
          { name: "confirm_booking", args: { occasion: "special_occasion", date: "2026-05-30", time: "20:00" } },
        ],
      }),
      (params) => {
        const confirmResponse = functionResponseByName(params, "confirm_booking").response as { code?: string };
        return {
          text: `You're confirmed! Your reservation code is ${confirmResponse.code}. Special Occasion on Friday, May 30th at 8:00 PM IST. We'll hold your table for 15 minutes.`,
        };
      },
    ]);
    const reply3 = await handleMessage(session.sessionId, "Yes.", { generateContent: turn3 });

    expect(reply3.state.slots.code).toMatch(/^TABLE-[A-Z][A-Z0-9]{2}$/);
    expect(reply3.reply).toContain(reply3.state.slots.code);
    expect(reply3.reply).toMatch(/IST/);
    // Nothing left to tap once a booking is confirmed.
    expect(reply3.state.lastOffer).toBeUndefined();

    // A guest asking for another table in the SAME session must get a brand-new booking, not be
    // blocked by (or accidentally merged into) the confirmation that already happened.
    const turn4 = stubModel([
      () => ({
        functionCalls: [
          { name: "classify_intent", args: { intent: "book_new" } },
          { name: "set_slots", args: { occasion: "bar_lounge", date: "2026-06-02", time: "21:00" } },
        ],
      }),
      () => ({ text: "Got it — bar lounge on June 2nd at 9:00 PM IST. Shall I lock that in?" }),
    ]);
    const reply4 = await handleMessage(session.sessionId, "Actually I'd like to book another table.", {
      generateContent: turn4,
    });

    // The stale code from the first booking must be cleared so the new flow can run to completion.
    expect(reply4.state.slots.code).toBeUndefined();
    expect(reply4.state.slots.occasion).toBe("bar_lounge");
  });

  it("check_availability queries slots but never confirms a booking", async () => {
    const session = await sessionStore.create();
    const generate = stubModel([
      () => ({
        functionCalls: [
          { name: "classify_intent", args: { intent: "check_availability" } },
          { name: "set_slots", args: { occasion: "large_group" } },
          { name: "offer_slots", args: { date: "2026-05-30", occasion: "large_group" } },
        ],
      }),
      () => ({ text: "For a large group on May 30th, I have 7:00 PM IST and 8:00 PM IST available." }),
    ]);

    const result = await handleMessage(session.sessionId, "Do you have anything for a large group on May 30th?", {
      generateContent: generate,
    });

    expect(result.state.intent).toBe("check_availability");
    expect(result.state.slots.code).toBeUndefined();
    // check_availability with no preferred time returns every open slot as an "exact" offer
    // (2026-05-30 large_group has 19:00 and 20:00) so the widget can render tappable slot cards.
    expect(result.state.lastOffer?.status).toBe("exact");
    expect(result.state.lastOffer?.offers.map((o) => o.time)).toEqual(["19:00", "20:00"]);
  });

  it("stops after the tool-loop cap instead of looping forever if the model never stops calling tools", async () => {
    const session = await sessionStore.create();
    const generate = vi.fn(async (): Promise<GenerateContentResponse> => {
      const call: FunctionCall = { name: "classify_intent", args: { intent: "book_new" } };
      return {
        candidates: [{ content: { role: "model", parts: [{ functionCall: call }] } }],
        text: undefined,
        functionCalls: [call],
      } as unknown as GenerateContentResponse;
    });

    const result = await handleMessage(session.sessionId, "Book me a table.", { generateContent: generate });

    expect(result.reply.length).toBeGreaterThan(0);
    expect(generate).toHaveBeenCalledTimes(4);
  });

  it("cancels a reservation via the cancel_reservation tool", async () => {
    const confirmed = await confirmBooking({ occasion: "special_occasion", date: "2026-05-30", time: "20:00" });
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const session = await sessionStore.create();
    const generate = stubModel([
      () => ({
        functionCalls: [
          { name: "classify_intent", args: { intent: "cancel_reservation" } },
          { name: "cancel_reservation", args: { code: confirmed.reservation.code } },
        ],
      }),
      (params) => {
        const response = functionResponseByName(params, "cancel_reservation").response as { ok?: boolean };
        expect(response.ok).toBe(true);
        return { text: `Your reservation ${confirmed.reservation.code} has been cancelled.` };
      },
    ]);

    const result = await handleMessage(session.sessionId, `Please cancel ${confirmed.reservation.code}`, {
      generateContent: generate,
    });

    expect(result.state.intent).toBe("cancel_reservation");
    expect(result.reply).toContain(confirmed.reservation.code);
  });

  it("E6: cancel_reservation with an unknown code reports not_found rather than an error", async () => {
    const session = await sessionStore.create();
    const generate = stubModel([
      () => ({ functionCalls: [{ name: "cancel_reservation", args: { code: "TABLE-ZZZ" } }] }),
      (params) => {
        const response = functionResponseByName(params, "cancel_reservation").response as {
          ok?: boolean;
          reason?: string;
        };
        expect(response).toEqual({ ok: false, reason: "not_found" });
        return { text: "I couldn't find that code. Please check and try again." };
      },
    ]);

    const result = await handleMessage(session.sessionId, "Cancel TABLE-ZZZ", { generateContent: generate });
    expect(result.reply).toMatch(/couldn't find/i);
  });

  it("reschedule_reservation surfaces alternates when the requested slot is unavailable (E4/E14)", async () => {
    const confirmed = await confirmBooking({ occasion: "standard_dining", date: "2026-05-30", time: "18:00" });
    if (!confirmed.ok) throw new Error("setup: expected confirmBooking to succeed");

    const session = await sessionStore.create();
    const generate = stubModel([
      () => ({
        functionCalls: [
          {
            name: "reschedule_reservation",
            args: { code: confirmed.reservation.code, newDate: "2026-05-30", newTime: "19:50" },
          },
        ],
      }),
      (params) => {
        const response = functionResponseByName(params, "reschedule_reservation").response as {
          ok?: boolean;
          reason?: string;
          offers?: unknown[];
        };
        expect(response.ok).toBe(false);
        expect(response.reason).toBe("unavailable");
        expect(Array.isArray(response.offers)).toBe(true);
        expect((response.offers ?? []).length).toBeGreaterThan(0);
        return { text: "That time isn't available. I have 8:00 PM or 8:30 PM instead — would either work?" };
      },
    ]);

    const result = await handleMessage(session.sessionId, `Move ${confirmed.reservation.code} to 7:50 PM`, {
      generateContent: generate,
    });

    expect(result.reply).toMatch(/8:00 PM|8:30 PM/);
  });

  it("caps the session at 25 turns with a friendly message and no model call", async () => {
    const session = await sessionStore.create();
    await sessionStore.update(session.sessionId, { turnCount: MAX_TURNS_PER_SESSION });
    const generate = stubModel([]);

    const result = await handleMessage(session.sessionId, "One more table please", {
      generateContent: generate,
    });

    expect(result.reply).toBe(TURN_CAP_MESSAGE);
    expect(generate).not.toHaveBeenCalled();
    // The cap message itself doesn't consume a turn.
    expect(result.state.turnCount).toBe(MAX_TURNS_PER_SESSION);
  });

  it("includes the restaurant FAQ (hours/location/parking) in the system prompt for general_inquiry", async () => {
    const session = await sessionStore.create();
    let capturedSystemInstruction = "";
    const generate = vi.fn(async (params: GenerateParams & { config?: { systemInstruction?: string } }) => {
      capturedSystemInstruction = params.config?.systemInstruction ?? "";
      return {
        candidates: [{ content: { role: "model", parts: [{ text: "We're open Tuesday to Sunday evenings." }] } }],
        text: "We're open Tuesday to Sunday evenings.",
        functionCalls: undefined,
      } as unknown as GenerateContentResponse;
    });

    await handleMessage(session.sessionId, "What are your hours?", { generateContent: generate });

    expect(capturedSystemInstruction).toMatch(/Hours —/);
    expect(capturedSystemInstruction).toMatch(/Location —/);
    expect(capturedSystemInstruction).toMatch(/Parking —/);
  });
});
