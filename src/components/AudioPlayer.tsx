import { useEffect, useRef, useState } from "react";
import { AMBIENT_VOLUME, readManifest, trackSrc } from "../learn/audioManifest";
import type { AudioKind, AudioManifest } from "../learn/types";

type Props = {
  trackKey: string;
  fallbackTitle: string;
  ambientKey: string;
  kind: AudioKind;
  onKindChange: (kind: AudioKind) => void;
};

function prepareAudio(audio: HTMLAudioElement) {
  audio.preload = "none";
  audio.setAttribute("playsinline", "true");
  audio.setAttribute("webkit-playsinline", "true");
}

function assignSrc(audio: HTMLAudioElement, src: string) {
  if (audio.getAttribute("src") === src) return;
  audio.src = src;
}

export function AudioPlayer({
  trackKey,
  fallbackTitle,
  ambientKey,
  kind,
  onKindChange,
}: Props) {
  const voiceRef = useRef<HTMLAudioElement | null>(null);
  const ambientRef = useRef<HTMLAudioElement | null>(null);
  const [manifest, setManifest] = useState<AudioManifest | null>(null);
  const [playing, setPlaying] = useState(false);
  const [ambientOn, setAmbientOn] = useState(true);
  const [progress, setProgress] = useState(0);
  const unlockedRef = useRef(false);
  const playingRef = useRef(false);
  const ambientOnRef = useRef(true);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    ambientOnRef.current = ambientOn;
  }, [ambientOn]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/audio/manifest.json")
      .then((res) => res.json())
      .then((data: unknown) => {
        if (!cancelled) setManifest(readManifest(data));
      })
      .catch(() => {
        if (!cancelled) setManifest({});
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const track = manifest?.[trackKey];
  const title = track?.title || fallbackTitle;
  const src = trackSrc(track);
  const ambientSrc = trackSrc(manifest?.[ambientKey]);
  const durationHint = track?.duration || 0;

  useEffect(() => {
    const voice = voiceRef.current;
    const ambient = ambientRef.current;
    if (voice) prepareAudio(voice);
    if (ambient) {
      prepareAudio(ambient);
      ambient.loop = true;
      ambient.volume = AMBIENT_VOLUME;
    }
  }, []);

  useEffect(() => {
    const voice = voiceRef.current;
    if (!voice) return;
    const onTime = () => {
      const duration =
        voice.duration && !Number.isNaN(voice.duration) ? voice.duration : durationHint;
      if (!duration) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, voice.currentTime / duration));
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(1);
      ambientRef.current?.pause();
    };
    voice.addEventListener("timeupdate", onTime);
    voice.addEventListener("ended", onEnded);
    return () => {
      voice.removeEventListener("timeupdate", onTime);
      voice.removeEventListener("ended", onEnded);
    };
  }, [durationHint]);

  useEffect(() => {
    const voice = voiceRef.current;
    if (!voice || !src || !unlockedRef.current) return;
    assignSrc(voice, src);
    setProgress(0);
    if (!playingRef.current) return;
    void voice.play().catch(() => setPlaying(false));
  }, [src]);

  useEffect(() => {
    const ambient = ambientRef.current;
    if (!ambient) return;
    ambient.loop = true;
    ambient.volume = AMBIENT_VOLUME;
    if (!unlockedRef.current || !playing || !ambientOn || !ambientSrc) {
      ambient.pause();
      return;
    }
    assignSrc(ambient, ambientSrc);
    void ambient.play().catch(() => undefined);
  }, [ambientSrc, ambientOn, playing]);

  useEffect(() => {
    const voice = voiceRef.current;
    const ambient = ambientRef.current;
    return () => {
      voice?.pause();
      ambient?.pause();
    };
  }, []);

  const togglePlay = () => {
    const voice = voiceRef.current;
    const ambient = ambientRef.current;
    if (!voice || !src) return;
    if (playing) {
      voice.pause();
      ambient?.pause();
      setPlaying(false);
      return;
    }
    // iOS Safari only allows playback that starts inside the tap handler.
    assignSrc(voice, src);
    unlockedRef.current = true;
    const voicePlay = voice.play();
    if (ambient && ambientOnRef.current && ambientSrc) {
      ambient.loop = true;
      ambient.volume = AMBIENT_VOLUME;
      assignSrc(ambient, ambientSrc);
      void ambient.play().catch(() => undefined);
    }
    void voicePlay
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
        ambient?.pause();
      });
  };

  return (
    <div className={`learn-audio${playing ? " playing" : ""}`} role="region" aria-label="Audio">
      <audio ref={voiceRef} preload="none">
        <track kind="captions" />
      </audio>
      <audio ref={ambientRef} preload="none">
        <track kind="captions" />
      </audio>
      <button
        className="play"
        type="button"
        aria-label={playing ? "Pause audio" : "Play audio"}
        onClick={togglePlay}
        disabled={!src}
      >
        {playing ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 3h3v10H4zM9 3h3v10H9z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        )}
      </button>
      <div className="meta">
        <div className="title">
          <span className="wave" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="t">
            {kind === "deep" ? "Deep dive · " : ""}
            {title}
          </span>
        </div>
        <div className="prog" aria-hidden="true">
          <i style={{ width: `${Math.round(progress * 1000) / 10}%` }} />
        </div>
        {track?.transcript ? (
          <p className="sr-transcript">{track.transcript}</p>
        ) : null}
      </div>
      <div className="opts">
        <div className="tracks" role="group" aria-label="Audio track">
          <button
            type="button"
            aria-pressed={kind === "narr"}
            onClick={() => onKindChange("narr")}
          >
            Narration
          </button>
          <button
            type="button"
            aria-pressed={kind === "deep"}
            onClick={() => onKindChange("deep")}
          >
            Deep dive
          </button>
        </div>
        <button
          type="button"
          className="amb"
          aria-pressed={ambientOn}
          onClick={() => setAmbientOn((value) => !value)}
        >
          <span className="sw" />
          <span className="al">
            Ambient<span className="ax"> sound</span>
          </span>
        </button>
      </div>
    </div>
  );
}
