"use client";

import Link from "next/link";
import { useState } from "react";
import { useWidget } from "../reservation-widget/WidgetContext";
import { CloseIcon, MenuIcon } from "../ui/icons";
import { PrimaryButton } from "../ui/PrimaryButton";

const navLinks = [
  { label: "Menu", href: "#menu" },
  { label: "Occasions", href: "#occasions" },
  { label: "Hours", href: "#hours" },
  { label: "Contact", href: "#contact" },
];

export function SiteNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openWidget } = useWidget();

  return (
    <header className="sticky top-0 z-50 border-b border-sand-line bg-warm-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6 lg:h-[72px] lg:px-8">
        <Link
          href="/"
          className="font-display text-2xl font-semibold tracking-tight text-charcoal-ink"
        >
          Zayeka
        </Link>

        <nav
          className="hidden items-center gap-8 md:flex"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-body text-sm text-warm-gray transition-colors hover:text-saffron-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <PrimaryButton onClick={openWidget}>Reserve a Table</PrimaryButton>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-sm text-charcoal-ink transition-colors hover:bg-parchment md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          className="border-t border-sand-line bg-warm-ivory px-6 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="block rounded-sm px-2 py-3 font-body text-base text-warm-gray transition-colors hover:bg-parchment hover:text-saffron-gold"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-3">
              <PrimaryButton
                onClick={() => {
                  setMobileOpen(false);
                  openWidget();
                }}
                className="w-full"
              >
                Reserve a Table
              </PrimaryButton>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
