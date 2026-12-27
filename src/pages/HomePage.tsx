import { useEffect, useMemo, useRef, useState } from "react";
import { AudioPlayer } from "../components/AudioPlayer";
import { LearnNav } from "../components/LearnNav";
import { Link } from "../components/Link";
import { homeTrackKey, homeTrackTitle } from "../learn/audioKeys";
import { webglAvailable } from "../learn/common";
import { METHOD_ORDER, METHODS, REGIONS } from "../learn/content";
import { GrainDiagram } from "../learn/GrainDiagram";
import { MethodIcon } from "../learn/MethodIcon";
import type { HomeSceneApi } from "../learn/homeScene";
import {
  isMethodId,
  isRegionId,
  REGION_IDS,
  type AudioKind,
  type MethodId,
  type RegionId,
} from "../learn/types";

function readQuery() {
  const params = new URLSearchParams(window.location.search);
  const region = params.get("region");
  const method = params.get("method");
  return {
    region: isRegionId(region) ? region : null,
    method: isMethodId(method) ? method : null,
  };
}

export function HomePage() {
  const initial = useMemo(() => readQuery(), []);
  const [region, setRegion] = useState<RegionId | null>(initial.region);
  const [method, setMethod] = useState<MethodId | null>(initial.method);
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
  const mapspaceRef = useRef<HTMLDivElement>(null);
  const regionsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HomeSceneApi | null>(null);

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 1000);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.classList.add("learn-body", "learn-home");
    document.body.classList.toggle("has-region", Boolean(region));
    document.body.classList.toggle("has-method", Boolean(method));
    return () => {
      document.body.classList.remove("learn-body", "learn-home", "has-region", "has-method");
    };
  }, [region, method]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const labels = labelsRef.current;
    const mapspace = mapspaceRef.current;
    if (!webgl || !canvas || !stage || !labels || !mapspace) return;
    let cancelled = false;
    void import("../learn/homeScene").then(async ({ mountHomeScene }) => {
      if (cancelled) return;
      const api = await mountHomeScene({
        canvas,
        stage,
        labels,
        mapspace,
        onPickRegion: (next) => {
          setRegion(next);
          setMethod((current) =>
            next && current && !REGIONS[next].methods.includes(current) ? null : current,
          );
        },
      });
      if (cancelled) {
        api.dispose();
        return;
      }
      sceneRef.current = api;
      api.setSelection(region, method);
      api.flyTo(region, true);
      api.resize(false);
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
    // Mount once WebGL is confirmed. Selection updates go through the scene API.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webgl]);

  useEffect(() => {
    sceneRef.current?.setSelection(region, method);
    sceneRef.current?.flyTo(region);
    sceneRef.current?.resize(true);
  }, [region, method, mobile]);

  useEffect(() => {
    const onResize = () => sceneRef.current?.resize(true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const selected = regionsRef.current?.querySelector<HTMLButtonElement>(
      "button[aria-selected=true]",
    );
    if (selected && mobile && regionsRef.current) {
      regionsRef.current.scrollLeft = Math.max(
        0,
        selected.offsetLeft - regionsRef.current.clientWidth / 2 + selected.offsetWidth / 2,
      );
    }
  }, [region, mobile]);

  const pickRegion = (next: RegionId | null) => {
    setRegion(next);
    if (next && method && !REGIONS[next].methods.includes(method)) setMethod(null);
  };

  const order = region ? REGIONS[region].methods : METHOD_ORDER;
  const regionInfo = region ? REGIONS[region] : null;
  const trackKey = homeTrackKey(kind, region);
  const fallbackTitle = homeTrackTitle(kind, regionInfo?.name ?? null);

  return (
    <div className={`learn-page learn-home-page${region ? " has-region" : ""}${method ? " has-method" : ""}`}>
      <LearnNav path="/" />
      <div className="learn-stage" ref={stageRef}>
        {webgl ? (
          <canvas
            ref={canvasRef}
            aria-label="3D map of Alberta and western Saskatchewan showing oil sands and heavy-oil regions"
          />
        ) : (
          <div className="learn-fallback">
            <img src="/learn/terrain.jpg" alt="Map of Alberta and western Saskatchewan" />
            <p>This device cannot show the 3D map. Region names and recovery methods are listed below.</p>
          </div>
        )}
        <div className="labels" ref={labelsRef} />
      </div>

      <main className="learn-layout">
        <section className="intro" id="intro">
          <p className="eyebrow">Oil sands and heavy oil</p>
          <h1>Oil held in sand.</h1>
          <p className="lede">
            Oil sands are a mix of sand, clay, water and bitumen, an oil so thick it barely
            flows on its own. Heavy oil is a little more fluid and can move toward a well
            without heat.
          </p>
          {!mobile && <GrainDiagram />}
        </section>

        <div className="mapspace" id="mapspace" ref={mapspaceRef}>
          <div className="regions" id="regions" role="tablist" aria-label="Regions" ref={regionsRef}>
            <button
              type="button"
              role="tab"
              data-r=""
              style={{ ["--c" as string]: "#f1eee8" }}
              aria-selected={region === null}
              onClick={() => pickRegion(null)}
            >
              All regions
            </button>
            {REGION_IDS.map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                data-r={id}
                style={{ ["--c" as string]: REGIONS[id].color }}
                aria-selected={region === id}
                onClick={() => pickRegion(region === id ? null : id)}
              >
                <i />
                {REGIONS[id].name}
              </button>
            ))}
          </div>
        </div>

        <section className="learn-panel glass" id="panel">
          <div className={`regioninfo${region ? "" : " empty"}`} id="regioninfo">
            {regionInfo ? (
              <>
                <p className="eyebrow" style={{ color: regionInfo.color, marginBottom: 6 }}>
                  Region
                </p>
                <h2>{regionInfo.name}</h2>
                <p>{regionInfo.text}</p>
              </>
            ) : (
              <>
                <h2>Choose a region</h2>
                <p>
                  Select a coloured area on the map to see what lies beneath it and how its
                  oil is brought up.
                </p>
              </>
            )}
          </div>
          {mobile && region && <GrainDiagram className="grain mg" />}
          <div className="methods-head">
            <h2 id="mhead">{region ? "How oil is recovered here" : "Six ways to recover it"}</h2>
          </div>
          <ol className="methods" id="methods">
            {METHOD_ORDER.map((id) => {
              const info = METHODS[id];
              const hidden = Boolean(region && !REGIONS[region].methods.includes(id));
              const open = method === id;
              const comingSoon = !info.lesson;
              return (
                <li
                  key={id}
                  data-m={id}
                  className={`${hidden ? "off" : ""}${open ? " open" : ""}`}
                  style={{ order: order.indexOf(id) === -1 ? 99 : order.indexOf(id) }}
                >
                  <button
                    type="button"
                    className="mrow"
                    aria-expanded={open}
                    onClick={() => setMethod(open ? null : id)}
                  >
                    <MethodIcon id={id} />
                    <span>
                      <span className="n">{info.name}</span>
                      <span className="s">{info.short}</span>
                    </span>
                    {comingSoon ? (
                      <span className="soon">Coming soon</span>
                    ) : (
                      <span className="ar">›</span>
                    )}
                  </button>
                  <div className="mbody">
                    <p>
                      {info.full ? (
                        <em style={{ fontStyle: "normal", color: "#f1eee8" }}>{info.full}. </em>
                      ) : null}
                      {info.text}
                    </p>
                    <div className="where">
                      Used in {info.regions.map((rid) => REGIONS[rid].name).join(", ")}
                    </div>
                    {info.lesson ? (
                      <Link to={info.lesson}>Open the CHOPS lesson →</Link>
                    ) : (
                      <p className="soon-note">Coming soon</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {mobile && !region && <GrainDiagram className="grain mg" />}
          <p className="sources">
            Sources:{" "}
            <a href="https://ags.aer.ca/research-initiatives/oil-sands">Alberta Geological Survey</a>
            ,{" "}
            <a href="https://www.aer.ca/understanding-resource-development/resource-development-topics/oil-sands/in-situ-recovery">
              AER in situ recovery
            </a>
            , <a href="https://www.alberta.ca/oil-sands-facts-and-statistics">Government of Alberta</a>
            , <a href="https://static.ags.aer.ca/files/document/INF/INF_163.pdf">AER/AGS INF 163</a>,{" "}
            <a href="https://open.alberta.ca/publications/2815953">Dusseault 2002</a>,{" "}
            <a href="https://doi.org/10.1016/j.egyr.2026.109748">Sadeq et al. 2026</a>. Oil sands
            areas are official AGS boundaries; Clearwater and Lloydminster outlines are
            approximate. Map data: Natural Earth.
          </p>
        </section>
      </main>

      <AudioPlayer
        trackKey={trackKey}
        fallbackTitle={fallbackTitle}
        ambientKey="ambient-home"
        kind={kind}
        onKindChange={setKind}
      />
    </div>
  );
}
