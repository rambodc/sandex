export type SceneKind = "home" | "ambient";

export async function mountScene(
  kind: SceneKind,
  canvas: HTMLCanvasElement,
  canvasBg?: HTMLCanvasElement | null,
) {
  if (kind === "home") {
    const { mountHomeScene } = await import("./home");
    return mountHomeScene(canvas, canvasBg);
  }
  const { mountAmbientScene } = await import("./ambient");
  return mountAmbientScene(canvas);
}
