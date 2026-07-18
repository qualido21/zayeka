export function VoiceWaveform() {
  return (
    <div
      className="flex h-6 items-end justify-center gap-1"
      aria-hidden
    >
      {[0, 1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          className="voice-waveform-bar w-1 rounded-full bg-amber-pulse"
          style={{ animationDelay: `${bar * 0.12}s` }}
        />
      ))}
    </div>
  );
}
