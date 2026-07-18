import {
  SparklesIcon,
  SunIcon,
  UsersIcon,
  UtensilsIcon,
  WineIcon,
} from "../ui/icons";

const occasions = [
  {
    icon: UtensilsIcon,
    name: "Standard Dining",
    description: "Intimate tables for everyday celebrations and weekday dinners.",
  },
  {
    icon: UsersIcon,
    name: "Large Group 6+",
    description: "Communal seating and extended service for gatherings of six or more.",
  },
  {
    icon: SunIcon,
    name: "Outdoor / Patio",
    description: "Al fresco evenings with curated small plates and monsoon-ready cover.",
  },
  {
    icon: SparklesIcon,
    name: "Special Occasion",
    description: "Anniversaries and milestones with kitchen notes and table flourishes.",
  },
  {
    icon: WineIcon,
    name: "Bar / Lounge",
    description: "Counter seating, tasting pours, and late-night bar bites until close.",
  },
];

export function OccasionsSection() {
  return (
    <section id="occasions" className="bg-parchment px-6 py-16 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="font-display text-[28px] font-semibold leading-[1.15] text-charcoal-ink lg:text-[40px]">
          Every visit is an occasion
        </h2>
        <p className="mt-4 max-w-2xl font-body text-base leading-relaxed text-warm-gray lg:text-lg">
          Choose how you&apos;d like to dine — our voice host routes you to the
          right table and kitchen prep.
        </p>

        <div className="-mx-6 mt-10 flex gap-4 overflow-x-auto px-6 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
          {occasions.map((occasion, index) => (
            <article
              key={occasion.name}
              className={`min-w-[220px] shrink-0 rounded-md border bg-pure-linen p-5 lg:min-w-0 ${
                index === 3
                  ? "border-[1.5px] border-saffron-gold bg-saffron-gold/15"
                  : "border-sand-line"
              }`}
            >
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-sm text-teal-smoke">
                <occasion.icon className="h-5 w-5" />
              </div>
              <h3 className="font-body text-xs font-semibold uppercase tracking-[0.06em] text-charcoal-ink">
                {occasion.name}
              </h3>
              <p className="mt-2 font-body text-sm leading-relaxed text-warm-gray">
                {occasion.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
