"use client";

import { useCallback, useRef, useState } from "react";

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/** Decodes and plays a single base64-encoded audio clip via the Web Audio API. */
export function useAudioPlayback() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);

  const getContext = useCallback((): AudioContext => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }
    return audioContextRef.current;
  }, []);

  const play = useCallback(
    async (audioBase64: string): Promise<void> => {
      const context = getContext();
      if (context.state === "suspended") {
        await context.resume();
      }

      const audioBuffer = await context.decodeAudioData(base64ToArrayBuffer(audioBase64));
      const source = context.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(context.destination);

      setIsPlaying(true);
      await new Promise<void>((resolve) => {
        source.onended = () => resolve();
        source.start();
      });
      setIsPlaying(false);
    },
    [getContext]
  );

  return { isPlaying, play };
}
