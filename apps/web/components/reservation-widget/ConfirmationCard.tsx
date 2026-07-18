import { CheckIcon } from "../ui/icons";

type ConfirmationCardProps = {
  code?: string;
  occasion?: string;
  dateTime?: string;
};

export function ConfirmationCard({
  code = "TABLE-B99",
  occasion = "Special Occasion · Anniversary",
  dateTime = "Friday, May 30 · 8:00 PM IST",
}: ConfirmationCardProps) {
  return (
    <div className="mx-5 mb-4 overflow-hidden rounded-md border border-sand-line bg-pure-linen shadow-[var(--shadow-confirm)] md:mx-6">
      <div className="h-1 bg-sage-light" aria-hidden />
      <div className="px-5 py-5 text-center">
        <div className="mb-3 inline-flex items-center gap-2 font-body text-base font-medium text-sage-confirm">
          <CheckIcon className="h-5 w-5" />
          You&apos;re confirmed
        </div>
        <p className="font-mono text-[26px] font-medium tracking-[0.08em] text-code-gold md:text-[32px]">
          {code}
        </p>
        <p className="mt-3 font-body text-sm text-charcoal-ink">{occasion}</p>
        <p className="mt-1 font-body text-sm font-medium text-charcoal-ink">
          {dateTime}
        </p>
        <p className="mt-4 font-body text-xs text-warm-gray">
          Hold: 15 min past reservation time
        </p>
        <p className="mt-2 font-body text-xs text-warm-gray">
          Screenshot this code for your visit
        </p>
      </div>
    </div>
  );
}
