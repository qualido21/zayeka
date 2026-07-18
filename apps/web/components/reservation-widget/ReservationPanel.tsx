"use client";

import { useState } from "react";
import { CloseIcon, MicIcon, MinimizeIcon, SendIcon } from "../ui/icons";
import { ChatTranscript } from "./ChatTranscript";
import { ConfirmationCard } from "./ConfirmationCard";
import {
  ERROR_MESSAGES,
  SLOT_OFFER_MESSAGES,
  SPEAKING_MESSAGES,
  TEXT_MODE_MESSAGES,
  WELCOME_MESSAGE,
} from "./demoContent";
import { ErrorBanner } from "./ErrorBanner";
import { MicPermissionModal } from "./MicPermissionModal";
import { OccasionChips } from "./OccasionChips";
import { PrivacyBadge } from "./PrivacyBadge";
import { SlotOfferCards } from "./SlotOfferCards";
import { VoiceListening } from "./VoiceListening";
import type { ChatMessage, WidgetUIState } from "./types";
import { SAMPLE_SLOTS } from "./types";
import { useWidget } from "./WidgetContext";

function SpeakingDots() {
  return (
    <div className="flex items-center gap-1" aria-label="Agent speaking">
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="speaking-dot h-1.5 w-1.5 rounded-full bg-mist-white"
          style={{ animationDelay: `${dot * 0.16}s` }}
        />
      ))}
    </div>
  );
}

type ReservationPanelProps = {
  uiState: WidgetUIState;
  onClose: () => void;
  onMinimize: () => void;
  /** "demo" pins the static Sprint 3 fixtures for design-preview pages (e.g. /widget-demo) and
   *  never reads live session state, regardless of what the shared WidgetContext currently holds. */
  mode?: "live" | "demo";
};

export function ReservationPanel({
  uiState,
  onClose,
  onMinimize,
  mode = "live",
}: ReservationPanelProps) {
  const {
    setUiState,
    showMicModal,
    setShowMicModal,
    messages: liveMessages,
    slotOffers,
    confirmation,
    isLoading,
    isRecording,
    errorMessage,
    sendText,
    confirmSlot,
    startVoiceTurn,
    stopVoiceTurnAndSend,
    cancelVoiceTurn,
    clearError,
  } = useWidget();

  const [textInput, setTextInput] = useState("");

  const isTextMode = uiState === "text-mode";
  const isSpeaking = uiState === "speaking";
  const isLive = mode === "live";

  const handleAllowMic = async () => {
    setShowMicModal(false);
    await startVoiceTurn();
  };

  const handleSendText = async () => {
    const text = textInput;
    setTextInput("");
    await sendText(text);
  };

  const messages: ChatMessage[] =
    isLive && liveMessages.length > 0
      ? liveMessages
      : uiState === "welcome" || uiState === "listening"
        ? [WELCOME_MESSAGE]
        : uiState === "speaking" || uiState === "slot-offer"
          ? uiState === "slot-offer"
            ? SLOT_OFFER_MESSAGES
            : SPEAKING_MESSAGES
          : uiState === "error"
            ? ERROR_MESSAGES
            : uiState === "text-mode"
              ? TEXT_MODE_MESSAGES
              : uiState === "confirmation"
                ? SPEAKING_MESSAGES
                : [WELCOME_MESSAGE];

  return (
    <div
      className="relative flex h-full flex-col overflow-hidden border border-sand-line bg-pure-linen shadow-[var(--shadow-widget)] max-md:rounded-t-lg md:rounded-lg"
      role="dialog"
      aria-label="Voice reservation assistant"
    >
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-smoke-line bg-espresso px-5 md:h-[56px] md:px-6">
        <span className="font-display text-xl font-semibold text-mist-white md:text-[22px]">
          Zayeka
        </span>
        <div className="flex items-center gap-2">
          {isSpeaking && <SpeakingDots />}
          <button
            type="button"
            onClick={() => {
              cancelVoiceTurn();
              onMinimize();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-sm text-mist-white/80 transition-colors hover:bg-pure-linen/10 hover:text-mist-white"
            aria-label="Minimize"
          >
            <MinimizeIcon />
          </button>
          <button
            type="button"
            onClick={() => {
              cancelVoiceTurn();
              onClose();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-sm text-mist-white/80 transition-colors hover:bg-pure-linen/10 hover:text-mist-white"
            aria-label="Close assistant"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      {uiState === "error" && (
        <ErrorBanner
          message={isLive ? (errorMessage ?? undefined) : undefined}
          onRetry={() => {
            clearError();
            setShowMicModal(true);
          }}
          onTypeInstead={() => {
            clearError();
            setUiState("text-mode");
          }}
        />
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {uiState === "listening" ? (
          <div className="flex flex-1 flex-col">
            <ChatTranscript messages={messages} />
            <VoiceListening onStop={isLive && isRecording ? stopVoiceTurnAndSend : undefined} />
          </div>
        ) : (
          <ChatTranscript messages={messages}>
            {uiState === "welcome" && (
              <div className="flex justify-center pt-2">
                <PrivacyBadge />
              </div>
            )}
            {uiState === "slot-offer" && (
              <>
                <OccasionChips />
                <SlotOfferCards
                  slots={isLive ? slotOffers : SAMPLE_SLOTS}
                  onSelect={isLive ? confirmSlot : undefined}
                />
              </>
            )}
            {uiState === "confirmation" &&
              (isLive && confirmation ? (
                <ConfirmationCard
                  code={confirmation.code}
                  occasion={confirmation.occasionLabel}
                  dateTime={confirmation.dateTimeLabel}
                />
              ) : (
                <ConfirmationCard />
              ))}
          </ChatTranscript>
        )}
      </div>

      <footer className="relative shrink-0 border-t border-sand-line bg-pure-linen px-5 pb-5 pt-4 md:h-[72px] md:px-6 md:py-0">
        {isTextMode ? (
          <div className="flex items-end gap-2">
            <textarea
              rows={1}
              value={isLive ? textInput : ""}
              onChange={(event) => setTextInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  if (isLive && !isLoading && textInput.trim()) {
                    void handleSendText();
                  }
                }
              }}
              readOnly={!isLive}
              disabled={isLive && isLoading}
              placeholder="Type your message…"
              className="min-h-11 flex-1 resize-none rounded-sm border border-sand-line bg-parchment px-3 py-2.5 font-body text-[15px] text-charcoal-ink placeholder:text-warm-gray focus:outline-none focus:ring-2 focus:ring-saffron-gold disabled:opacity-60"
              aria-label="Message input"
            />
            <button
              type="button"
              onClick={() => void handleSendText()}
              disabled={isLive && (isLoading || !textInput.trim())}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-saffron-gold text-pure-linen hover:bg-saffron-deep disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          </div>
        ) : (
          <div className="relative flex min-h-[72px] items-center justify-between md:min-h-[72px]">
            <button
              type="button"
              onClick={() => setUiState("text-mode")}
              className="min-h-11 font-body text-sm text-warm-gray transition-colors hover:text-teal-smoke"
            >
              Type instead
            </button>

            <button
              type="button"
              onClick={() => setShowMicModal(true)}
              disabled={isLive && isLoading}
              className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-saffron-gold text-pure-linen shadow-[var(--shadow-card)] transition-transform hover:bg-saffron-deep active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 md:h-14 md:w-14"
              aria-label="Start voice input"
            >
              <MicIcon className="h-7 w-7" />
            </button>

            <div className="hidden sm:block">
              <PrivacyBadge />
            </div>
            <div className="w-16 sm:hidden" aria-hidden />
          </div>
        )}
      </footer>

      <MicPermissionModal
        open={showMicModal}
        onAllow={isLive ? handleAllowMic : () => setShowMicModal(false)}
        onDismiss={() => {
          setShowMicModal(false);
          setUiState("text-mode");
        }}
      />
    </div>
  );
}
