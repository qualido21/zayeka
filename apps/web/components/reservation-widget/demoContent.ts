import type { ChatMessage } from "./types";

export const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  speaker: "agent",
  text: "Welcome to Zayeka. I'm your host for reservations. How may I assist you this evening? I can help you book a table, check availability, or reschedule or cancel an existing reservation.",
  timestamp: "Just now",
};

export const SPEAKING_MESSAGES: ChatMessage[] = [
  WELCOME_MESSAGE,
  {
    id: "user-1",
    speaker: "user",
    text: "I'd like a table for a special occasion this Friday around 8.",
    timestamp: "Just now",
  },
  {
    id: "agent-2",
    speaker: "agent",
    text: "Wonderful — I'll mark this as a Special Occasion. I have 8:00 PM IST available on Friday, May 30th, with 7:30 PM and 8:30 PM as alternates. Which works best?",
    timestamp: "Just now",
  },
];

export const SLOT_OFFER_MESSAGES: ChatMessage[] = [
  WELCOME_MESSAGE,
  {
    id: "user-1",
    speaker: "user",
    text: "Book a special occasion table for Friday at 8 PM.",
    timestamp: "Just now",
  },
  {
    id: "agent-2",
    speaker: "agent",
    text: "Here are the closest times I can offer — all in IST:",
    timestamp: "Just now",
  },
];

export const ERROR_MESSAGES: ChatMessage[] = [
  WELCOME_MESSAGE,
  {
    id: "system-error",
    speaker: "system",
    text: "Connection interrupted. Please try again.",
  },
];

export const TEXT_MODE_MESSAGES: ChatMessage[] = [
  WELCOME_MESSAGE,
  {
    id: "user-1",
    speaker: "user",
    text: "Table for two tomorrow at 7 PM",
    timestamp: "Just now",
  },
];
