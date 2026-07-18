"use client";

import Link from "next/link";
import { ReservationPanel } from "@/components/reservation-widget/ReservationPanel";
import { useWidget } from "@/components/reservation-widget/WidgetContext";
import type { WidgetUIState } from "@/components/reservation-widget/types";

const PREVIEW_STATES: WidgetUIState[] = [
  "welcome",
  "listening",
  "speaking",
  "slot-offer",
  "confirmation",
  "error",
  "text-mode",
];

export default function WidgetDemoPage() {
  const { setUiState } = useWidget();

  return (
    <div className="min-h-screen bg-warm-ivory px-6 py-10">
      <div className="mx-auto max-w-[1200px]">
        <Link
          href="/"
          className="font-body text-sm text-teal-smoke hover:text-teal-mist"
        >
          ← Back to homepage
        </Link>
        <h1 className="mt-6 font-display text-4xl font-semibold text-charcoal-ink">
          Widget UI states
        </h1>
        <p className="mt-3 max-w-2xl font-body text-base text-warm-gray">
          Static preview of all reservation widget states. Use the dev state
          switcher on the homepage, or browse the grid below.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {PREVIEW_STATES.map((state) => (
            <div key={state}>
              <h2 className="mb-3 font-body text-xs font-semibold uppercase tracking-widest text-warm-gray">
                {state}
              </h2>
              <div className="h-[560px] w-full max-w-[400px] overflow-hidden rounded-lg border border-sand-line">
                <ReservationPanel
                  uiState={state}
                  onClose={() => setUiState(state)}
                  onMinimize={() => setUiState(state)}
                  mode="demo"
                />
              </div>
            </div>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="font-body text-xs font-semibold uppercase tracking-widest text-warm-gray">
            Mic permission modal
          </h2>
          <p className="mt-2 font-body text-sm text-warm-gray">
            Open the widget on the homepage and click &quot;Show mic modal&quot;
            in the dev switcher, or tap the mic button inside the panel.
          </p>
        </section>
      </div>
    </div>
  );
}
