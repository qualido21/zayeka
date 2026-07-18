import { describe, expect, it } from "vitest";
import { mergeWavChunks } from "../src/sarvam";

function uint32le(value: number): Buffer {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(value, 0);
  return buffer;
}

function buildWav(pcm: Buffer, extraChunk?: Buffer): Buffer {
  const fmtChunk = Buffer.concat([
    Buffer.from("fmt ", "ascii"),
    uint32le(16),
    Buffer.from([1, 0, 1, 0, 0x80, 0x3e, 0, 0, 0, 0x7d, 0, 0, 2, 0, 16, 0]),
  ]);
  const dataChunk = Buffer.concat([Buffer.from("data", "ascii"), uint32le(pcm.length), pcm]);
  const body = Buffer.concat([Buffer.from("WAVE", "ascii"), fmtChunk, extraChunk ?? Buffer.alloc(0), dataChunk]);
  return Buffer.concat([Buffer.from("RIFF", "ascii"), uint32le(body.length), body]);
}

describe("mergeWavChunks", () => {
  it("returns a single chunk unchanged", () => {
    const wav = buildWav(Buffer.from([1, 2, 3, 4]));
    const base64 = wav.toString("base64");

    expect(mergeWavChunks([base64], "audio/wav")).toEqual({ mimeType: "audio/wav", audioBase64: base64 });
  });

  it("concatenates PCM payloads from multiple WAV chunks under one header, with correct sizes", () => {
    const pcm1 = Buffer.from([1, 2, 3, 4]);
    const pcm2 = Buffer.from([5, 6, 7, 8, 9]);
    const wav1 = buildWav(pcm1);
    const wav2 = buildWav(pcm2);

    const merged = mergeWavChunks([wav1.toString("base64"), wav2.toString("base64")], "audio/wav");
    const mergedBuffer = Buffer.from(merged.audioBase64, "base64");

    expect(mergedBuffer.readUInt32LE(4)).toBe(mergedBuffer.length - 8); // RIFF chunk size

    const dataOffset = mergedBuffer.indexOf("data", 12, "ascii") + 8;
    const dataSize = mergedBuffer.readUInt32LE(dataOffset - 4);
    expect(dataSize).toBe(pcm1.length + pcm2.length);
    expect(mergedBuffer.subarray(dataOffset)).toEqual(Buffer.concat([pcm1, pcm2]));
  });

  it("merges the LIVE-API shape: bare header first chunk + raw PCM chunks (one WAV split across chunks)", () => {
    // Observed against the real Sarvam WS API (2026-07-18): chunk 1 is a bare 44-byte WAV header,
    // later chunks are raw PCM with no RIFF headers of their own.
    const pcm1 = Buffer.from([1, 2, 3, 4, 5, 6]);
    const pcm2 = Buffer.from([7, 8, 9, 10]);
    const headerOnly = buildWav(Buffer.alloc(0)); // 44-byte header, empty data
    const merged = mergeWavChunks(
      [headerOnly.toString("base64"), pcm1.toString("base64"), pcm2.toString("base64")],
      "audio/wav"
    );
    const buf = Buffer.from(merged.audioBase64, "base64");

    expect(buf.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(buf.readUInt32LE(4)).toBe(buf.length - 8);
    const dataOffset = buf.indexOf("data", 12, "ascii") + 8;
    expect(buf.readUInt32LE(dataOffset - 4)).toBe(pcm1.length + pcm2.length);
    expect(buf.subarray(dataOffset)).toEqual(Buffer.concat([pcm1, pcm2]));
  });

  it("locates the data chunk correctly even when an extra chunk (e.g. LIST) precedes it", () => {
    const pcm1 = Buffer.from([10, 20, 30]);
    const pcm2 = Buffer.from([40, 50]);
    const extra = Buffer.concat([Buffer.from("LIST", "ascii"), uint32le(4), Buffer.from([0, 0, 0, 0])]);
    const wav1 = buildWav(pcm1, extra);
    const wav2 = buildWav(pcm2);

    const merged = mergeWavChunks([wav1.toString("base64"), wav2.toString("base64")], "audio/wav");
    const mergedBuffer = Buffer.from(merged.audioBase64, "base64");
    const dataOffset = mergedBuffer.indexOf("data", 12, "ascii") + 8;

    expect(mergedBuffer.subarray(dataOffset)).toEqual(Buffer.concat([pcm1, pcm2]));
  });
});
