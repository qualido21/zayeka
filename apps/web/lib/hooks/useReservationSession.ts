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
import { useAudioPlayback } from "./useAudioPlayback";
import { MicrophoneAccessError, useMicrophone } from "./useMicrophone";

const STORAGE_KEY = "zayeka-session";
const RESUME_WINDOW_MS = 30 * 60 * 1000;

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
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rawOffersRef = useRef<RawSlotOffer[]>([]);
  const sessionPromiseRef = useRef<Promise<string> | null>(null);
  const restoredRef = useRef(false);

  const { isRecording, startRecording, stopRecording, cancelRecording } = useMicrophone();
  const { play: playAudioReply } = useAudioPlayback();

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

  const applyServerState = useCallback(
    (state: ServerState, code: string | null | undefined) => {
      const offers = state.lastOffer?.offers ?? [];
      rawOffersRef.current = offers;
      setSlotOffers(
        offers.map((offer, index) => ({
          id: String(index),
          time: formatSlotTime(offer.time),
          label: formatSlotDate(offer.date),
          isPrimary: offer.isExactMatch,
        }))
      );

      if (code) {
        setConfirmation({
          code,
          occasionLabel: occasionLabel(state.slots?.occasion),
          dateTimeLabel:
            state.slots?.date && state.slots?.time
              ? `${formatSlotDate(state.slots.date)} · ${formatSlotTime(state.slots.time)} IST`
              : "",
        });
        setUiState("confirmation");
      } else if (offers.length > 0) {
        setConfirmation(null);
        setUiState("slot-offer");
      } else {
        setConfirmation(null);
        setUiState("welcome");
      }
    },
    [setUiState]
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

  const startVoiceTurn = useCallback(async () => {
    try {
      await startRecording();
      setErrorMessage(null);
      setUiState("listening");
    } catch (error) {
      setErrorMessage(error instanceof MicrophoneAccessError ? error.message : "Couldn't access the microphone.");
      setUiState("error");
    }
  }, [startRecording, setUiState]);

  const stopVoiceTurnAndSend = useCallback(async () => {
    setIsLoading(true);
    setUiState("speaking");
    try {
      const blob = await stopRecording();
      const sid = await ensureSession();

      const formData = new FormData();
      formData.append("audio", blob, "voice-message");

      const res = await fetch(`/api/session/${sid}/audio`, { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");

      setMessages((prev) => [
        ...prev,
        { id: nextMessageId("user"), speaker: "user", text: data.transcript },
        { id: nextMessageId("agent"), speaker: "agent", text: data.reply },
      ]);
      applyServerState(data, data.code);

      if (data.audio?.audioBase64) {
        await playAudioReply(data.audio.audioBase64);
      }
    } catch (error) {
      setErrorMessage(genericErrorMessage(error));
      setUiState("error");
    } finally {
      setIsLoading(false);
    }
  }, [stopRecording, ensureSession, applyServerState, playAudioReply, setUiState]);

  const clearError = useCallback(() => setErrorMessage(null), []);

  return {
    messages,
    slotOffers,
    confirmation,
    isLoading,
    isRecording,
    errorMessage,
    ensureSession,
    sendText,
    confirmSlot,
    startVoiceTurn,
    stopVoiceTurnAndSend,
    cancelVoiceTurn: cancelRecording,
    clearError,
  };
}
