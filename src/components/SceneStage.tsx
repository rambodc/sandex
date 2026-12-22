import { useEffect, useRef } from "react";
import { mountScene, type SceneKind } from "../scenes/mount";

export function SceneStage({
  kind,
  blurred = false,
}: {
  kind: SceneKind;
  blurred?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    void mountScene(kind, canvas, blurred ? bgRef.current : null).then((stop) => {
      if (cancelled) stop();
      else cleanup = stop;
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [kind, blurred]);

  return (
    <>
      {blurred && <canvas ref={bgRef} className="glbg" />}
      <canvas ref={canvasRef} className="gl" />
    </>
  );
}
