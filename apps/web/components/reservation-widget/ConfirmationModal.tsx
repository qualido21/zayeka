import { CheckIcon, CloseIcon } from "../ui/icons";

type ConfirmationModalProps = {
  code: string;
  occasion: string;
  dateTime: string;
  onClose: () => void;
  onBookAnother: () => void;
};

export function ConfirmationModal({ code, occasion, dateTime, onClose, onBookAnother }: ConfirmationModalProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-charcoal-ink/50 p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Reservation confirmed"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-md border border-sand-line bg-pure-linen shadow-[var(--shadow-confirm)]">
        <div className="h-1 bg-sage-light" aria-hidden />
        <div className="relative px-6 py-6 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-sm text-warm-gray transition-colors hover:bg-parchment hover:text-charcoal-ink"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
          <div className="mb-3 inline-flex items-center gap-2 font-body text-base font-medium text-sage-confirm">
            <CheckIcon className="h-5 w-5" />
            You&apos;re confirmed
          </div>
          <p className="font-mono text-[32px] font-medium tracking-[0.08em] text-code-gold">{code}</p>
          <p className="mt-3 font-body text-sm text-charcoal-ink">{occasion}</p>
          <p className="mt-1 font-body text-base font-medium text-charcoal-ink">{dateTime}</p>
          <p className="mt-4 font-body text-xs text-warm-gray">Hold: 15 min past reservation time</p>
          <p className="mt-2 font-body text-xs text-warm-gray">Screenshot this code for your visit</p>
          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 rounded-sm bg-saffron-gold px-4 py-2 font-body text-sm font-medium text-pure-linen transition-colors hover:bg-saffron-deep"
            >
              Got it
            </button>
            <button
              type="button"
              onClick={onBookAnother}
              className="min-h-11 rounded-sm border border-sand-line px-4 py-2 font-body text-sm font-medium text-teal-smoke transition-colors hover:bg-parchment"
            >
              Book another table
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
