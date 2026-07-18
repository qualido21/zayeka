import { VoiceWaveform } from "./VoiceWaveform";

type VoiceListeningProps = {
  onStop?: () => void;
};

export function VoiceListening({ onStop }: VoiceListeningProps) {
  const circle = (
    <div className="relative flex h-20 w-20 items-center justify-center">
      <div className="absolute inset-0 rounded-full bg-amber-soft/60" aria-hidden />
      <div className="absolute inset-1 rounded-full border-2 border-amber-pulse" aria-hidden />
      <VoiceWaveform />
    </div>
  );

  if (!onStop) {
    return (
      <div className="flex flex-col items-center gap-4 py-6">
        {circle}
        <p className="font-body text-sm text-warm-gray">Listening…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <button type="button" onClick={onStop} aria-label="Stop recording and send">
        {circle}
      </button>
      <p className="font-body text-sm text-warm-gray">Listening… tap to stop</p>
    </div>
  );
}
