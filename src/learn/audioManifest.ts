import type { AudioManifest, AudioTrack } from "./types";

export const AMBIENT_VOLUME = 0.12;

export function trackSrc(track: AudioTrack | undefined): string | undefined {
  if (!track?.file) return undefined;
  return `/audio/${track.file}`;
}

export function readManifest(data: unknown): AudioManifest {
  if (!data || typeof data !== "object") return {};
  const manifest: AudioManifest = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue;
    const track = value as Partial<AudioTrack>;
    if (!track.file || !track.title) continue;
    manifest[key] = {
      file: track.file,
      title: track.title,
      kind: track.kind === "deep" || track.kind === "ambient" ? track.kind : "narration",
      duration: typeof track.duration === "number" ? track.duration : 0,
      transcript: typeof track.transcript === "string" ? track.transcript : "",
    };
  }
  return manifest;
}
