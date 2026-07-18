"use client";

import { OCCASIONS, type OccasionType } from "./types";

type OccasionChipsProps = {
  selected?: OccasionType;
  onSelect?: (occasion: OccasionType) => void;
};

export function OccasionChips({
  selected = "special_occasion",
  onSelect,
}: OccasionChipsProps) {
  return (
    <div className="flex flex-wrap gap-2 px-5 pb-2 md:px-6">
      {OCCASIONS.map((occasion) => {
        const isSelected = selected === occasion.id;
        return (
          <button
            key={occasion.id}
            type="button"
            onClick={() => onSelect?.(occasion.id)}
            className={`min-h-11 rounded-pill border px-4 py-2 font-body text-xs font-semibold uppercase tracking-wide transition-colors ${
              isSelected
                ? "border-[1.5px] border-saffron-gold bg-saffron-gold/15 text-charcoal-ink"
                : "border-sand-line bg-parchment text-charcoal-ink hover:border-saffron-gold/50"
            }`}
          >
            {occasion.label}
          </button>
        );
      })}
    </div>
  );
}
