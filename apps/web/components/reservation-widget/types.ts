export type OccasionType =
  | "standard_dining"
  | "large_group"
  | "outdoor_patio"
  | "special_occasion"
  | "bar_lounge";

export type WidgetUIState =
  | "welcome"
  | "listening"
  | "speaking"
  | "slot-offer"
  | "confirmation"
  | "error"
  | "text-mode";

export type ChatSpeaker = "agent" | "user" | "system";

export type ChatMessage = {
  id: string;
  speaker: ChatSpeaker;
  text: string;
  timestamp?: string;
};

export type SlotOffer = {
  id: string;
  time: string;
  label: string;
  isPrimary?: boolean;
};

export const OCCASIONS: { id: OccasionType; label: string }[] = [
  { id: "standard_dining", label: "Standard Dining" },
  { id: "large_group", label: "Large Group 6+" },
  { id: "outdoor_patio", label: "Outdoor / Patio" },
  { id: "special_occasion", label: "Special Occasion" },
  { id: "bar_lounge", label: "Bar / Lounge" },
];

export const SAMPLE_SLOTS: SlotOffer[] = [
  { id: "1", time: "8:00 PM", label: "Friday, May 30", isPrimary: true },
  { id: "2", time: "7:30 PM", label: "Friday, May 30" },
  { id: "3", time: "8:30 PM", label: "Friday, May 30" },
];
