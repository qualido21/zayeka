import { ClockIcon, ShieldIcon, TicketIcon } from "../ui/icons";

const valueProps = [
  {
    icon: ClockIcon,
    title: "60-second voice booking",
    description:
      "Tell us your occasion and preferred time — our host handles the rest while you stay on the page.",
  },
  {
    icon: ShieldIcon,
    title: "No phone or email required",
    description:
      "Privacy-first reservations. We never ask for your name, number, or inbox — just a table code.",
  },
  {
    icon: TicketIcon,
    title: "Your code at the door",
    description:
      "Receive a unique reservation code like",
    code: "TABLE-B99",
    descriptionEnd: "to show when you arrive.",
  },
];

export function ValueProps() {
  return (
    <section
      id="experience"
      className="bg-warm-ivory px-6 py-16 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px]">
        <h2 className="text-center font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.01em] text-charcoal-ink lg:text-[40px]">
          Book the way guests prefer
        </h2>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {valueProps.map((prop) => (
            <article
              key={prop.title}
              className="rounded-md border border-sand-line bg-pure-linen p-8 shadow-[var(--shadow-card)]"
            >
              <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-sm bg-parchment text-teal-smoke">
                <prop.icon />
              </div>
              <h3 className="font-display text-xl font-semibold text-charcoal-ink">
                {prop.title}
              </h3>
              <p className="mt-3 font-body text-base leading-relaxed text-warm-gray">
                {prop.description}
                {prop.code ? (
                  <>
                    {" "}
                    <span className="inline-block rounded-sm border border-sand-line bg-code-background px-2 py-0.5 font-mono text-sm tracking-wide text-code-gold">
                      {prop.code}
                    </span>{" "}
                    {prop.descriptionEnd}
                  </>
                ) : null}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
