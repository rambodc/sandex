import * as THREE from "three";
import { bumpTex, envMap, fit, glowTex, makeRenderer, noiseTex } from "./helpers";

export function mountHomeScene(
  canvas: HTMLCanvasElement,
  canvasBg?: HTMLCanvasElement | null,
) {
  const renderer = makeRenderer(canvas, 2);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  scene.environment = envMap(renderer);

  const bump = bumpTex();
  const R = 1.55;
  const TH0 = Math.PI;
  const THL = Math.PI;

  const halfCyl = (
    y0: number,
    y1: number,
    mat: THREE.Material,
    open = false,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, y1 - y0, 128, 1, open, TH0, THL),
      mat,
    );
    mesh.position.y = (y0 + y1) / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const cutFace = (y0: number, y1: number, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, y1 - y0), mat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(0, (y0 + y1) / 2, 0);
    mesh.receiveShadow = true;
    return mesh;
  };

  const core = new THREE.Group();
  scene.add(core);
  const Y = { bot: -3.3, under1: -1.75, pay1: 0.55, over1: 2.75, top: 3.05 };
  const mats = {
    soil: new THREE.MeshStandardMaterial({
      map: noiseTex("#3b4036", "#000", "#9aa08a", 6, 3),
      bumpMap: bump,
      bumpScale: 0.02,
      roughness: 0.95,
    }),
    over: new THREE.MeshStandardMaterial({
      map: noiseTex("#4a433a", "#000", "#b5a892", 22, 7),
      bumpMap: bump,
      bumpScale: 0.035,
      roughness: 0.92,
    }),
    pay: new THREE.MeshStandardMaterial({
      map: noiseTex("#1e1813", "#000", "#8a6a48", 14, 11),
      bumpMap: bump,
      bumpScale: 0.04,
      roughness: 0.78,
      metalness: 0.05,
    }),
    under: new THREE.MeshStandardMaterial({
      map: noiseTex("#3a3e45", "#000", "#9aa1ab", 18, 13),
      bumpMap: bump,
      bumpScale: 0.03,
      roughness: 0.9,
    }),
  };
  const cutMats = {
    soil: mats.soil.clone(),
    over: mats.over.clone(),
    pay: new THREE.MeshStandardMaterial({
      map: noiseTex("#2a211a", "#000", "#a07c52", 14, 11),
      bumpMap: bump,
      bumpScale: 0.04,
      roughness: 0.72,
    }),
    under: mats.under.clone(),
  };
  const geology = new THREE.Group();
  core.add(geology);
  (
    [
      ["soil", Y.over1, Y.top],
      ["over", Y.pay1, Y.over1],
      ["pay", Y.under1, Y.pay1],
      ["under", Y.bot, Y.under1],
    ] as const
  ).forEach(([key, y0, y1]) => {
    geology.add(halfCyl(y0, y1, mats[key], key !== "soil" && key !== "under"));
    geology.add(cutFace(y0, y1, cutMats[key]));
  });
  geology.rotation.y = -Math.PI / 2;

  const YI = -0.35;
  const YP = -1.15;
  const pipe = (
    y: number,
    r: number,
    mat: THREE.Material,
    x0: number,
    x1: number,
  ) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, x1 - x0, 32), mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, y, r * 0.55);
    return mesh;
  };
  const steel = new THREE.MeshStandardMaterial({
    color: 0x9aa0a8,
    metalness: 0.9,
    roughness: 0.42,
  });
  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x6f747b,
    metalness: 0.85,
    roughness: 0.5,
  });
  core.add(pipe(YI, 0.065, steel, -R, R));
  core.add(pipe(YP, 0.065, steelDark, -R, R));
  core.add(pipe(YI, 0.072, new THREE.MeshBasicMaterial({ color: 0xffa454 }), -1.3, 1.3));
  for (let x = -R + 0.12; x < R - 0.08; x += 0.11) {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.008, 6, 20), steelDark);
    torus.rotation.y = Math.PI / 2;
    torus.position.set(x, YP, 0.036);
    core.add(torus);
  }

  const amberGlow = glowTex([
    [0, "rgba(255,196,120,1)"],
    [0.18, "rgba(255,146,60,.8)"],
    [0.45, "rgba(255,100,26,.36)"],
    [1, "rgba(255,90,20,0)"],
  ]);
  for (let x = -1.35; x <= 1.35; x += 0.22) {
    const sprite = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: amberGlow,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.16,
      }),
    );
    sprite.position.set(x, (YI + YP) / 2 + 0.12, 0.012);
    sprite.scale.set(1.5, 1.9, 1);
    core.add(sprite);
  }
  const chamber = new THREE.Mesh(
    new THREE.CylinderGeometry(1, 1, 2.9, 64, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xff8a3a,
      emissive: 0xff6a1f,
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.22,
      roughness: 0.3,
      depthWrite: false,
    }),
  );
  chamber.rotation.z = Math.PI / 2;
  chamber.scale.set(1.05, 1, 0.42);
  chamber.position.set(0, (YI + YP) / 2 + 0.2, 0);
  core.add(chamber);

  const coreLight = new THREE.PointLight(0xff7a2a, 12, 7, 1.6);
  coreLight.position.set(1.95, (YI + YP) / 2 + 0.1, 1.1);
  scene.add(coreLight);
  const coreLight2 = new THREE.PointLight(0xffb060, 6, 4, 1.8);
  coreLight2.position.set(2.55, YI + 0.2, 0.6);
  scene.add(coreLight2);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(14, 96),
    new THREE.MeshStandardMaterial({
      color: 0x0d1016,
      roughness: 0.35,
      metalness: 0.6,
      transparent: true,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(2.35, Y.bot - 0.32, 0);
  floor.receiveShadow = true;
  const fade = document.createElement("canvas");
  fade.width = fade.height = 512;
  const fadeCtx = fade.getContext("2d")!;
  const fadeGrad = fadeCtx.createRadialGradient(256, 256, 60, 256, 256, 256);
  fadeGrad.addColorStop(0, "#fff");
  fadeGrad.addColorStop(0.55, "#999");
  fadeGrad.addColorStop(1, "#000");
  fadeCtx.fillStyle = fadeGrad;
  fadeCtx.fillRect(0, 0, 512, 512);
  floor.material.alphaMap = new THREE.CanvasTexture(fade);
  scene.add(floor);

  const underglow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex([
        [0, "rgba(255,140,60,.35)"],
        [0.5, "rgba(255,120,40,.08)"],
        [1, "rgba(0,0,0,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  underglow.position.set(2.55, Y.bot, 1.2);
  underglow.scale.set(7, 1.6, 1);
  scene.add(underglow);

  scene.add(new THREE.HemisphereLight(0x9fb6d6, 0x0a0c10, 0.35));
  const key = new THREE.SpotLight(0xfff1e0, 260, 40, Math.PI / 7, 0.5, 1.4);
  key.position.set(-4, 10, 7);
  key.castShadow = true;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x7fa6d9, 420, 40, Math.PI / 5, 0.6, 1.3);
  rim.position.set(7, 5, -6);
  rim.target.position.set(0, 0.5, 0);
  scene.add(rim, rim.target);
  const rim2 = new THREE.DirectionalLight(0x8fb4e8, 1.6);
  rim2.position.set(-6, 3, -4);
  scene.add(rim2);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(3, 2, 8);
  scene.add(fill);

  core.rotation.y = -0.62;
  core.position.set(2.35, 0.25, 0);
  camera.position.set(0.2, 3.4, 17.2);
  camera.lookAt(0.9, 0.05, 0);

  const bgRenderer = canvasBg ? makeRenderer(canvasBg, 1.5) : null;
  const render = () => {
    fit(renderer, camera, canvas);
    renderer.render(scene, camera);
    if (bgRenderer && canvasBg) {
      fit(bgRenderer, camera, canvasBg);
      bgRenderer.render(scene, camera);
    }
  };
  render();
  window.addEventListener("resize", render);
  return () => {
    window.removeEventListener("resize", render);
    renderer.dispose();
    bgRenderer?.dispose();
  };
}
