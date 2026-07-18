"use client";

import { MicIcon } from "../ui/icons";

type MicPermissionModalProps = {
  open: boolean;
  onAllow?: () => void;
  onDismiss?: () => void;
};

export function MicPermissionModal({
  open,
  onAllow,
  onDismiss,
}: MicPermissionModalProps) {
  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-20 flex items-end justify-center bg-espresso/40 p-5 md:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mic-permission-title"
    >
      <div className="w-full max-w-sm rounded-md border border-sand-line bg-pure-linen p-6 shadow-[var(--shadow-widget)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-parchment text-teal-smoke">
          <MicIcon className="h-6 w-6" />
        </div>
        <h2
          id="mic-permission-title"
          className="text-center font-display text-xl font-semibold text-charcoal-ink"
        >
          Allow microphone access
        </h2>
        <p className="mt-3 text-center font-body text-sm leading-relaxed text-warm-gray">
          Zayeka uses your microphone for voice reservations only during
          this session. No recordings are stored.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onAllow}
            className="min-h-11 rounded-sm bg-saffron-gold px-4 py-3 font-body text-sm font-semibold text-pure-linen hover:bg-saffron-deep"
          >
            Allow microphone
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-11 rounded-sm border border-sand-line px-4 py-3 font-body text-sm font-medium text-teal-smoke hover:bg-parchment"
          >
            Not now — type instead
          </button>
        </div>
      </div>
    </div>
  );
}
