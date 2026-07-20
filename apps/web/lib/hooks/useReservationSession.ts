"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  OCCASIONS,
  type ChatMessage,
  type OccasionType,
  type SlotOffer as WidgetSlotOffer,
  type WidgetUIState,
} from "@/components/reservation-widget/types";
import { formatSlotDate, formatSlotTime } from "@/lib/formatSlotLabel";
import { useVoiceConversation, type VoiceTurnResult } from "./useVoiceConversation";

const STORAGE_KEY = "zayeka-session";
const RESUME_WINDOW_MS = 30 * 60 * 1000;
const MAX_TURNS = 25;

interface StoredSession {
  sessionId: string;
  messages: ChatMessage[];
  savedAt: number;
}

interface RawSlotOffer {
  date: string;
  time: string;
  occasion: OccasionType;
  isExactMatch: boolean;
}

export interface ConfirmationData {
  code: string;
  occasionLabel: string;
  dateTimeLabel: string;
}

interface ServerState {
  turnCount?: number;
  slots?: { occasion?: OccasionType; date?: string; time?: string; code?: string };
  lastOffer?: { status: string; offers: RawSlotOffer[] } | null;
}

let messageCounter = 0;
function nextMessageId(prefix: string): string {
  messageCounter += 1;
  return `${prefix}-${messageCounter}`;
}

function occasionLabel(occasion?: OccasionType): string {
  return OCCASIONS.find((entry) => entry.id === occasion)?.label ?? "Your Reservation";
}

function genericErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}

export function useReservationSession(setUiState: (state: WidgetUIState) => void) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [slotOffers, setSlotOffers] = useState<WidgetSlotOffer[]>([]);
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(null);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rawOffersRef = useRef<RawSlotOffer[]>([]);
  const sessionPromiseRef = useRef<Promise<string> | null>(null);
  const restoredRef = useRef(false);
  const confirmationRef = useRef<ConfirmationData | null>(null);
  const offersCountRef = useRef(0);
  const activeAgentMessageIdRef = useRef<string | null>(null);

  // Restore a resumable session (created within the last 30 min) from sessionStorage on mount.
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;

    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    (async () => {
      try {
        const stored = JSON.parse(raw) as StoredSession;
        if (Date.now() - stored.savedAt > RESUME_WINDOW_MS) {
          sessionStorage.removeItem(STORAGE_KEY);
          return;
        }
        const res = await fetch(`/api/session/${stored.sessionId}`);
        if (!res.ok) {
          sessionStorage.removeItem(STORAGE_KEY);
          return;
        }
        setSessionId(stored.sessionId);
        setMessages(stored.messages ?? []);
      } catch {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    })();
  }, []);

  // Persist sessionId + transcript on every change so a refresh within 30 min can resume.
  useEffect(() => {
    if (!sessionId) return;
    const stored: StoredSession = { sessionId, messages, savedAt: Date.now() };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  }, [sessionId, messages]);

  const ensureSession = useCallback(async (): Promise<string> => {
    if (sessionId) return sessionId;
    if (!sessionPromiseRef.current) {
      sessionPromiseRef.current = (async () => {
        const res = await fetch("/api/session", { method: "POST" });
        if (!res.ok) throw new Error("Couldn't start a session. Please try again.");
        const data = (await res.json()) as { sessionId: string };
        setSessionId(data.sessionId);
        return data.sessionId;
      })().finally(() => {
        sessionPromiseRef.current = null;
      });
    }
    return sessionPromiseRef.current;
  }, [sessionId]);

  /** The widget state the conversation content currently calls for. */
  const deriveUiState = useCallback((): WidgetUIState => {
    if (confirmationRef.current) return "confirmation";
    if (offersCountRef.current > 0) return "slot-offer";
    return "welcome";
  }, []);

  const applyServerState = useCallback(
    (state: ServerState, code: string | null | undefined, opts: { setState?: boolean } = {}) => {
      const offers = state.lastOffer?.offers ?? [];
      rawOffersRef.current = offers;
      offersCountRef.current = offers.length;
      setSlotOffers(
        offers.map((offer, index) => ({
          id: String(index),
          time: formatSlotTime(offer.time),
          label: formatSlotDate(offer.date),
          isPrimary: offer.isExactMatch,
        }))
      );

      if (code) {
        const data = {
          code,
          occasionLabel: occasionLabel(state.slots?.occasion),
          dateTimeLabel:
            state.slots?.date && state.slots?.time
              ? `${formatSlotDate(state.slots.date)} · ${formatSlotTime(state.slots.time)} IST`
              : "",
        };
        // Pop the modal only for a BRAND NEW code — not on a resumed/already-seen confirmation.
        if (confirmationRef.current?.code !== code) setShowConfirmationModal(true);
        confirmationRef.current = data;
        setConfirmation(data);
      } else {
        confirmationRef.current = null;
        setConfirmation(null);
      }
      if (opts.setState !== false) setUiState(deriveUiState());
    },
    [setUiState, deriveUiState]
  );

  const sendText = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      setErrorMessage(null);
      setIsLoading(true);
      setUiState("speaking");
      setMessages((prev) => [...prev, { id: nextMessageId("user"), speaker: "user", text: trimmed }]);

      try {
        const sid = await ensureSession();
        const res = await fetch(`/api/session/${sid}/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: trimmed }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");

        setMessages((prev) => [...prev, { id: nextMessageId("agent"), speaker: "agent", text: data.reply }]);
        applyServerState(data, data.code);
      } catch (error) {
        setErrorMessage(genericErrorMessage(error));
        setUiState("error");
      } finally {
        setIsLoading(false);
      }
    },
    [ensureSession, applyServerState, setUiState]
  );

  const confirmSlot = useCallback(
    async (slotId: string) => {
      const offer = rawOffersRef.current[Number(slotId)];
      if (!offer) return;
      await sendText(
        `Yes, please book ${occasionLabel(offer.occasion)} on ${formatSlotDate(offer.date)} at ${formatSlotTime(
          offer.time
        )}.`
      );
    },
    [sendText]
  );

  // ---- Hands-free voice conversation ------------------------------------------------------

  const runVoiceTurn = useCallback(
    async (blob: Blob): Promise<VoiceTurnResult> => {
      const sid = await ensureSession();
      const formData = new FormData();
      formData.append("audio", blob, "voice-message");
      const res = await fetch(`/api/session/${sid}/audio`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");

      // The agent's reply bubble is NOT added here — it's revealed progressively, sentence by
      // sentence, by onReplyChunk below as each chunk's speech starts (see useVoiceConversation).
      activeAgentMessageIdRef.current = null;
      setMessages((prev) => [...prev, { id: nextMessageId("user"), speaker: "user", text: data.transcript }]);
      // Update offers/confirmation content but keep the voice chrome (listening/speaking) on top.
      applyServerState(data, data.code, { setState: false });
      return { transcript: data.transcript, reply: data.reply, data };
    },
    [ensureSession, applyServerState]
  );

  /** Reveals one sentence of the agent's reply, timed to when its audio starts playing — grows the
   *  same bubble across a turn instead of one bubble per sentence. */
  const onReplyChunk = useCallback((chunk: string, isFirst: boolean) => {
    if (isFirst || !activeAgentMessageIdRef.current) {
      const id = nextMessageId("agent");
      activeAgentMessageIdRef.current = id;
      setMessages((prev) => [...prev, { id, speaker: "agent", text: chunk }]);
    } else {
      const id = activeAgentMessageIdRef.current;
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text: `${m.text} ${chunk}` } : m)));
    }
  }, []);

  const fetchSpeech = useCallback(
    async (text: string): Promise<string | null> => {
      const sid = await ensureSession();
      const res = await fetch(`/api/session/${sid}/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.audio?.audioBase64 ?? null;
    },
    [ensureSession]
  );

  const voice = useVoiceConversation({
    runTurn: runVoiceTurn,
    fetchSpeech,
    onReplyChunk,
    onNoSpeech: () => {
      setMessages((prev) => [
        ...prev,
        { id: nextMessageId("system"), speaker: "system", text: "Didn't hear anything — tap the mic when you're ready." },
      ]);
      setUiState(deriveUiState());
    },
    onError: (message) => {
      setErrorMessage(message);
      setUiState("error");
    },
    shouldContinue: (turn) => {
      const state = (turn.data as { state?: { turnCount?: number } }).state;
      return (state?.turnCount ?? 0) < MAX_TURNS;
    },
  });

  const startConversation = useCallback(async () => {
    setErrorMessage(null);
    setUiState("listening");
    void ensureSession().catch(() => {
      /* surfaced when the first turn actually runs */
    });
    await voice.startConversation();
    // Loop ended (user stopped, no-speech, cap, or error) — show whatever the content calls for,
    // unless an error screen took over.
    if (!confirmationRef.current && offersCountRef.current === 0 && errorMessage) return;
    setUiState(deriveUiState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.startConversation, ensureSession, deriveUiState, setUiState]);

  const stopConversation = useCallback(() => {
    voice.stopConversation();
    setUiState(deriveUiState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.stopConversation, deriveUiState, setUiState]);

  const clearError = useCallback(() => setErrorMessage(null), []);

  const dismissConfirmationModal = useCallback(() => setShowConfirmationModal(false), []);

  /** "Book another table" / closing the widget with the ✕: drops the local session entirely and
   *  starts fresh on next interaction. The confirmed reservation itself lives on the server (and on
   *  the guest's screenshot) — this only clears what THIS chat session was tracking. */
  const resetSession = useCallback(() => {
    voice.stopConversation();
    sessionStorage.removeItem(STORAGE_KEY);
    activeAgentMessageIdRef.current = null;
    setSessionId(null);
    setMessages([]);
    setSlotOffers([]);
    rawOffersRef.current = [];
    offersCountRef.current = 0;
    confirmationRef.current = null;
    setConfirmation(null);
    setShowConfirmationModal(false);
    setErrorMessage(null);
    setUiState("welcome");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voice.stopConversation, setUiState]);

  return {
    messages,
    slotOffers,
    confirmation,
    showConfirmationModal,
    isLoading,
    errorMessage,
    voiceStatus: voice.status,
    micLevel: voice.micLevel,
    ensureSession,
    sendText,
    confirmSlot,
    startConversation,
    stopConversation,
    skipSpeech: voice.skipSpeech,
    sendNow: voice.sendNow,
    clearError,
    resetSession,
    dismissConfirmationModal,
  };
}
