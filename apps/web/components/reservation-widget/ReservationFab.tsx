"use client";

import { MicIcon } from "../ui/icons";

type ReservationFabProps = {
  onClick: () => void;
};

export function ReservationFab({ onClick }: ReservationFabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-4 right-4 z-[1000] flex h-[52px] w-[52px] items-center justify-center rounded-full bg-saffron-gold text-pure-linen shadow-[var(--shadow-widget)] transition-transform hover:bg-saffron-deep active:scale-95 md:bottom-6 md:right-6 md:h-14 md:w-14"
      aria-label="Open voice reservation assistant"
    >
      <MicIcon className="h-6 w-6 md:h-7 md:w-7" />
    </button>
  );
}
