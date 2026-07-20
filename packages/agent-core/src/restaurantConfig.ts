import restaurantData from "../data/restaurant.json" with { type: "json" };

export interface RestaurantFaq {
  hours: Record<string, string>;
  location: { address: string; landmark: string; googleMapsQuery: string };
  parking: string;
  contactNote: string;
  menuHighlights: {
    smallPlates: string[];
    mains: string[];
    breads: string[];
    desserts: string[];
    note: string;
  };
}

/** Static FAQ content (hours, location, parking, menu highlights) for general_inquiry —
 *  deliberately just a JSON config, not a tool call: the dataset is small and bounded, so it's
 *  simplest to hand the whole thing to the model once via the system prompt. */
export function getRestaurantFaq(): RestaurantFaq {
  return restaurantData as RestaurantFaq;
}

export function formatRestaurantFaqForPrompt(): string {
  const faq = getRestaurantFaq();
  const hoursLine = Object.entries(faq.hours)
    .map(([day, hours]) => `${day}: ${hours}`)
    .join(", ");
  const menu = faq.menuHighlights;
  return [
    `Hours — ${hoursLine}.`,
    `Location — ${faq.location.address} (${faq.location.landmark}).`,
    `Parking — ${faq.parking}`,
    `Menu highlights — Small plates: ${menu.smallPlates.join("; ")}. Mains: ${menu.mains.join("; ")}. Breads: ${menu.breads.join("; ")}. Desserts: ${menu.desserts.join("; ")}. ${menu.note}`,
  ].join(" ");
}
