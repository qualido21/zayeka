"use client";

import Image from "next/image";
import Link from "next/link";
import { useWidget } from "../reservation-widget/WidgetContext";
import { ChevronDownIcon } from "../ui/icons";
import { PrimaryButton } from "../ui/PrimaryButton";

export function Hero() {
  const { openWidget } = useWidget();

  return (
    <section className="relative flex min-h-[560px] items-end overflow-hidden lg:min-h-[600px] lg:items-center">
      <Image
        src="/images/hero-bg.svg"
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/50 to-espresso/30"
        aria-hidden
      />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-6 pb-16 pt-32 lg:px-8 lg:pb-24 lg:pt-40">
        <div className="max-w-2xl">
          <p className="mb-4 font-body text-xs font-semibold uppercase tracking-[0.06em] text-mist-white/80 sm:text-sm">
            Contemporary Indian fine dining in New Delhi
          </p>
          <h1 className="font-display text-[36px] font-semibold leading-[1.1] tracking-[-0.02em] text-mist-white sm:text-[44px] lg:text-[56px]">
            <span className="lg:hidden">Reserve in 60 seconds</span>
            <span className="hidden lg:inline">
              Where every table tells a story
            </span>
          </h1>
          <p className="mt-5 max-w-lg font-body text-base leading-relaxed text-soft-white sm:text-lg">
            Speak to book your table. No account, no phone number — just your
            reservation code at the door. All times in IST.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
            <PrimaryButton onClick={openWidget}>Reserve by Voice</PrimaryButton>
            <Link
              href="#menu"
              className="inline-flex min-h-11 items-center justify-center rounded-sm border border-smoke-line px-5 py-3 font-body text-base font-medium text-mist-white transition-colors hover:bg-pure-linen/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-pulse focus-visible:ring-offset-2 focus-visible:ring-offset-espresso"
            >
              View Menu
            </Link>
          </div>
        </div>
      </div>

      <a
        href="#menu"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 text-mist-white/70 transition-colors hover:text-mist-white lg:block"
        aria-label="Scroll to value propositions"
      >
        <ChevronDownIcon className="h-6 w-6 animate-bounce" />
      </a>
    </section>
  );
}
