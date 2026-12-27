import { useEffect, useRef, useState } from "react";
import type { AudioKind, AudioManifest } from "../learn/types";

type Props = {
  trackKey: string;
  fallbackTitle: string;
  ambientKey: string;
  kind: AudioKind;
  onKindChange: (kind: AudioKind) => void;
};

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
  const startedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/audio/manifest.json")
      .then((res) => res.json())
      .then((data: AudioManifest) => {
        if (!cancelled) setManifest(data);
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
  const src = track?.src;
  const ambientSrc = manifest?.[ambientKey]?.src;

  useEffect(() => {
    const voice = voiceRef.current;
    if (!voice) return;
    const onTime = () => {
      if (!voice.duration || Number.isNaN(voice.duration)) {
        setProgress(0);
        return;
      }
      setProgress(voice.currentTime / voice.duration);
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(1);
    };
    voice.addEventListener("timeupdate", onTime);
    voice.addEventListener("ended", onEnded);
    return () => {
      voice.removeEventListener("timeupdate", onTime);
      voice.removeEventListener("ended", onEnded);
    };
  }, []);

  useEffect(() => {
    const voice = voiceRef.current;
    if (!voice || !src) return;
    const wasPlaying = startedRef.current && playing;
    if (voice.getAttribute("src") !== src) {
      voice.src = src;
      voice.load();
      setProgress(0);
    }
    if (wasPlaying) {
      void voice.play().catch(() => setPlaying(false));
    }
  }, [src, playing]);

  useEffect(() => {
    const ambient = ambientRef.current;
    if (!ambient) return;
    ambient.loop = true;
    ambient.volume = 0.18;
    if (ambientSrc && ambient.getAttribute("src") !== ambientSrc) {
      ambient.src = ambientSrc;
      ambient.load();
    }
    if (startedRef.current && playing && ambientOn && ambientSrc) {
      void ambient.play().catch(() => undefined);
    } else {
      ambient.pause();
    }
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
    if (!voice || !src) return;
    if (playing) {
      voice.pause();
      ambientRef.current?.pause();
      setPlaying(false);
      return;
    }
    startedRef.current = true;
    void voice
      .play()
      .then(() => {
        setPlaying(true);
        if (ambientOn) void ambientRef.current?.play().catch(() => undefined);
      })
      .catch(() => setPlaying(false));
  };

  return (
    <div className={`learn-audio${playing ? " playing" : ""}`} role="region" aria-label="Audio">
      <audio ref={voiceRef} preload="metadata">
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
