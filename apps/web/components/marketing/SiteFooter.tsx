"use client";

import Link from "next/link";
import { useWidget } from "../reservation-widget/WidgetContext";
import { PrimaryButton } from "../ui/PrimaryButton";

const footerLinks = [
  { label: "Menu", href: "#menu" },
  { label: "Reserve", href: "#reserve" },
  { label: "Private Dining", href: "#occasions" },
];

export function SiteFooter() {
  const { openWidget } = useWidget();

  return (
    <footer id="contact" className="bg-espresso px-6 py-16 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="font-display text-2xl font-semibold text-mist-white">
              Zayeka
            </p>
            <p className="mt-3 max-w-xs font-body text-sm leading-relaxed text-soft-white">
              Contemporary Indian fine dining — warm hospitality, privacy-first
              reservations.
            </p>
          </div>

          {/* Hours/address must match packages/agent-core/data/restaurant.json — the voice agent
              answers FAQ from that file, and the site must never contradict the agent. */}
          <div>
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.06em] text-mist-white">
              Hours
            </h3>
            <ul className="mt-4 space-y-2 font-body text-sm text-soft-white">
              <li>Dinner · Tue – Sun · from 6:00 PM</li>
              <li>Lunch · Sat – Sun · 12:30 PM – 3:00 PM</li>
              <li className="text-soft-white/80">Closed Mondays</li>
            </ul>
          </div>

          <div>
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.06em] text-mist-white">
              Location
            </h3>
            <address className="mt-4 not-italic font-body text-sm leading-relaxed text-soft-white">
              12 Lodhi Road, Near Lodhi Gardens
              <br />
              New Delhi 110003
            </address>
          </div>

          <div>
            <h3 className="font-body text-xs font-semibold uppercase tracking-[0.06em] text-mist-white">
              Links
            </h3>
            <ul className="mt-4 space-y-2">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-sm text-soft-white transition-colors hover:text-saffron-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <PrimaryButton onClick={openWidget} className="text-sm">
                Reserve a Table
              </PrimaryButton>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-smoke-line pt-8">
          <p className="font-body text-xs leading-relaxed text-soft-white">
            Privacy-first reservations — no phone numbers, email addresses, or
            full names collected. Your table code is your confirmation. ©{" "}
            {new Date().getFullYear()} Zayeka.
          </p>
        </div>
      </div>
    </footer>
  );
}
