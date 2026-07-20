"use client";

import { useState } from "react";
import { CloseIcon, MicIcon, MinimizeIcon, SendIcon } from "../ui/icons";
import { ChatTranscript } from "./ChatTranscript";
import { ConfirmationCard } from "./ConfirmationCard";
import { ConfirmationModal } from "./ConfirmationModal";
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
    showConfirmationModal,
    isLoading,
    errorMessage,
    voiceStatus,
    micLevel,
    sendText,
    confirmSlot,
    startConversation,
    stopConversation,
    skipSpeech,
    sendNow,
    clearError,
    resetSession,
    dismissConfirmationModal,
  } = useWidget();

  const [textInput, setTextInput] = useState("");

  const isLive = mode === "live";
  const voiceActive = isLive && voiceStatus !== "idle";
  const isTextMode = uiState === "text-mode" && !voiceActive;
  const headerSpeaking = voiceStatus === "speaking" || (!isLive && uiState === "speaking");

  const handleAllowMic = () => {
    setShowMicModal(false);
    void startConversation();
  };

  const handleSendText = async () => {
    const text = textInput;
    setTextInput("");
    await sendText(text);
  };

  const demoMessages: ChatMessage[] =
    uiState === "welcome" || uiState === "listening"
      ? [WELCOME_MESSAGE]
      : uiState === "slot-offer"
        ? SLOT_OFFER_MESSAGES
        : uiState === "error"
          ? ERROR_MESSAGES
          : uiState === "text-mode"
            ? TEXT_MODE_MESSAGES
            : SPEAKING_MESSAGES;

  const messages: ChatMessage[] = isLive && liveMessages.length > 0 ? liveMessages : demoMessages;

  // Live mode is content-driven: offers/confirmation render whenever they exist, so tappable slot
  // cards stay available even mid-voice-conversation. Demo mode keeps the uiState-driven fixtures.
  const showWelcomeBadge = isLive ? liveMessages.length === 0 : uiState === "welcome";
  const showOffers = isLive ? slotOffers.length > 0 && !confirmation : uiState === "slot-offer";
  const showConfirmation = isLive ? confirmation !== null : uiState === "confirmation";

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
          {headerSpeaking && <SpeakingDots />}
          <button
            type="button"
            onClick={() => {
              stopConversation();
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
              // Full close (✕), unlike minimize, starts a brand-new session — so reopening the
              // widget always begins a fresh booking instead of resuming the last conversation.
              if (isLive) resetSession();
              else stopConversation();
              onClose();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-sm text-mist-white/80 transition-colors hover:bg-pure-linen/10 hover:text-mist-white"
            aria-label="Close assistant"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      {isLive && showConfirmationModal && confirmation && (
        <ConfirmationModal
          code={confirmation.code}
          occasion={confirmation.occasionLabel}
          dateTime={confirmation.dateTimeLabel}
          onClose={dismissConfirmationModal}
          onBookAnother={() => {
            dismissConfirmationModal();
            resetSession();
          }}
        />
      )}

      {uiState === "error" && !voiceActive && (
        <ErrorBanner
          message={isLive ? (errorMessage ?? undefined) : undefined}
          onRetry={() => {
            clearError();
            void startConversation();
          }}
          onTypeInstead={() => {
            clearError();
            setUiState("text-mode");
          }}
        />
      )}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {!isLive && uiState === "listening" ? (
          <div className="flex flex-1 flex-col">
            <ChatTranscript messages={messages} />
            <VoiceListening />
          </div>
        ) : (
          <>
            <ChatTranscript messages={messages}>
              {showWelcomeBadge && (
                <div className="flex justify-center pt-2">
                  <PrivacyBadge />
                </div>
              )}
              {showOffers && (
                <>
                  {!isLive && <OccasionChips />}
                  <SlotOfferCards
                    slots={isLive ? slotOffers : SAMPLE_SLOTS}
                    onSelect={isLive && !voiceActive ? confirmSlot : undefined}
                  />
                </>
              )}
              {showConfirmation &&
                (isLive && confirmation ? (
                  <ConfirmationCard
                    code={confirmation.code}
                    occasion={confirmation.occasionLabel}
                    dateTime={confirmation.dateTimeLabel}
                    onBookAnother={voiceActive ? undefined : resetSession}
                  />
                ) : (
                  <ConfirmationCard />
                ))}
            </ChatTranscript>
            {voiceActive && (
              <VoiceListening
                status={voiceStatus as "listening" | "thinking" | "speaking"}
                level={micLevel}
                onTapCircle={voiceStatus === "listening" ? sendNow : voiceStatus === "speaking" ? skipSpeech : undefined}
              />
            )}
          </>
        )}
      </div>

      <footer className="relative shrink-0 border-t border-sand-line bg-pure-linen px-5 pb-5 pt-4 md:min-h-[72px] md:px-6 md:py-4">
        {voiceActive ? (
          <div className="flex min-h-11 items-center justify-between">
            <button
              type="button"
              onClick={() => {
                stopConversation();
                setUiState("text-mode");
              }}
              className="min-h-11 font-body text-sm text-warm-gray transition-colors hover:text-teal-smoke"
            >
              Type instead
            </button>
            <button
              type="button"
              onClick={stopConversation}
              className="min-h-11 rounded-pill border border-muted-rose/40 px-5 py-2 font-body text-sm font-medium text-muted-rose transition-colors hover:bg-rose-light"
            >
              End conversation
            </button>
            <div className="hidden sm:block">
              <PrivacyBadge />
            </div>
          </div>
        ) : isTextMode ? (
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
            <button
              type="button"
              onClick={() => setShowMicModal(true)}
              disabled={isLive && isLoading}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-sand-line text-teal-smoke hover:bg-parchment disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Switch to voice"
            >
              <MicIcon className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="relative flex min-h-[72px] items-center justify-between md:min-h-[64px]">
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
              aria-label="Start voice conversation"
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
