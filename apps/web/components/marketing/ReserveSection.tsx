"use client";

import Link from "next/link";
import { useWidget } from "../reservation-widget/WidgetContext";
import { PrimaryButton } from "../ui/PrimaryButton";

export function ReserveSection() {
  const { openWidget } = useWidget();

  return (
    <section
      id="reserve"
      className="scroll-mt-20 bg-warm-ivory px-6 py-16 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] text-center">
        <h2 className="font-display text-[28px] font-semibold leading-[1.15] text-charcoal-ink lg:text-[40px]">
          Reserve your table
        </h2>
        <p className="mx-auto mt-4 max-w-xl font-body text-base leading-relaxed text-warm-gray lg:text-lg">
          Speak or type with our voice host — no forms, no PII. Tap below or use
          the floating button to open the reservation assistant.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <PrimaryButton onClick={openWidget}>Reserve by Voice</PrimaryButton>
          <PrimaryButton onClick={openWidget}>Reserve a Table</PrimaryButton>
        </div>
        <p className="mt-6 font-body text-sm text-warm-gray">
          <Link href="/widget-demo" className="text-teal-smoke hover:text-teal-mist">
            Preview all widget UI states →
          </Link>
        </p>
      </div>
    </section>
  );
}
