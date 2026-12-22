export type SceneKind = "home" | "approach" | "research" | "contact" | "ambient";

export async function mountScene(
  kind: SceneKind,
  canvas: HTMLCanvasElement,
  canvasBg?: HTMLCanvasElement | null,
) {
  if (kind === "home") {
    const { mountHomeScene } = await import("./home");
    return mountHomeScene(canvas, canvasBg);
  }
  if (kind === "approach") {
    const { mountApproachScene } = await import("./approach");
    return mountApproachScene(canvas, canvasBg);
  }
  if (kind === "research") {
    const { mountResearchScene } = await import("./research");
    return mountResearchScene(canvas, canvasBg);
  }
  const { mountAmbientScene } = await import("./ambient");
  return mountAmbientScene(canvas, kind === "contact");
}
