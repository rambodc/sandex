import { useEffect, useMemo, useRef, useState } from "react";
import { AudioPlayer } from "../components/AudioPlayer";
import { LearnNav } from "../components/LearnNav";
import { chopsTrackKey } from "../learn/audioKeys";
import { STEPS } from "../learn/chopsdata";
import { webglAvailable } from "../learn/common";
import { DIAG } from "../learn/diagrams";
import type { ChopsSceneApi } from "../learn/chopsScene";
import type { AudioKind } from "../learn/types";

function readStep() {
  const raw = Number(new URLSearchParams(window.location.search).get("step") || "1");
  if (!Number.isFinite(raw)) return 0;
  return Math.max(0, Math.min(STEPS.length - 1, raw - 1));
}

export function ChopsLessonPage() {
  const [idx, setIdx] = useState(readStep);
  const [kind, setKind] = useState<AudioKind>("narr");
  const [webgl] = useState(() =>
    typeof window === "undefined" ? true : webglAvailable(),
  );
  const [mobile, setMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 1000 : false,
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ChopsSceneApi | null>(null);
  const step = STEPS[idx];

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 1000);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.classList.add("learn-body", "learn-chops");
    return () => {
      document.body.classList.remove("learn-body", "learn-chops");
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const labels = labelsRef.current;
    if (!webgl || !canvas || !stage || !labels) return;
    let cancelled = false;
    void import("../learn/chopsScene").then(({ mountChopsScene }) => {
      if (cancelled) return;
      const api = mountChopsScene({ canvas, stage, labels });
      sceneRef.current = api;
      api.setStep(idx, true);
      api.resize();
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webgl]);

  useEffect(() => {
    sceneRef.current?.setStep(idx);
  }, [idx]);

  useEffect(() => {
    const onResize = () => sceneRef.current?.resize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mobile]);

  const go = (next: number) => {
    setIdx(Math.max(0, Math.min(STEPS.length - 1, next)));
  };

  const fallbackTitle = useMemo(
    () => (kind === "deep" ? step.deep : step.t),
    [kind, step],
  );

  return (
    <div className="learn-page learn-chops-page">
      <LearnNav path="/learn/chops" />
      <div className="learn-stage" ref={stageRef}>
        {webgl ? (
          <canvas ref={canvasRef} aria-label="3D cutaway of a CHOPS well" />
        ) : (
          <div className="learn-fallback chops-fallback">
            <p>This device cannot show the 3D well model. The lesson steps are listed below.</p>
          </div>
        )}
        <div className="labels" ref={labelsRef} />
        <div className="scale">3D model, not to scale</div>
      </div>
      <main className="clayout">
        <div className="view" id="view" />
        <section className="lesson glass" id="lesson">
          <div className="lhead">
            <p className="eyebrow">Cold heavy oil production with sand</p>
            <h1>CHOPS</h1>
            <p className="sub">
              Producing heavy oil without heat by letting the sand come up with it.
            </p>
          </div>
          <nav className="steps" id="steps" aria-label="Lesson steps">
            {STEPS.map((item, i) => (
              <button
                key={item.k}
                type="button"
                className={i < idx ? "done" : undefined}
                aria-current={i === idx ? "step" : undefined}
                onClick={() => go(i)}
              >
                <i />
                {item.s}
              </button>
            ))}
          </nav>
          <article className="step" id="step" aria-live="polite">
            <h2>{step.t}</h2>
            <p>{step.b}</p>
            <div className="diag" dangerouslySetInnerHTML={{ __html: DIAG[step.d] }} />
            <dl className="facts">
              {step.f.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </article>
          <div className="ctrl">
            <button type="button" id="prev" aria-label="Previous step" disabled={idx === 0} onClick={() => go(idx - 1)}>
              ← Back
            </button>
            <span id="count">
              {mobile ? `${idx + 1} / ${STEPS.length} · ${step.s}` : `${idx + 1} of ${STEPS.length}`}
            </span>
            <button type="button" id="next" disabled={idx === STEPS.length - 1} onClick={() => go(idx + 1)}>
              Next →
            </button>
          </div>
          <details className="limits">
            <summary>Where CHOPS works and its limits</summary>
            <p>
              CHOPS suits thin, loose sand layers, often 3 to 10 m thick, where heating with
              steam would waste too much heat. It is used mainly in the Lloydminster heavy-oil
              belt of Alberta and Saskatchewan.
            </p>
            <p>
              It typically recovers 5 to 15% of the oil in place. Handling the sand and
              controlling methane are ongoing challenges.
            </p>
          </details>
          <p className="sources">
            Sources:{" "}
            <a href="https://open.alberta.ca/publications/2815953">
              Dusseault, CHOPS in the Canadian Heavy Oil Industry (2002)
            </a>
            ;{" "}
            <a href="https://doi.org/10.1016/j.egyr.2026.109748">Sadeq et al., Energy Reports (2026)</a>
            ;{" "}
            <a href="https://onepetro.org/spe/general-information/1364/Cold-heavy-oil-production-with-sand">
              SPE CHOPS overview
            </a>
            .
          </p>
        </section>
      </main>
      <AudioPlayer
        trackKey={chopsTrackKey(kind, step.k)}
        fallbackTitle={fallbackTitle}
        ambientKey="ambient-chops"
        kind={kind}
        onKindChange={setKind}
      />
    </div>
  );
}
