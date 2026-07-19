"use client";

import type { VoiceStatus } from "@/lib/hooks/useVoiceConversation";
import { VoiceWaveform } from "./VoiceWaveform";

type VoiceListeningProps = {
  /** Static Sprint 3 demo rendering when omitted. */
  status?: Exclude<VoiceStatus, "idle">;
  /** Live mic level 0..1 — drives the waveform while listening. */
  level?: number;
  /** Listening: send now. Speaking: skip the spoken reply. */
  onTapCircle?: () => void;
};

const STATUS_TEXT: Record<Exclude<VoiceStatus, "idle">, string> = {
  listening: "Listening… pause when you're done, or tap to send",
  thinking: "Thinking…",
  speaking: "Speaking… tap to skip",
};

/** Five bars whose heights follow the real microphone level (with per-bar variation). */
function LiveWaveform({ level }: { level: number }) {
  const heights = [0.55, 0.85, 1, 0.75, 0.6].map((weight) => 4 + Math.round(20 * Math.min(1, level * 1.6) * weight));
  return (
    <div className="flex h-6 items-end justify-center gap-1" aria-hidden>
      {heights.map((h, i) => (
        <span
          key={i}
          className="w-1 rounded-full bg-amber-pulse transition-[height] duration-75"
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
}

function ThinkingDots() {
  return (
    <div className="flex h-6 items-center justify-center gap-1.5" aria-hidden>
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="speaking-dot h-2 w-2 rounded-full bg-teal-smoke"
          style={{ animationDelay: `${dot * 0.16}s` }}
        />
      ))}
    </div>
  );
}

export function VoiceListening({ status, level = 0, onTapCircle }: VoiceListeningProps) {
  // Static demo rendering (Sprint 3 fixtures / widget-demo grid) — unchanged visuals.
  if (!status) {
    return (
      <div className="flex flex-col items-center gap-4 py-6">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-amber-soft/60" aria-hidden />
          <div className="absolute inset-1 rounded-full border-2 border-amber-pulse" aria-hidden />
          <VoiceWaveform />
        </div>
        <p className="font-body text-sm text-warm-gray">Listening…</p>
      </div>
    );
  }

  const ringScale = status === "listening" ? 1 + Math.min(0.18, level * 0.5) : 1;

  const circle = (
    <div className="relative flex h-20 w-20 items-center justify-center">
      <div
        className={`absolute inset-0 rounded-full transition-transform duration-100 ${
          status === "listening" ? "bg-amber-soft/60" : status === "speaking" ? "bg-sage-light" : "bg-parchment"
        }`}
        style={{ transform: `scale(${ringScale})` }}
        aria-hidden
      />
      <div
        className={`absolute inset-1 rounded-full border-2 ${
          status === "listening" ? "border-amber-pulse" : status === "speaking" ? "border-sage-confirm" : "border-sand-line"
        }`}
        aria-hidden
      />
      {status === "listening" ? <LiveWaveform level={level} /> : status === "thinking" ? <ThinkingDots /> : <VoiceWaveform />}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      {onTapCircle && status !== "thinking" ? (
        <button
          type="button"
          onClick={onTapCircle}
          aria-label={status === "listening" ? "Send what I said so far" : "Skip the spoken reply"}
        >
          {circle}
        </button>
      ) : (
        circle
      )}
      <p className="font-body text-sm text-warm-gray" role="status" aria-live="polite">
        {STATUS_TEXT[status]}
      </p>
    </div>
  );
}
