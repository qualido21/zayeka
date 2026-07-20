"use client";

import { useEffect, useRef } from "react";
import { ChatBubble } from "./ChatBubble";
import type { ChatMessage } from "./types";

type ChatTranscriptProps = {
  messages: ChatMessage[];
  children?: React.ReactNode;
};

export function ChatTranscript({ messages, children }: ChatTranscriptProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Keep the newest message visible as the conversation grows — depends on `messages` itself (not
  // just its length) so an existing bubble growing sentence-by-sentence during voice playback also
  // re-triggers the scroll.
  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, children]);

  return (
    <div
      ref={containerRef}
      className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-5 md:px-6 md:py-6"
      role="log"
      aria-live="polite"
      aria-label="Conversation with the reservation assistant"
    >
      {messages.map((message) => (
        <ChatBubble
          key={message.id}
          speaker={message.speaker}
          timestamp={message.timestamp}
        >
          {message.text}
        </ChatBubble>
      ))}
      {children}
    </div>
  );
}
