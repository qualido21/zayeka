import Link from "next/link";
import { MapPinIcon } from "../ui/icons";

// Must match packages/agent-core/data/restaurant.json — the voice agent answers hours/location
// questions from that file, and the site must never contradict the agent.
const hours = [
  { day: "Monday", time: "Closed" },
  { day: "Tuesday – Thursday", time: "6:00 PM – 11:00 PM" },
  { day: "Friday", time: "6:00 PM – 11:30 PM" },
  { day: "Saturday", time: "12:30 PM – 3:00 PM · 6:00 PM – 11:30 PM" },
  { day: "Sunday", time: "12:30 PM – 3:00 PM · 6:00 PM – 10:30 PM" },
];

export function HoursLocation() {
  return (
    <section id="hours" className="bg-parchment px-6 py-16 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="font-display text-[22px] font-semibold leading-tight text-charcoal-ink lg:text-[28px]">
            Hours &amp; Location
          </h2>
          <p className="mt-4 font-body text-base leading-relaxed text-warm-gray">
            All reservation times are in{" "}
            <span className="font-medium text-charcoal-ink">IST</span> (India
            Standard Time).
          </p>

          <dl className="mt-8 space-y-4">
            {hours.map((row) => (
              <div
                key={row.day}
                className="border-b border-sand-line pb-4 last:border-b-0 last:pb-0"
              >
                <dt className="font-body text-sm font-semibold text-charcoal-ink">
                  {row.day}
                </dt>
                <dd className="mt-1 font-body text-sm text-warm-gray">
                  {row.time}
                </dd>
              </div>
            ))}
          </dl>

          <address className="mt-8 not-italic">
            <p className="font-body text-base font-medium text-charcoal-ink">
              12 Lodhi Road, Near Lodhi Gardens
            </p>
            <p className="mt-1 font-body text-base text-warm-gray">
              New Delhi 110003
            </p>
            <p className="mt-1 font-body text-sm text-warm-gray">
              Landmark: opposite the east gate of Lodhi Gardens, near Khan Market
            </p>
          </address>

          <Link
            href="https://maps.google.com/?q=Zayeka+Lodhi+Road+New+Delhi"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block font-body text-sm font-medium text-teal-smoke transition-colors hover:text-teal-mist"
          >
            Get directions
          </Link>
        </div>

        <div className="overflow-hidden rounded-md border border-sand-line bg-pure-linen shadow-[var(--shadow-card)]">
          <div className="flex aspect-[4/3] flex-col items-center justify-center bg-parchment p-8 text-center lg:aspect-auto lg:min-h-[360px]">
            <MapPinIcon className="h-10 w-10 text-warm-gray" />
            <p className="mt-4 font-body text-sm text-warm-gray">
              Map preview
            </p>
            <p className="mt-1 font-body text-xs text-warm-gray">
              Interactive map in production
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
