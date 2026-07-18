import type { ChatSpeaker } from "./types";

type ChatBubbleProps = {
  speaker: ChatSpeaker;
  children: React.ReactNode;
  timestamp?: string;
};

export function ChatBubble({ speaker, children, timestamp }: ChatBubbleProps) {
  if (speaker === "system") {
    return (
      <div className="flex justify-center">
        <div className="max-w-[90%] rounded-sm bg-sage-light px-4 py-2 text-center font-body text-sm text-charcoal-ink">
          {children}
        </div>
      </div>
    );
  }

  const isAgent = speaker === "agent";

  return (
    <div
      className={`flex max-w-[85%] flex-col gap-1 ${isAgent ? "items-start self-start" : "items-end self-end"}`}
    >
      <div
        className={`px-4 py-3 font-body text-[15px] leading-relaxed md:text-base ${
          isAgent
            ? "rounded-[4px_16px_16px_16px] bg-parchment text-charcoal-ink"
            : "rounded-[16px_4px_16px_16px] bg-espresso text-mist-white"
        }`}
      >
        {children}
      </div>
      {timestamp && (
        <span className="px-1 font-body text-xs uppercase tracking-wide text-warm-gray">
          {timestamp}
        </span>
      )}
    </div>
  );
}
