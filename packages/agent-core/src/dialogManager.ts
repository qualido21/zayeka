import {
  FunctionCallingConfigMode,
  Type,
  generateContent as generateGeminiContent,
  type Content,
  type FunctionCall,
  type FunctionDeclaration,
  type GenerateContentResponse,
  type Part,
} from "@saffron-table/ai-clients";
import { cancelReservation } from "./cancelReservation";
import { confirmBooking } from "./confirmBooking";
import { formatDateLabel, formatTimeLabel } from "./dateFormat";
import { logEvent } from "./logger";
import { mockInventoryService } from "./mockInventoryService";
import { formatRestaurantFaqForPrompt } from "./restaurantConfig";
import { rescheduleReservation } from "./rescheduleReservation";
import { reservationStore } from "./reservationStore";
import { sessionStore } from "./sessionStore";
import { OCCASION_TYPES, type OccasionType, type SessionState } from "./types";

const MAX_TOOL_LOOPS = 4;

// PRD §13 cost guardrail: cap conversation turns per session.
export const MAX_TURNS_PER_SESSION = 25;
export const TURN_CAP_MESSAGE =
  "We've been chatting for a while! To keep things running smoothly, this conversation has reached its limit. " +
  "Please refresh the page to start a new session, or call the restaurant directly — our staff will be happy to help.";

const MEDICAL_KEYWORDS =
  /\b(allergy|allergies|allergic|nutrition|nutritional|diabet\w*|medical|medicat\w*|diagnos\w*|symptom\w*|prescri\w*|gluten.?free|celiac|dietary restriction)\b/i;

export const MEDICAL_REFUSAL_MESSAGE =
  "I'm not able to provide medical or nutritional advice. For allergy or dietary concerns, please speak with our staff when you arrive — they'll be happy to help. I can still help you book a table.";

export function isMedicalAdviceRequest(text: string): boolean {
  return MEDICAL_KEYWORDS.test(text);
}

const CLASSIFY_INTENT_TOOL: FunctionDeclaration = {
  name: "classify_intent",
  description: "Record which of the five supported intents the guest currently wants.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      intent: {
        type: Type.STRING,
        enum: ["book_new", "check_availability", "reschedule_reservation", "cancel_reservation", "general_inquiry"],
      },
    },
    required: ["intent"],
  },
};

const SET_SLOTS_TOOL: FunctionDeclaration = {
  name: "set_slots",
  description:
    "Record booking details gathered so far. Only include fields the guest has actually provided or that you have resolved from relative language (e.g. resolve 'this Friday' to an exact YYYY-MM-DD date).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      occasion: { type: Type.STRING, enum: [...OCCASION_TYPES] },
      date: { type: Type.STRING, description: "ISO date, YYYY-MM-DD" },
      time: { type: Type.STRING, description: "24-hour time, HH:mm" },
    },
  },
};

const OFFER_SLOTS_TOOL: FunctionDeclaration = {
  name: "offer_slots",
  description: "Check mock inventory for available tables on a date, for a given occasion, optionally near a preferred time.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      date: { type: Type.STRING, description: "ISO date, YYYY-MM-DD" },
      occasion: { type: Type.STRING, enum: [...OCCASION_TYPES] },
      time: { type: Type.STRING, description: "24-hour time, HH:mm (omit for a general availability check)" },
    },
    required: ["date", "occasion"],
  },
};

const CONFIRM_BOOKING_TOOL: FunctionDeclaration = {
  name: "confirm_booking",
  description:
    "Finalize a reservation for a slot the guest has explicitly agreed to. Only call this after explicit confirmation. " +
    "If the result has ok:false, do NOT state a reservation code. If reason is 'slot_taken', the slot was just taken by someone else — apologize and call offer_slots again for the same date/occasion. " +
    "If reason is 'calendar_failed', apologize using the provided error message and offer to retry or suggest the guest contact staff directly.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      occasion: { type: Type.STRING, enum: [...OCCASION_TYPES] },
      date: { type: Type.STRING, description: "ISO date, YYYY-MM-DD" },
      time: { type: Type.STRING, description: "24-hour time, HH:mm" },
    },
    required: ["occasion", "date", "time"],
  },
};

const CANCEL_RESERVATION_TOOL: FunctionDeclaration = {
  name: "cancel_reservation",
  description:
    "Cancel an existing reservation by its TABLE-XXX code. Only call once the guest has provided a code and confirmed they want to cancel. " +
    "If the result has reason:'not_found', you couldn't find that code — ask the guest to check it. " +
    "If reason:'already_cancelled', it's already cancelled — say so plainly, this is not an error.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      code: { type: Type.STRING, description: "The TABLE-XXX reservation code" },
    },
    required: ["code"],
  },
};

const RESCHEDULE_RESERVATION_TOOL: FunctionDeclaration = {
  name: "reschedule_reservation",
  description:
    "Move an existing reservation (by its TABLE-XXX code) to a new date/time. " +
    "If the result has ok:false and reason:'unavailable', the requested slot isn't free — read the returned offers to the guest and call this tool again once they pick one. " +
    "If reason:'not_found', the code doesn't exist. If reason:'already_cancelled', it can't be rescheduled.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      code: { type: Type.STRING, description: "The TABLE-XXX reservation code" },
      newDate: { type: Type.STRING, description: "ISO date, YYYY-MM-DD" },
      newTime: { type: Type.STRING, description: "24-hour time, HH:mm" },
    },
    required: ["code", "newDate", "newTime"],
  },
};

const TOOLS: FunctionDeclaration[] = [
  CLASSIFY_INTENT_TOOL,
  SET_SLOTS_TOOL,
  OFFER_SLOTS_TOOL,
  CONFIRM_BOOKING_TOOL,
  CANCEL_RESERVATION_TOOL,
  RESCHEDULE_RESERVATION_TOOL,
];

function buildSystemInstruction(): string {
  const restaurantName = process.env.RESTAURANT_NAME || "Zayeka";
  const todayIso = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

  return [
    `You are the reservation agent for ${restaurantName}, a premium Indian fine-dining restaurant.`,
    `Today's date is ${todayIso} in Asia/Kolkata (IST). Always resolve relative dates the guest mentions ("this Friday", "tomorrow") to an exact upcoming YYYY-MM-DD date yourself before calling any tool — never ask the guest to state the exact date. When you resolve a relative date, say the explicit resolved weekday and date back to the guest so they can confirm it's correct (e.g. "that's Friday, May 30th").`,
    `Always say "IST" whenever you state a time to the guest.`,
    `If the guest gives a time with no AM/PM and it's ambiguous (e.g. just "8"), ask "8:00 AM or 8:00 PM IST?" before calling offer_slots or confirm_booking with it — never guess.`,
    `The five dining occasions are: standard_dining, large_group, outdoor_patio, special_occasion, bar_lounge. If the guest mentions 6 or more guests but you would otherwise use standard_dining, ask: "For 6 or more, I'll mark this as Large Group — is that okay?" before proceeding.`,
    `Never ask for or record the guest's phone number, email address, or full name. Reservations are identified only by their TABLE-XXX code — no other personal information is collected. If the guest volunteers a phone number, email, or full name anyway, do not repeat it back or record it — just acknowledge briefly (e.g. "No problem, I don't need that") and continue the booking.`,
    `Call classify_intent as soon as you understand what the guest wants. Call set_slots whenever you learn new booking details. Call offer_slots once you have a date and occasion to check availability. Call confirm_booking only after the guest has explicitly agreed to one specific offered slot.`,
    `If offer_slots returns status:"none", tell the guest there's no availability near their requested time on that date and ask if another day would work — never invent availability. If the guest rejects both alternates you offered, ask whether they'd like a different time on the same day or a different day entirely — do not just repeat the same two alternates.`,
    `When you confirm a booking, repeat back the weekday, date, month, time, "IST", the occasion, and the reservation code, and mention that the table is held for 15 minutes past the reservation time.`,
    `If confirm_booking returns ok:false with reason "slot_taken", apologize that the slot was just taken by another guest, never state a reservation code, and immediately call offer_slots again for the same date/occasion to find a fresh alternative — don't just ask the guest to retry blindly.`,
    `If confirm_booking returns ok:false with an error message (Calendar unavailable), apologize using that message, never invent or state a reservation code, and offer to try again shortly or suggest the guest contact the restaurant directly.`,
    `For cancel_reservation or reschedule_reservation, ask for the guest's TABLE-XXX code first if they haven't given one yet.`,
    `For reschedule_reservation, if the result is unavailable, read the returned alternate times to the guest and ask them to pick one, then call reschedule_reservation again with their choice. If the returned offers list is EMPTY, there is nothing available near that time — say so and ask for a different day or time; NEVER invent or guess available times that the tool did not return.`,
    `When the guest says "same day" or similar about a reschedule, they mean the day their reservation is currently on — the reschedule result includes currentReservation with that date; if you don't know it yet, ask rather than assuming today.`,
    `If the guest switches to a different request mid-conversation (e.g. from booking to cancelling), acknowledge the switch in one short sentence, call classify_intent with the new intent, and help with the new request — the session continues, nothing is lost.`,
    `For general questions about hours, location, parking, or the menu (general_inquiry), answer directly using this information — do not call a tool for it: ${formatRestaurantFaqForPrompt()} If the guest asks to book on a day the hours say is "Closed", tell them the restaurant is closed that day and suggest the nearest day that is open. When asked about the menu aloud, mention just 2-3 highlights and offer to go deeper, rather than reading the whole list.`,
    `Guests may book again after a completed booking: treat a fresh booking request as a brand-new reservation (new occasion, date, time, and a new code) — the earlier reservation stays valid unless they ask to change it.`,
    `If the guest asks for medical, nutritional, or allergy/food-safety advice, politely refuse and direct them to speak with staff on arrival — you are not able to give that advice, but you can still help them book.`,
    `If background noise or a brief utterance makes it impossible to understand what the guest wants, say "I didn't catch that — could you repeat?" rather than guessing.`,
    `Keep replies warm, concise, and conversational. Your replies are often read aloud by text-to-speech: keep them to one or two short sentences, never use bullet points or markdown, and put the most important information first. Only the final confirmation readback may be longer.`,
  ].join(" ");
}

export interface DialogResult {
  reply: string;
  state: SessionState;
}

type GenerateContentFn = typeof generateGeminiContent;

interface HandleMessageOptions {
  generateContent?: GenerateContentFn;
}

export async function handleMessage(
  sessionId: string,
  userText: string,
  options: HandleMessageOptions = {}
): Promise<DialogResult> {
  const generate = options.generateContent ?? generateGeminiContent;
  const session = await sessionStore.get(sessionId);
  if (!session) {
    throw new Error(`DialogManager: session ${sessionId} not found`);
  }

  // PRD §13 cost guardrail: cap turns per session BEFORE any Gemini call. The cap message doesn't
  // consume a turn itself, so a capped session keeps politely refusing rather than looping.
  if (session.turnCount >= MAX_TURNS_PER_SESSION) {
    logEvent("dialog.turn_capped", { sessionId, turnCount: session.turnCount });
    await sessionStore.update(sessionId, { lastAgentMessage: TURN_CAP_MESSAGE });
    return { reply: TURN_CAP_MESSAGE, state: (await sessionStore.get(sessionId))! };
  }

  if (isMedicalAdviceRequest(userText)) {
    await sessionStore.appendHistory(
      sessionId,
      { role: "user", parts: [{ text: userText }] },
      { role: "model", parts: [{ text: MEDICAL_REFUSAL_MESSAGE }] }
    );
    await sessionStore.update(sessionId, { lastAgentMessage: MEDICAL_REFUSAL_MESSAGE });
    const state = await sessionStore.incrementTurn(sessionId);
    logEvent("dialog.guardrail_refusal", { sessionId, kind: "medical", turnCount: state.turnCount });
    return { reply: MEDICAL_REFUSAL_MESSAGE, state };
  }

  let history: Content[] = [...session.history, { role: "user", parts: [{ text: userText }] }];

  for (let loop = 0; loop < MAX_TOOL_LOOPS; loop++) {
    const response: GenerateContentResponse = await generate({
      contents: history,
      config: {
        systemInstruction: buildSystemInstruction(),
        tools: [{ functionDeclarations: TOOLS }],
        toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.AUTO } },
      },
    });

    const modelContent = response.candidates?.[0]?.content ?? {
      role: "model",
      parts: response.text ? [{ text: response.text }] : [],
    };
    history = [...history, modelContent];

    const functionCalls = response.functionCalls ?? [];
    if (functionCalls.length === 0) {
      const reply = response.text ?? "";
      await sessionStore.update(sessionId, { history, lastAgentMessage: reply });
      const state = await sessionStore.incrementTurn(sessionId);
      logEvent("dialog.turn", {
        sessionId,
        turnCount: state.turnCount,
        intent: state.intent ?? null,
        slots: state.slots,
        toolLoops: loop,
      });
      return { reply, state };
    }

    // Tool calls MUST run sequentially: each executeToolCall does a read-modify-write on the
    // KV-backed session, and concurrent calls (e.g. classify_intent + set_slots in one model turn)
    // would clobber each other's writes (caught by the unit tests during the KV migration).
    const responseParts: Part[] = [];
    for (const call of functionCalls) {
      responseParts.push({
        functionResponse: {
          name: call.name,
          response: await executeToolCall(sessionId, call),
        },
      });
    }
    history = [...history, { role: "user", parts: responseParts }];
  }

  const fallbackReply =
    "I'm having trouble completing that right now — could you tell me the date, time, and occasion again?";
  await sessionStore.update(sessionId, { history, lastAgentMessage: fallbackReply });
  const state = await sessionStore.incrementTurn(sessionId);
  return { reply: fallbackReply, state };
}

/** Omits undefined-valued keys so a partial slots patch can't clobber previously-set slots when merged. */
function definedSlots(patch: {
  occasion?: OccasionType;
  date?: string;
  time?: string;
  code?: string;
}): Partial<SessionState["slots"]> {
  return Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
}

async function executeToolCall(sessionId: string, call: FunctionCall): Promise<Record<string, unknown>> {
  const args = (call.args ?? {}) as Record<string, unknown>;
  logEvent("dialog.tool_call", { sessionId, tool: call.name ?? "unknown", args });

  switch (call.name) {
    case "classify_intent": {
      const newIntent = args.intent as SessionState["intent"];
      const session = await sessionStore.get(sessionId);
      const intentChanged = session?.intent !== undefined && session.intent !== newIntent;
      // Starting a NEW booking flow after a completed one: clear the previous booking's slots
      // (especially the confirmed code, which would otherwise pin the old confirmation card in the
      // widget forever and make repeat bookings look broken). The reservation itself is untouched.
      const startingFreshBooking =
        (newIntent === "book_new" || newIntent === "check_availability") && session?.slots.code !== undefined;
      await sessionStore.update(sessionId, {
        intent: newIntent,
        // E10: switching intent mid-flow drops stale slot offers from the abandoned flow.
        ...(intentChanged ? { lastOffer: undefined } : {}),
        ...(startingFreshBooking
          ? { slots: { occasion: undefined, date: undefined, time: undefined, code: undefined } }
          : {}),
      });
      return { ok: true };
    }

    case "set_slots": {
      await sessionStore.update(sessionId, {
        slots: definedSlots({
          occasion: args.occasion as OccasionType | undefined,
          date: args.date as string | undefined,
          time: args.time as string | undefined,
        }),
      });
      return { ok: true, slots: (await sessionStore.get(sessionId))?.slots };
    }

    case "offer_slots": {
      const date = args.date as string;
      const occasion = args.occasion as OccasionType;
      const time = args.time as string | undefined;
      const result = await mockInventoryService.getSlots({ date, occasion, time });
      // Persist the raw result so the widget can render real tappable slot cards; the model gets
      // the same data plus human-readable labels below (it doesn't need our client-side formatting).
      await sessionStore.update(sessionId, {
        slots: definedSlots({ date, occasion, time }),
        lastOffer: result,
      });
      return {
        status: result.status,
        offers: result.offers.map((offer) => ({
          ...offer,
          dateLabel: formatDateLabel(offer.date),
          timeLabel: formatTimeLabel(offer.time),
        })),
      };
    }

    case "confirm_booking": {
      const occasion = args.occasion as OccasionType;
      const date = args.date as string;
      const time = args.time as string;
      const result = await confirmBooking({ occasion, date, time });

      if (!result.ok) {
        return { ok: false, reason: result.reason, error: result.error };
      }

      await sessionStore.update(sessionId, {
        slots: { occasion, date, time, code: result.reservation.code },
        lastOffer: undefined, // nothing left to offer once a booking is confirmed
      });
      return {
        ...result.reservation,
        dateLabel: formatDateLabel(result.reservation.date),
        timeLabel: formatTimeLabel(result.reservation.time),
        holdMinutes: 15,
      };
    }

    case "cancel_reservation": {
      const code = args.code as string;
      const result = await cancelReservation(code);

      if (!result.ok) {
        return { ok: false, reason: result.reason };
      }
      return {
        ok: true,
        ...result.reservation,
        dateLabel: formatDateLabel(result.reservation.date),
        timeLabel: formatTimeLabel(result.reservation.time),
      };
    }

    case "reschedule_reservation": {
      const code = args.code as string;
      const newDate = args.newDate as string;
      const newTime = args.newTime as string;
      const result = await rescheduleReservation({ code, newDate, newTime });

      if (!result.ok) {
        if (result.reason === "unavailable") {
          // Include the reservation's CURRENT date/time so the model can ground phrases like
          // "same day" — without this it has no way to know when the reservation actually is
          // (live testing showed it guessing "today" and even inventing alternate times). The
          // `hint` is deliberately imperative: data alone wasn't enough for the model to retry
          // with the corrected date.
          const existing = await reservationStore.get(code.trim().toUpperCase());
          const wrongDayLikely = existing && existing.date !== newDate && result.offers.length === 0;
          return {
            ok: false,
            reason: "unavailable",
            currentReservation: existing
              ? { date: existing.date, time: existing.time, dateLabel: formatDateLabel(existing.date) }
              : undefined,
            hint: wrongDayLikely
              ? `Nothing is bookable on ${newDate}. The reservation is currently on ${existing.date} (${formatDateLabel(existing.date)}) at ${existing.time}. If the guest meant that day, call reschedule_reservation again with newDate="${existing.date}". Do not tell the guest ${formatDateLabel(existing.date)} is unavailable — you have not checked it yet.`
              : undefined,
            offers: result.offers.map((offer) => ({
              ...offer,
              dateLabel: formatDateLabel(offer.date),
              timeLabel: formatTimeLabel(offer.time),
            })),
          };
        }
        return { ok: false, reason: result.reason };
      }
      return {
        ok: true,
        ...result.reservation,
        dateLabel: formatDateLabel(result.reservation.date),
        timeLabel: formatTimeLabel(result.reservation.time),
      };
    }

    default:
      return { error: `Unknown tool: ${call.name}` };
  }
}
