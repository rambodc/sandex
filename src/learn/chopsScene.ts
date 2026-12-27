import * as THREE from "three";
import { STEPS } from "./chopsdata";
import { buildWorld, G, R_HOLE, WX, WZ } from "./chops3d";
import { disposeObject, envMap, isMobile, makeRenderer } from "./common";
import type { ChopsStepId } from "./types";

export type ChopsSceneApi = {
  setStep: (index: number, instant?: boolean) => void;
  resize: () => void;
  dispose: () => void;
};

export type ChopsSceneOptions = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  labels: HTMLElement;
};

export function mountChopsScene(options: ChopsSceneOptions): ChopsSceneApi {
  const { canvas, stage, labels: L } = options;
  let idx = 0;
  let disposed = false;
  let raf = 0;
  let t0 = performance.now();

  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = envMap(renderer);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xa8bce0, 0x1a1008, 1.0));
  const key = new THREE.DirectionalLight(0xffe0c0, 2.0);
  key.position.set(-12, 14, 22);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fa8e8, 1.6);
  rim.position.set(14, 6, -10);
  scene.add(rim);
  const warm = new THREE.PointLight(0xff9a48, 18, 14, 1.6);
  warm.position.set(WX, (G.payT + G.payB) / 2, G.Dp + 3);
  scene.add(warm);
  const W3 = buildWorld(scene);

  const mid = (G.payT + G.payB) / 2;
  const F = G.Dp;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const CAMS: Record<ChopsStepId, { t: THREE.Vector3; p: THREE.Vector3 }> = {
    well: { t: V(0, -8.8, 1), p: V(22, 3, 50) },
    perf: { t: V(WX, mid, F), p: V(WX + 2.2, mid + 0.6, F + 8.8) },
    worm: { t: V(WX + 1.4, mid - 0.6, G.Dp), p: V(WX + 6.4, mid + 2.6, G.Dp + 23) },
    foam: { t: V(WX + 3.6, mid, G.Dp + 2.4), p: V(WX + 4.4, mid + 0.6, G.Dp + 11.8) },
    pump: { t: V(WX, G.payB + 0.7, F), p: V(WX + 1.6, G.payB + 1.1, F + 10.5) },
  };
  const CALLS: Record<ChopsStepId, [THREE.Vector3, string, number][]> = {
    well: [
      [V(WX, 1.1, WZ - 0.7), "Wellhead", 0],
      [V(WX - R_HOLE - 0.2, -2, F), "Surface casing", 1],
      [V(WX + R_HOLE, -6, F), "Cemented 7-inch casing", 0],
      [V(5, mid, G.Dp), "Oil sand", 0],
      [V(WX + R_HOLE, -17, F), "Sump", 0],
    ],
    perf: [
      [V(WX + R_HOLE, mid + 0.8, F), "Large perforations", 0],
      [V(WX - R_HOLE, mid - 1, F), "Cement", 1],
      [V(WX - 2.4, mid + 0.6, G.Dp), "Oil sand", 1],
    ],
    worm: [
      [V(WX + 1.6, mid - 0.2, G.Dp), "Wormholes", 0],
      [V(WX - 1.2, mid - 1.3, G.Dp), "Loosened sand", 1],
      [V(WX + 1.4, G.capT - 0.7, G.Dp), "Shale cap", 0],
      [V(WX, G.payB - 2.2, F), "Settled sand", 0],
    ],
    foam: [
      [V(WX + 3.0, mid + 1.62, G.Dp + 2.4), "Magnified view", 0],
      [V(WX + 4.6, mid + 0.5, G.Dp + 3.2), "Gas bubbles", 0],
      [V(WX + 4.3, mid - 0.9, G.Dp + 3.2), "Sand grains", 0],
    ],
    pump: [
      [V(WX + 0.12, G.payB + 2.8, F), "Slurry rises in the tubing", 0],
      [V(WX - 0.34, G.payB + 2.2, F), "Gas rises in the annulus", 1],
      [V(WX + 0.1, G.payB + 0.3, F), "Rotor inside the stator", 0],
      [V(WX - 0.1, G.payB - 1.12, F), "Intake", 1],
    ],
  };

  let calls: { d: HTMLElement; p: THREE.Vector3; l: boolean }[] = [];
  const cur = { t: CAMS.well.t.clone(), p: CAMS.well.p.clone() };

  function applyStep(instant?: boolean) {
    const s = STEPS[idx];
    W3.drive.visible = W3.tank.visible = W3.pipe.visible = idx >= 2;
    W3.perf.visible = idx >= 1;
    W3.worms.visible = idx >= 2 && idx !== 3;
    W3.flow.visible = idx >= 2 && idx !== 3;
    W3.foam.visible = idx === 3;
    W3.comp.visible = idx >= 4;
    W3.slurry.visible = idx >= 4;
    W3.gas.visible = idx >= 4;
    W3.sump.visible = idx >= 2;
    L.replaceChildren();
    calls = CALLS[s.k].map(([p, txt, l]) => {
      const d = document.createElement("div");
      d.className = "call" + (l ? " l" : "");
      d.innerHTML = `<span>${txt}</span>`;
      L.appendChild(d);
      return { d, p, l: Boolean(l) };
    });
    if (instant) {
      cur.t.copy(CAMS[s.k].t);
      cur.p.copy(CAMS[s.k].p);
    }
    t0 = performance.now();
  }

  let W = 1;
  let H = 1;
  function resize() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    if (!isMobile()) camera.setViewOffset(W, H, -215, -12, W, H);
    else camera.setViewOffset(W, H, -10, -22, W, H);
    camera.updateProjectionMatrix();
  }

  let orbit = 0;
  let drag: { x: number; o: number } | null = null;
  const onPointerDown = (e: PointerEvent) => {
    drag = { x: e.clientX, o: orbit };
  };
  const onPointerMove = (e: PointerEvent) => {
    if (drag) orbit = Math.max(-0.6, Math.min(0.6, drag.o - (e.clientX - drag.x) * 0.005));
  };
  const onPointerUp = () => {
    drag = null;
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  canvas.style.touchAction = "pan-y";

  const tmp = new THREE.Vector3();
  const m4 = W3.m4;
  function frame(now: number) {
    if (disposed) return;
    if (document.hidden) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const t = now / 1000;
    const k = STEPS[idx].k;
    const c = CAMS[k];
    cur.t.lerp(c.t, 0.06);
    cur.p.lerp(c.p, 0.06);
    const off = cur.p.clone().sub(cur.t);
    if (isMobile()) {
      off.multiplyScalar(
        k === "well" ? 1.18 : k === "worm" ? 0.95 : k === "foam" ? 1.15 : k === "pump" ? 1.05 : 1.15,
      );
    }
    off.applyAxisAngle(V(0, 1, 0), orbit + Math.sin(t * 0.25) * 0.03);
    const tg = cur.t.clone();
    if (isMobile() && k === "foam") tg.x += 0.45;
    if (isMobile() && k === "worm") tg.x -= 0.5;
    if (isMobile() && k === "well") {
      tg.y -= 0.3;
      tg.x -= 0.6;
    }
    camera.position.copy(tg).add(off);
    camera.lookAt(tg);
    const el = (now - t0) / 1000;
    const grow = k === "well" ? Math.min(1, 0.15 + el / 2.2) : 1;
    W3.well.scale.y = grow;
    const wg = k === "worm" ? Math.min(1, 0.3 + el / 2.5) : 1;
    for (const w of W3.wormMeshes) {
      const f = Math.max(0, Math.min(1, wg * 1.6 - w.depth * 0.3));
      w.mesh.geometry.setDrawRange(0, Math.floor((w.count * f) / 3) * 3);
    }
    if (W3.flow.visible) {
      W3.fseed.forEach((s, i) => {
        const u = 1 - ((s.o + t * s.s) % 1);
        W3.paths[s.p].curve.getPoint(u, tmp);
        m4.makeTranslation(tmp.x, tmp.y, G.Dp + 0.05);
        W3.flow.setMatrixAt(i, m4);
      });
      W3.flow.instanceMatrix.needsUpdate = true;
    }
    if (W3.slurry.visible) {
      W3.rotor.rotation.y = t * 3;
      W3.sseed.forEach((s, i) => {
        const u = (s.o + t * 0.08) % 1;
        m4.makeTranslation(Math.sin(s.a) * s.r, W3.pumpT * (1 - u), Math.cos(s.a) * s.r);
        W3.slurry.setMatrixAt(i, m4);
      });
      W3.slurry.instanceMatrix.needsUpdate = true;
      W3.gseed.forEach((s, i) => {
        const u = (s.o + t * 0.06) % 1;
        m4.makeTranslation(Math.sin(s.a) * s.r, mid * (1 - u), Math.cos(s.a) * s.r);
        W3.gas.setMatrixAt(i, m4);
      });
      W3.gas.instanceMatrix.needsUpdate = true;
    }
    if (W3.foam.visible) {
      W3.ringM.quaternion.copy(camera.quaternion);
      for (const b of W3.bubs) {
        const ph = (t * 0.5 + (b.userData.ph as number)) % 3;
        b.scale.setScalar(0.6 + ph * 0.35);
        b.position.x = (b.userData.o as THREE.Vector3).x - ph * 0.06;
      }
    }
    renderer.render(scene, camera);
    const minX = isMobile() ? 6 : 470;
    const maxX = W - 6;
    for (const cl of calls) {
      tmp.copy(cl.p).project(camera);
      const x = ((tmp.x + 1) / 2) * W;
      const y = ((1 - tmp.y) / 2) * H;
      cl.d.style.display =
        x < minX || x > maxX || y < (isMobile() ? 58 : 70) || y > H - 30 ? "none" : "";
      const w = cl.d.offsetWidth;
      let left = cl.l;
      if (!left && x + w > maxX) left = true;
      else if (left && x - w < minX) left = false;
      cl.d.classList.toggle("l", left);
      cl.d.style.left = `${x}px`;
      cl.d.style.top = `${y}px`;
    }
    raf = requestAnimationFrame(frame);
  }

  applyStep(true);
  resize();
  raf = requestAnimationFrame(frame);

  return {
    setStep(index, instant) {
      idx = Math.max(0, Math.min(STEPS.length - 1, index));
      applyStep(instant);
    },
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      L.replaceChildren();
      disposeObject(scene);
      scene.environment?.dispose();
      renderer.dispose();
    },
  };
}
