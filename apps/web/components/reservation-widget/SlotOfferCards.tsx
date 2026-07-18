import type { SlotOffer } from "./types";

type SlotOfferCardsProps = {
  slots?: SlotOffer[];
  onSelect?: (slotId: string) => void;
};

export function SlotOfferCards({
  slots,
  onSelect,
}: SlotOfferCardsProps) {
  return (
    <div className="grid gap-2 px-5 pb-4 md:px-6">
      {slots?.map((slot) => (
        <button
          key={slot.id}
          type="button"
          onClick={() => onSelect?.(slot.id)}
          className={`flex min-h-11 items-center justify-between rounded-sm border px-4 py-3 text-left transition-colors ${
            slot.isPrimary
              ? "border-saffron-gold bg-saffron-gold/10 hover:bg-saffron-gold/15"
              : "border-sand-line bg-pure-linen hover:border-saffron-gold/40"
          }`}
        >
          <span className="font-body text-sm text-warm-gray">{slot.label}</span>
          <span className="font-body text-base font-semibold text-charcoal-ink">
            {slot.time}
            <span className="ml-1 font-body text-xs font-normal text-warm-gray">
              IST
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
