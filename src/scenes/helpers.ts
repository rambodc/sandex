import * as THREE from "three";

export function glowTex(stops: Array<[number, string]>) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export function noiseTex(
  base: string,
  dark: string,
  light: string,
  streaks: number,
  seed0: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);
  let seed = seed0;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? light : dark;
    ctx.globalAlpha = rnd() * 0.5;
    ctx.fillRect(rnd() * 1024, rnd() * 512, 1 + rnd() * 2.5, 1 + rnd() * 2);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < streaks; i++) {
    const y = rnd() * 512;
    ctx.strokeStyle = rnd() > 0.5 ? "rgba(0,0,0,.25)" : "rgba(255,255,255,.08)";
    ctx.lineWidth = 0.8 + rnd() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let px = 0; px <= 1024; px += 32) {
      ctx.lineTo(px, y + Math.sin(px * 0.012 + i) * 4);
    }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function bumpTex() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 256);
  let seed = 5;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 14000; i++) {
    const value = Math.floor(rnd() * 255);
    ctx.fillStyle = `rgba(${value},${value},${value},.35)`;
    ctx.fillRect(rnd() * 512, rnd() * 256, 1 + rnd() * 3, 1 + rnd() * 2);
  }
  return new THREE.CanvasTexture(canvas);
}

export function envMap(renderer: THREE.WebGLRenderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#1b2330");
  gradient.addColorStop(0.45, "#0b0e13");
  gradient.addColorStop(0.55, "#0a0c10");
  gradient.addColorStop(1, "#050608");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1024, 512);
  const blob = (cx: number, cy: number, w: number, h: number, color: string) => {
    const radial = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
    radial.addColorStop(0, color);
    radial.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = radial;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, h / w);
    ctx.translate(-cx, -cy);
    ctx.beginPath();
    ctx.arc(cx, cy, w, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  blob(200, 120, 150, 220, "rgba(150,190,240,0.95)");
  blob(760, 100, 120, 240, "rgba(255,255,255,0.9)");
  blob(520, 300, 260, 90, "rgba(255,140,60,0.55)");
  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.PMREMGenerator(renderer).fromEquirectangular(texture).texture;
}

export function makeRenderer(canvas: HTMLCanvasElement, pixelRatio = 2) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function fit(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement) {
  const width = canvas.clientWidth || window.innerWidth;
  const height = canvas.clientHeight || window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
