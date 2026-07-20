// Dish list mirrors packages/agent-core/data/restaurant.json menuHighlights — the voice agent
// answers menu questions from that file, and the site must never contradict the agent.
const menu = [
  {
    course: "Small Plates",
    dishes: [
      { name: "Galouti Kebab", detail: "silken lamb kebab on saffron sheermal", price: "₹745" },
      { name: "Tandoori Broccoli", detail: "charred florets, smoked almond cream", price: "₹545" },
      { name: "Amritsari Fish", detail: "river sole, carom crust, kokum tartare", price: "₹695" },
      { name: "Dahi ke Kebab", detail: "hung-curd kebab, apricot chutney", price: "₹495" },
    ],
  },
  {
    course: "Mains",
    dishes: [
      { name: "Butter Chicken", detail: "18-hour tomato makhani, kasuri methi", price: "₹895" },
      { name: "Dal Zayeka", detail: "black urad simmered for 48 hours", price: "₹645" },
      { name: "Laal Maas", detail: "slow-braised lamb, Mathania chillies", price: "₹1,095" },
      { name: "Malai Kofta", detail: "paneer dumplings, saffron korma", price: "₹745" },
      { name: "Subz Biryani", detail: "seasonal vegetables, burani raita", price: "₹795" },
    ],
  },
  {
    course: "Breads & Desserts",
    dishes: [
      { name: "Truffle-Butter Kulcha", detail: "hand-torn, tandoor-blistered", price: "₹295" },
      { name: "Daulat ki Chaat", detail: "winter cloud dessert, rose, pistachio", price: "₹495" },
      { name: "Gulab Jamun Cheesecake", detail: "baked New York style, saffron glaze", price: "₹545" },
      { name: "Kesar Pista Kulfi Falooda", detail: "hand-churned, vermicelli, basil seeds", price: "₹445" },
    ],
  },
];

export function MenuSection() {
  return (
    <section id="menu" className="bg-warm-ivory px-6 py-16 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="text-center font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.01em] text-charcoal-ink lg:text-[40px]">
          The menu
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-center font-body text-base leading-relaxed text-warm-gray">
          Seasonal North Indian cooking over live fire and slow flame. Five-course tasting menu
          ₹2,950 per guest (vegetarian ₹2,650).
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:gap-8">
          {menu.map((section) => (
            <article
              key={section.course}
              className="rounded-md border border-sand-line bg-pure-linen p-8 shadow-[var(--shadow-card)]"
            >
              <h3 className="font-body text-xs font-semibold uppercase tracking-[0.06em] text-teal-smoke">
                {section.course}
              </h3>
              <ul className="mt-5 space-y-5">
                {section.dishes.map((dish) => (
                  <li key={dish.name}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-lg font-semibold text-charcoal-ink">
                        {dish.name}
                      </span>
                      <span className="shrink-0 font-mono text-sm text-code-gold">{dish.price}</span>
                    </div>
                    <p className="mt-0.5 font-body text-sm leading-relaxed text-warm-gray">
                      {dish.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="mt-8 text-center font-body text-sm text-warm-gray">
          Dishes change with the seasons. For allergies and dietary questions, our staff will be
          happy to guide you at your table.
        </p>
      </div>
    </section>
  );
}
