import * as THREE from "three";
import { bumpTex, envMap, fit, glowTex, makeRenderer, noiseTex } from "./helpers";

export function mountResearchScene(
  canvas: HTMLCanvasElement,
  canvasBg?: HTMLCanvasElement | null,
) {
  const renderer = makeRenderer(canvas, 2);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  scene.environment = envMap(renderer);
  const bump = bumpTex();
  const spec = new THREE.Group();
  scene.add(spec);
  const R = 1.25;
  const sand = new THREE.MeshStandardMaterial({
    map: noiseTex("#2a211a", "#000", "#a07c52", 16, 11),
    bumpMap: bump,
    bumpScale: 0.04,
    roughness: 0.82,
  });
  sand.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 vLocalP;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vLocalP = position;",
      );
    shader.fragmentShader =
      "varying vec3 vLocalP;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
      float hy = vLocalP.y + 0.1;
      float band = exp(-hy * hy / 0.85);
      float facing = smoothstep(-0.2, 1.0, normalize(vNormal).z);
      float side = smoothstep(0.15, 0.95, length(vLocalP.xz) / 1.25);
      float g = band * mix(0.35, 1.0, facing) * side;
      vec3 copper = vec3(0.55, 0.16, 0.04);
      vec3 amber = vec3(1.0, 0.50, 0.15);
      vec3 hot = mix(copper, amber, band);
      totalEmissiveRadiance += hot * g * 0.95;
    `,
      );
  };
  const sandTop = new THREE.MeshStandardMaterial({
    map: noiseTex("#332a21", "#000", "#a8906e", 8, 5),
    bumpMap: bump,
    bumpScale: 0.04,
    roughness: 0.85,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: 0x8e949c,
    metalness: 0.95,
    roughness: 0.32,
  });
  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x4d525a,
    metalness: 0.9,
    roughness: 0.4,
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 4.2, 128), sand);
  body.castShadow = true;
  spec.add(body);
  const cap = (y: number, dir: number) => {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(new THREE.CylinderGeometry(R + 0.07, R + 0.07, 0.42, 128), steel));
    const lip = new THREE.Mesh(
      new THREE.CylinderGeometry(R + 0.11, R + 0.11, 0.08, 128),
      steelDark,
    );
    lip.position.y = dir * 0.25;
    group.add(lip);
    if (dir > 0) {
      const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(R - 0.05, R - 0.05, 0.06, 128),
        sandTop,
      );
      plate.position.y = dir * 0.23;
      group.add(plate);
    }
    const boss = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.28, 48),
      steelDark,
    );
    boss.position.y = dir * 0.42;
    group.add(boss);
    group.position.y = y;
    spec.add(group);
  };
  cap(2.31, 1);
  cap(-2.31, -1);
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.6),
    new THREE.MeshBasicMaterial({
      map: glowTex([
        [0, "rgba(255,140,56,.30)"],
        [0.4, "rgba(214,90,24,.13)"],
        [1, "rgba(180,60,10,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.set(0, -0.1, -R - 0.05);
  spec.add(halo);
  const warm = new THREE.PointLight(0xff7a2a, 6, 7, 1.6);
  warm.position.set(0.3, -0.1, R + 1.4);
  spec.add(warm);

  scene.add(new THREE.HemisphereLight(0x9fb6d6, 0x0a0c10, 0.35));
  const key = new THREE.SpotLight(0xfff1e0, 300, 40, Math.PI / 7, 0.5, 1.4);
  key.position.set(-4, 9, 7);
  key.castShadow = true;
  scene.add(key, key.target);
  const rim = new THREE.SpotLight(0x7fa6d9, 460, 40, Math.PI / 5, 0.6, 1.3);
  rim.position.set(6, 4, -6);
  scene.add(rim, rim.target);
  scene.add(new THREE.DirectionalLight(0x8fb4e8, 1.5));
  const fill = new THREE.DirectionalLight(0xffffff, 0.3);
  fill.position.set(3, 2, 8);
  scene.add(fill);

  spec.rotation.y = -0.35;
  spec.position.set(-3.05, 0.05, 0);
  camera.position.set(0, 1.6, 16.5);
  camera.lookAt(0, 0, 0);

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
