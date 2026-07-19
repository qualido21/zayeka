"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useReservationSession } from "@/lib/hooks/useReservationSession";
import type { WidgetUIState } from "./types";

type WidgetContextValue = ReturnType<typeof useReservationSession> & {
  isOpen: boolean;
  uiState: WidgetUIState;
  showMicModal: boolean;
  openWidget: () => void;
  closeWidget: () => void;
  setUiState: (state: WidgetUIState) => void;
  setShowMicModal: (show: boolean) => void;
};

const WidgetContext = createContext<WidgetContextValue | null>(null);

export function WidgetProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [uiState, setUiState] = useState<WidgetUIState>("welcome");
  const [showMicModal, setShowMicModal] = useState(false);

  const reservationSession = useReservationSession(setUiState);
  const { ensureSession, confirmation, slotOffers, stopConversation } = reservationSession;

  const openWidget = useCallback(() => {
    setIsOpen(true);
    // Resuming a session should re-show whatever the conversation left off on, not reset it.
    if (confirmation) {
      setUiState("confirmation");
    } else if (slotOffers.length > 0) {
      setUiState("slot-offer");
    } else {
      setUiState("welcome");
    }
    void ensureSession().catch(() => {
      // Surfaced to the user lazily: sendText/sendAudio retry session creation and report errors.
    });
  }, [confirmation, slotOffers, ensureSession]);

  const closeWidget = useCallback(() => {
    stopConversation();
    setIsOpen(false);
    setShowMicModal(false);
  }, [stopConversation]);

  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash === "#reserve") {
        openWidget();
      }
    };

    // ?voice=1 deep link (F-P2): auto-open the widget with the mic permission modal showing.
    // Browsers require a user gesture for getUserMedia, so we can't start recording on load —
    // surfacing the modal (whose "Allow" button is that gesture) is as far as a deep link can go.
    if (new URLSearchParams(window.location.search).get("voice") === "1") {
      openWidget();
      setShowMicModal(true);
    } else {
      handleHash();
    }

    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, [openWidget]);

  const value = useMemo(
    () => ({
      ...reservationSession,
      isOpen,
      uiState,
      showMicModal,
      openWidget,
      closeWidget,
      setUiState,
      setShowMicModal,
    }),
    [reservationSession, isOpen, uiState, showMicModal, openWidget, closeWidget],
  );

  return (
    <WidgetContext.Provider value={value}>{children}</WidgetContext.Provider>
  );
}

export function useWidget() {
  const context = useContext(WidgetContext);
  if (!context) {
    throw new Error("useWidget must be used within WidgetProvider");
  }
  return context;
}
