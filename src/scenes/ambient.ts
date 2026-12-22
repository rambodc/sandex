import * as THREE from "three";
import { fit, glowTex, makeRenderer } from "./helpers";

export function mountAmbientScene(canvas: HTMLCanvasElement, contact = false) {
  const renderer = makeRenderer(canvas, 1.5);
  renderer.toneMappingExposure = contact ? 1.1 : 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  camera.position.set(0, 0, 16);

  const glow = (
    w: number,
    h: number,
    pos: [number, number, number],
    stops: Array<[number, string]>,
    opacity: number,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: glowTex(stops),
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    mesh.position.set(...pos);
    scene.add(mesh);
    return mesh;
  };
  const amber: Array<[number, string]> = [
    [0, "rgba(255,150,62,.95)"],
    [0.25, "rgba(255,130,48,.55)"],
    [0.6, "rgba(200,78,20,.18)"],
    [1, "rgba(160,50,8,0)"],
  ];
  const copper: Array<[number, string]> = [
    [0, "rgba(255,150,70,.8)"],
    [0.35, "rgba(210,84,24,.35)"],
    [1, "rgba(140,40,6,0)"],
  ];
  const cool: Array<[number, string]> = [
    [0, "rgba(130,165,220,.35)"],
    [0.5, "rgba(90,120,180,.12)"],
    [1, "rgba(60,80,130,0)"],
  ];
  const g1 = glow(11, 9, [3.4, -0.2, -1], amber, 0.85);
  const g2 = glow(7, 6, [5.6, 2.2, -3], copper, 0.55);
  glow(6, 5, [0.4, -2.8, -3], copper, 0.35);
  glow(9, 7, [-6.5, 3.2, -5], cool, 0.6);
  scene.add(new THREE.HemisphereLight(0x9fb6d6, 0x0a0c10, 0.4));

  let frame = 0;
  const started = performance.now();
  const render = () => {
    const t = (performance.now() - started) / 1000;
    g1.position.x = 3.4 + Math.sin(t * 0.18) * 0.5;
    g1.position.y = -0.2 + Math.cos(t * 0.14) * 0.35;
    g2.position.y = 2.2 + Math.sin(t * 0.11) * 0.4;
    fit(renderer, camera, canvas);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  render();
  const onResize = () => fit(renderer, camera, canvas);
  window.addEventListener("resize", onResize);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", onResize);
    renderer.dispose();
  };
}
