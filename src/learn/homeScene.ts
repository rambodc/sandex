import * as THREE from "three";
import { METHODS, REGIONS } from "./content";
import {
  disposeObject,
  envMap,
  glowTex,
  isMobile,
  loadImg,
  makeRenderer,
} from "./common";
import { MAP as M } from "./map";
import type { MapPoly, MethodId, RegionId } from "./types";

const K = Math.cos((54.5 * Math.PI) / 180);
const P = (lon: number, lat: number): [number, number] => [
  (lon + 113) * K,
  lat - 54.5,
];
const V = (x: number, y: number, h = 0) => new THREE.Vector3(x, h, -y);

export type HomeSceneApi = {
  setSelection: (region: RegionId | null, method: MethodId | null) => void;
  flyTo: (region: RegionId | null, instant?: boolean) => void;
  resize: (keep?: boolean) => void;
  dispose: () => void;
};

export type HomeSceneOptions = {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  labels: HTMLElement;
  mapspace: HTMLElement;
  onPickRegion: (region: RegionId | null) => void;
};

export async function mountHomeScene(
  options: HomeSceneOptions,
): Promise<HomeSceneApi> {
  const { canvas, stage, labels: L, mapspace, onPickRegion } = options;
  let region: RegionId | null = null;
  let method: MethodId | null = null;
  let disposed = false;
  let raf = 0;

  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.environment = envMap(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const world = new THREE.Group();
  scene.add(world);

  const [hImg, mImg, tImg] = await Promise.all([
    loadImg("/learn/height.png"),
    loadImg("/learn/mask.png"),
    loadImg("/learn/terrain.jpg"),
  ]);
  if (disposed) {
    renderer.dispose();
    throw new Error("Home scene disposed before load finished");
  }

  const E = M.extent;
  function px(img: HTMLImageElement) {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const x = c.getContext("2d")!;
    x.drawImage(img, 0, 0);
    return x.getImageData(0, 0, c.width, c.height).data;
  }
  const hd = px(hImg);
  const md = px(mImg);
  const HS = 0.00022;
  function hAt(i: number, j: number) {
    const o = (j * E.gw + i) * 4;
    return (((hd[o] << 8) | hd[o + 1]) / 16) * HS;
  }
  function heightAt(x: number, y: number) {
    const u = ((x - E.x0) / (E.x1 - E.x0)) * (E.gw - 1);
    const v = ((E.y1 - y) / (E.y1 - E.y0)) * (E.gh - 1);
    const i = Math.max(0, Math.min(E.gw - 1, Math.round(u)));
    const j = Math.max(0, Math.min(E.gh - 1, Math.round(v)));
    return hAt(i, j);
  }

  {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j < E.gh; j++) {
      for (let i = 0; i < E.gw; i++) {
        const u = i / (E.gw - 1);
        const v = j / (E.gh - 1);
        pos.push(E.x0 + (E.x1 - E.x0) * u, hAt(i, j), -(E.y1 - (E.y1 - E.y0) * v));
        uv.push(u, 1 - v);
      }
    }
    const on = (i: number, j: number) => md[(j * E.gw + i) * 4] > 127;
    for (let j = 0; j < E.gh - 1; j++) {
      for (let i = 0; i < E.gw - 1; i++) {
        if (on(i, j) && on(i + 1, j) && on(i, j + 1) && on(i + 1, j + 1)) {
          const a = j * E.gw + i;
          const b = a + 1;
          const c = a + E.gw;
          const d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    const tex = new THREE.Texture(tImg);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    tex.anisotropy = isMobile() ? 2 : 4;
    const mesh = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xd8dce6,
        roughness: 0.8,
        metalness: 0.15,
        envMapIntensity: 0.5,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.55,
      }),
    );
    world.add(mesh);
  }

  const BASE = -0.7;
  function shapeOf(p: MapPoly) {
    const s = new THREE.Shape(p.o.map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of p.h) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    return s;
  }

  for (const prov of [M.ab, M.sk]) {
    for (const p of prov) {
      const pts = p.o;
      const pos: number[] = [];
      const idx: number[] = [];
      pts.forEach(([x, y], i) => {
        pos.push(x, heightAt(x, y) + 0.004, -y, x, BASE, -y);
        if (i) {
          const a = (i - 1) * 2;
          idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
        }
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      world.add(
        new THREE.Mesh(
          g,
          new THREE.MeshStandardMaterial({
            color: 0x2a2f38,
            roughness: 0.45,
            metalness: 0.4,
            side: THREE.DoubleSide,
            envMapIntensity: 1,
          }),
        ),
      );
      world.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(
            pts.map(([x, y]) => V(x, y, heightAt(x, y) + 0.01)),
          ),
          new THREE.LineBasicMaterial({
            color: 0x9fb0c8,
            transparent: true,
            opacity: 0.35,
          }),
        ),
      );
      world.add(
        new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(pts.map(([x, y]) => V(x, y, BASE))),
          new THREE.LineBasicMaterial({
            color: 0x6f86a8,
            transparent: true,
            opacity: 0.18,
          }),
        ),
      );
    }
  }

  for (const h of [-0.15, -0.32, -0.5]) {
    for (const prov of [M.ab, M.sk]) {
      for (const p of prov) {
        world.add(
          new THREE.LineLoop(
            new THREE.BufferGeometry().setFromPoints(p.o.map(([x, y]) => V(x, y, h))),
            new THREE.LineBasicMaterial({
              color: 0xc08a55,
              transparent: true,
              opacity: 0.16,
            }),
          ),
        );
      }
    }
  }

  const glow = glowTex();
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshBasicMaterial({
      map: glow,
      color: 0x3a4a66,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = BASE - 0.05;
  world.add(floor);

  scene.add(new THREE.HemisphereLight(0x9fb4d8, 0x120c08, 0.7));
  const key = new THREE.DirectionalLight(0xffe2c4, 1.6);
  key.position.set(-6, 10, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fa6e0, 1.0);
  rim.position.set(8, 4, -8);
  scene.add(rim);

  function densify(pts: [number, number][], step = 0.05) {
    const out: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = pts[i];
      const [c, d] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(c - a, d - b) / step));
      for (let k = 0; k < n; k++) out.push([a + ((c - a) * k) / n, b + ((d - b) * k) / n]);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  const RH = 0.32;
  const regObjs: Record<
    RegionId,
    {
      grp: THREE.Group;
      fillM: THREE.MeshBasicMaterial;
      wallM: THREE.MeshBasicMaterial;
      lineM: THREE.LineBasicMaterial;
    }
  > = {} as never;
  const pickables: THREE.Mesh[] = [];
  for (const [k, r] of Object.entries(REGIONS) as [RegionId, (typeof REGIONS)[RegionId]][]) {
    const col = new THREE.Color(r.color);
    const grp = new THREE.Group();
    world.add(grp);
    const lift = k === "clearwater" ? 0.1 : 0;
    const fillM = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wallM = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });
    const lineM = new THREE.LineBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0.95,
    });
    for (const p of M.regions[k]) {
      const sg = new THREE.ShapeGeometry(shapeOf(p));
      const f = new THREE.Mesh(sg, fillM);
      f.rotation.x = -Math.PI / 2;
      f.position.y = RH + lift;
      f.userData.r = k;
      grp.add(f);
      pickables.push(f);
      const pts = densify(p.o);
      const pos: number[] = [];
      const idx: number[] = [];
      const cols: number[] = [];
      pts.forEach(([x, y], i) => {
        const h0 = heightAt(x, y);
        pos.push(x, h0, -y, x, RH + lift, -y);
        cols.push(0, 0, 0, 1, 1, 1);
        if (i) {
          const a = (i - 1) * 2;
          idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
        }
      });
      const wg = new THREE.BufferGeometry();
      wg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      wg.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      wg.setIndex(idx);
      grp.add(new THREE.Mesh(wg, wallM));
      grp.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(
            pts.map(([x, y]) => V(x, y, RH + lift)),
          ),
          lineM,
        ),
      );
    }
    regObjs[k] = { grp, fillM, wallM, lineM };
  }

  const smaM = new THREE.LineBasicMaterial({
    color: 0xfff1dc,
    transparent: true,
    opacity: 0.7,
  });
  const smaFill = new THREE.MeshBasicMaterial({
    color: 0xffd9a8,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  for (const p of M.sma) {
    const f = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(p)), smaFill);
    f.rotation.x = -Math.PI / 2;
    f.position.y = RH + 0.01;
    world.add(f);
    world.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(p.o.map(([x, y]) => V(x, y, RH + 0.012))),
        smaM,
      ),
    );
  }

  function dots(list: [number, number][], color: number, size: number, h = RH + 0.03) {
    const g = new THREE.BufferGeometry().setFromPoints(list.map(([x, y]) => V(x, y, h)));
    const m = new THREE.PointsMaterial({
      map: glow,
      color,
      size,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const p = new THREE.Points(g, m);
    world.add(p);
    return p;
  }
  const cwDots = dots(M.cw, 0x9ff0c4, 0.1, RH + 0.12);
  const schDots = {
    sagd: dots(M.sch.sagd, 0xffc58a, 0.12),
    css: dots(M.sch.css, 0xff9a80, 0.14),
    eor: dots(M.sch.eor, 0xb8d0ff, 0.12),
  };

  for (const [, [x, y]] of Object.entries(M.cities)) {
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xdfe6f0 }),
    );
    s.position.copy(V(x, y, Math.max(heightAt(x, y), 0) + 0.02));
    world.add(s);
  }

  type Label = {
    d: HTMLElement;
    p: THREE.Vector3;
    r?: RegionId;
  };
  const labels: Label[] = [];
  function addLabel(
    cls: string,
    text: string,
    x: number,
    y: number,
    h: number,
    r?: RegionId,
  ) {
    const d = document.createElement(r ? "button" : "div");
    d.className = cls;
    d.textContent = text;
    if (r) {
      d.style.setProperty("--c", REGIONS[r].color);
      (d as HTMLButtonElement).type = "button";
      d.onclick = () => onPickRegion(region === r ? null : r);
    }
    L.appendChild(d);
    const o: Label = { d, p: V(x, y, h), r };
    labels.push(o);
    return o;
  }
  for (const [k, r] of Object.entries(REGIONS) as [RegionId, (typeof REGIONS)[RegionId]][]) {
    const [x, y] = P(...r.anchor);
    addLabel("mlabel", r.name, x, y, RH + 0.12, k);
  }
  for (const [n, [x, y]] of Object.entries(M.cities)) {
    if (n !== "Lloydminster") addLabel("city", n, x, y, heightAt(x, y));
  }
  addLabel("prov", "ALBERTA", ...P(-113.2, 52.4), 0.2);
  addLabel("prov", "SASKATCHEWAN", ...P(-107.6, 58.2), 0.2);

  function updateScene() {
    for (const [k, o] of Object.entries(regObjs) as [RegionId, (typeof regObjs)[RegionId]][]) {
      let s = 1;
      if (region) s = k === region ? 1.6 : 0.25;
      else if (method) s = METHODS[method].regions.includes(k) ? 1.6 : 0.2;
      o.fillM.opacity = (k === "clearwater" ? 0.1 : 0.16) * s;
      o.wallM.opacity = Math.min(0.8, 0.3 * s);
      o.lineM.opacity = Math.min(1, 0.8 * s + 0.1);
      o.grp.position.y = s > 1 ? 0.08 : 0;
    }
    const showM = (m: MethodId) => !method || method === m;
    schDots.sagd.material.opacity = showM("sagd") ? (method ? 1 : 0.45) : 0.05;
    schDots.css.material.opacity = showM("css") ? (method ? 1 : 0.45) : 0.05;
    schDots.eor.material.opacity = showM("solvent") ? (method ? 1 : 0.35) : 0.05;
    cwDots.material.opacity =
      (region && region !== "clearwater") ||
      (method && !METHODS[method].regions.includes("clearwater"))
        ? 0.1
        : 0.55;
    smaM.opacity = method === "mining" ? 1 : 0.5;
    smaFill.opacity = method === "mining" ? 0.5 : 0.12;
    for (const l of labels) {
      if (!l.r) continue;
      const dim =
        (region && region !== l.r) ||
        (!region && method && !METHODS[method].regions.includes(l.r));
      l.d.classList.toggle("dim", Boolean(dim));
      l.d.classList.toggle("sel", region === l.r);
    }
  }

  const home = { t: new THREE.Vector3(0.3, 0, -0.5), d: 17 };
  const cur = { t: home.t.clone(), d: home.d, az: -0.16, el: 0.9 };
  const goal = { t: home.t.clone(), d: home.d };
  function baseD() {
    return isMobile() ? 23.5 : 23;
  }
  function flyTo(r: RegionId | null, instant?: boolean) {
    if (r) {
      const [x, y] = P(...REGIONS[r].anchor);
      const m = isMobile();
      goal.t.copy(V(x * (m ? 0.85 : 0.3), y * (m ? 0.85 : 0.45)));
      goal.d = baseD() * (m ? 0.78 : 0.92);
    } else {
      goal.t.copy(home.t);
      goal.d = baseD();
    }
    if (instant) {
      cur.t.copy(goal.t);
      cur.d = goal.d;
    }
  }

  let W = 1;
  let H = 1;
  function resize(keep?: boolean) {
    const mob = isMobile();
    if (mob) {
      stage.style.position = "absolute";
      stage.style.height = `${mapspace.offsetTop + mapspace.offsetHeight + 40}px`;
      stage.style.bottom = "auto";
    } else {
      stage.style.position = "";
      stage.style.height = "";
      stage.style.bottom = "";
    }
    W = stage.clientWidth;
    H = stage.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const sr = stage.getBoundingClientRect();
    const mr = mapspace.getBoundingClientRect();
    const cx = mr.left + mr.width / 2 - sr.left;
    const cy = mr.top + mr.height / 2 - sr.top - (mob ? (region ? 20 : 4) : 10);
    camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
    camera.updateProjectionMatrix();
    flyTo(region, keep !== true);
  }

  let drag: { x: number; y: number; az: number; el: number } | null = null;
  let moved = 0;
  const onPointerDown = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, az: cur.az, el: cur.el };
    moved = 0;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    if (e.pointerType === "mouse" || Math.abs(dx) > Math.abs(dy)) {
      cur.az = Math.max(-0.8, Math.min(0.6, drag.az - dx * 0.005));
      cur.el = Math.max(0.6, Math.min(1.35, drag.el + dy * 0.004));
    }
  };
  const onPointerUp = (e: PointerEvent) => {
    if (!drag) return;
    drag = null;
    if (moved < 6 && e.target === canvas) {
      const r = canvas.getBoundingClientRect();
      const rc = new THREE.Raycaster();
      rc.setFromCamera(
        new THREE.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -((e.clientY - r.top) / r.height) * 2 + 1,
        ),
        camera,
      );
      const hit = rc.intersectObjects(pickables)[0];
      onPickRegion(hit ? (hit.object.userData.r as RegionId) : null);
    }
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  canvas.style.touchAction = "pan-y";

  const tmp = new THREE.Vector3();
  function frame() {
    if (disposed) return;
    if (document.hidden) {
      raf = requestAnimationFrame(frame);
      return;
    }
    cur.t.lerp(goal.t, 0.08);
    cur.d += (goal.d - cur.d) * 0.08;
    camera.position.set(
      cur.t.x + Math.sin(cur.az) * Math.cos(cur.el) * cur.d,
      cur.t.y + Math.sin(cur.el) * cur.d,
      cur.t.z + Math.cos(cur.az) * Math.cos(cur.el) * cur.d,
    );
    camera.lookAt(cur.t);
    renderer.render(scene, camera);
    const selected = labels.find((o) => o.r === region);
    for (const l of labels) {
      tmp.copy(l.p).project(camera);
      let x = ((tmp.x + 1) / 2) * W;
      const y = ((1 - tmp.y) / 2) * H;
      if (l.r) {
        const w = l.d.offsetWidth / 2 + 6;
        x = Math.max(w, Math.min(W - w, x));
      }
      l.d.style.left = `${x}px`;
      l.d.style.top = `${y}px`;
      const top = isMobile() ? mapspace.offsetTop + 8 : 70;
      const hideOther =
        isMobile() &&
        region &&
        ((l.r && l.r !== region) ||
          (l.d.classList.contains("city") &&
            selected &&
            Math.hypot(l.p.x - selected.p.x, l.p.z - selected.p.z) < 1.6));
      l.d.style.display =
        hideOther ||
        y < top ||
        (isMobile() && y > H - 110) ||
        (!isMobile() && (x < 380 || x > W - 400))
          ? "none"
          : "";
    }
    raf = requestAnimationFrame(frame);
  }

  updateScene();
  resize(false);
  raf = requestAnimationFrame(frame);

  return {
    setSelection(nextRegion, nextMethod) {
      region = nextRegion;
      method = nextMethod;
      updateScene();
    },
    flyTo,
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
