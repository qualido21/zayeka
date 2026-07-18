"use client";

import { useWidget } from "./WidgetContext";
import type { WidgetUIState } from "./types";

const STATES: { id: WidgetUIState; label: string }[] = [
  { id: "welcome", label: "Welcome" },
  { id: "listening", label: "Listening" },
  { id: "speaking", label: "Speaking" },
  { id: "slot-offer", label: "Slot offer" },
  { id: "confirmation", label: "Confirmation" },
  { id: "error", label: "Error" },
  { id: "text-mode", label: "Text mode" },
];

export function WidgetStateSwitcher() {
  const { isOpen, uiState, setUiState, setShowMicModal, openWidget } =
    useWidget();

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-4 z-[1001] max-w-[220px] rounded-md border border-sand-line bg-pure-linen p-3 shadow-[var(--shadow-card)]">
      <p className="mb-2 font-body text-[10px] font-semibold uppercase tracking-widest text-warm-gray">
        Dev: widget state
      </p>
      {!isOpen && (
        <button
          type="button"
          onClick={openWidget}
          className="mb-2 w-full rounded-sm bg-parchment px-2 py-1.5 font-body text-xs text-charcoal-ink hover:bg-sand-line/50"
        >
          Open widget
        </button>
      )}
      <select
        value={uiState}
        onChange={(event) => {
          const next = event.target.value as WidgetUIState;
          setUiState(next);
          if (next !== "listening") {
            setShowMicModal(false);
          }
        }}
        className="w-full rounded-sm border border-sand-line bg-parchment px-2 py-2 font-body text-xs text-charcoal-ink"
        aria-label="Preview widget UI state"
      >
        {STATES.map((state) => (
          <option key={state.id} value={state.id}>
            {state.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => setShowMicModal(true)}
        className="mt-2 w-full rounded-sm border border-sand-line px-2 py-1.5 font-body text-xs text-teal-smoke hover:bg-parchment"
      >
        Show mic modal
      </button>
    </div>
  );
}
