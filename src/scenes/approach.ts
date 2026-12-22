import * as THREE from "three";
import { bumpTex, envMap, fit, glowTex, makeRenderer } from "./helpers";

function strataTex(
  base: string,
  dark: string,
  light: string,
  seed0: number,
  bandStrength = 0.22,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 2048, 512);
  let seed = seed0;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  let y = 0;
  while (y < 512) {
    const h = 3 + rnd() * 24;
    ctx.fillStyle = rnd() > 0.5 ? light : dark;
    ctx.globalAlpha = rnd() * bandStrength;
    ctx.fillRect(0, y, 2048, h);
    y += h;
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 40000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? light : dark;
    ctx.globalAlpha = rnd() * 0.45;
    ctx.fillRect(rnd() * 2048, rnd() * 512, 1 + rnd() * 2.5, 1 + rnd() * 1.8);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function mountApproachScene(
  canvas: HTMLCanvasElement,
  canvasBg?: HTMLCanvasElement | null,
) {
  const renderer = makeRenderer(canvas, 2);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  scene.environment = envMap(renderer);
  const bump = bumpTex();
  const block = new THREE.Group();
  scene.add(block);
  const L = 8.6;
  const D = 3.2;
  const layers = [
    { y0: 1.55, y1: 2.75, base: "#3a352e", dark: "#000", light: "#a3967f", seed: 3 },
    { y0: 0.35, y1: 1.55, base: "#3f352a", dark: "#000", light: "#b09a7c", seed: 7 },
    { y0: -1.45, y1: 0.35, base: "#241c15", dark: "#000", light: "#9a7550", seed: 11 },
    { y0: -2.15, y1: -1.45, base: "#2f2a25", dark: "#000", light: "#8d8072", seed: 13 },
    { y0: -3.05, y1: -2.15, base: "#262a2f", dark: "#000", light: "#7d848d", seed: 17 },
  ];
  for (const layer of layers) {
    const side = new THREE.MeshStandardMaterial({
      map: strataTex(layer.base, layer.dark, layer.light, layer.seed),
      bumpMap: bump,
      bumpScale: 0.035,
      roughness: 0.9,
    });
    const top = new THREE.MeshStandardMaterial({
      map: strataTex(layer.base, layer.dark, layer.light, layer.seed + 1, 0.12),
      bumpMap: bump,
      bumpScale: 0.03,
      roughness: 0.95,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(L, layer.y1 - layer.y0, D), [
      side,
      side,
      top,
      top,
      side.clone(),
      side,
    ]);
    mesh.position.set(0, (layer.y0 + layer.y1) / 2, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    block.add(mesh);
  }
  const ZF = D / 2;
  const YI = -0.25;
  const YP = -1.05;
  const well = (y: number, mat: THREE.Material, r: number) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 7.4, 48), mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(0, y, ZF + r * 0.35);
    block.add(mesh);
  };
  well(
    YI,
    new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.4 }),
    0.085,
  );
  well(
    YP,
    new THREE.MeshStandardMaterial({ color: 0x8f8174, metalness: 0.85, roughness: 0.46 }),
    0.085,
  );
  const heater = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.092, 3.4, 48),
    new THREE.MeshBasicMaterial({ color: 0xffa454 }),
  );
  heater.rotation.z = Math.PI / 2;
  heater.position.set(0.3, YI, ZF + 0.034);
  block.add(heater);
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 2.9),
    new THREE.MeshBasicMaterial({
      map: glowTex([
        [0, "rgba(255,176,92,.95)"],
        [0.22, "rgba(240,122,44,.62)"],
        [0.55, "rgba(196,78,20,.22)"],
        [1, "rgba(160,60,10,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.85,
    }),
  );
  glow.position.set(0.3, (YI + YP) / 2 + 0.1, ZF + 0.008);
  block.add(glow);
  const warm = new THREE.PointLight(0xff7a2a, 18, 9, 1.6);
  warm.position.set(0.3, (YI + YP) / 2, ZF + 1.4);
  block.add(warm);

  scene.add(new THREE.HemisphereLight(0x9fb6d6, 0x0a0c10, 0.32));
  const key = new THREE.SpotLight(0xfff1e0, 520, 50, Math.PI / 5, 0.6, 1.3);
  key.position.set(-5, 9, 9);
  key.castShadow = true;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x7fa6d9, 500, 50, Math.PI / 5, 0.6, 1.3);
  rim.position.set(8, 5, -5);
  scene.add(rim, rim.target);
  scene.add(new THREE.DirectionalLight(0x8fb4e8, 1.2));
  const fill = new THREE.DirectionalLight(0xffffff, 0.3);
  fill.position.set(3, 2, 8);
  scene.add(fill);

  block.rotation.y = -0.34;
  block.rotation.x = 0.06;
  block.position.set(4.9, 0.1, 0);
  camera.position.set(0.4, 2.6, 17.5);
  camera.lookAt(1.2, -0.1, 0);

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
