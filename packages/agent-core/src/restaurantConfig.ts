import restaurantData from "../data/restaurant.json" with { type: "json" };

export interface RestaurantFaq {
  hours: Record<string, string>;
  location: { address: string; landmark: string; googleMapsQuery: string };
  parking: string;
  contactNote: string;
}

/** Static FAQ content (hours, location, parking) for general_inquiry — deliberately just a JSON
 *  config, not a tool call: the dataset is small and bounded, so it's simplest to hand the whole
 *  thing to the model once via the system prompt rather than adding a round-trip tool. */
export function getRestaurantFaq(): RestaurantFaq {
  return restaurantData as RestaurantFaq;
}

export function formatRestaurantFaqForPrompt(): string {
  const faq = getRestaurantFaq();
  const hoursLine = Object.entries(faq.hours)
    .map(([day, hours]) => `${day}: ${hours}`)
    .join(", ");
  return [
    `Hours — ${hoursLine}.`,
    `Location — ${faq.location.address} (${faq.location.landmark}).`,
    `Parking — ${faq.parking}`,
  ].join(" ");
}
