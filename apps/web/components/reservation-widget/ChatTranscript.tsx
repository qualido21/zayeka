import { ChatBubble } from "./ChatBubble";
import type { ChatMessage } from "./types";

type ChatTranscriptProps = {
  messages: ChatMessage[];
  children?: React.ReactNode;
};

export function ChatTranscript({ messages, children }: ChatTranscriptProps) {
  return (
    <div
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
