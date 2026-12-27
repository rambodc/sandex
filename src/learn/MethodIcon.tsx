import type { MethodId } from "./types";

const PATHS: Record<MethodId, string> = {
  mining:
    '<path d="M2 8h10l4 6h12l4-6h10M6 22h32M14 14v-0M18 14l3 5h10l3-5"/>',
  sagd: '<path d="M6 2v14q0 4 4 4h30M10 2v8q0 4 4 4h26"/><path d="M20 10q2-3 0-5M28 10q2-3 0-5M36 10q2-3 0-5" opacity=".6"/>',
  css: '<path d="M22 2v26"/><path d="M12 16a10 10 0 0 1 20 0M32 22a10 10 0 0 1-20 0"/><path d="M30 13l2 3 2-3M14 25l-2-3-2 3"/>',
  chops:
    '<path d="M22 2v28"/><path d="M22 20c-6 0-8-4-14-4M22 23c6 0 9-3 15-3M12 17l-4 4M33 21l4 4M22 26c-5 1-7 3-11 3"/>',
  multi:
    '<path d="M5 2v10q0 4 4 4h32M10 16l8-6h23M10 16l8 6h23M12 16l8-3h21M12 16l8 3h21"/>',
  solvent:
    '<path d="M22 4c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z"/><path d="M18 21a4 4 0 0 0 4 4" opacity=".7"/>',
};

export function MethodIcon({ id }: { id: MethodId }) {
  return (
    <svg
      viewBox="0 0 44 32"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: PATHS[id] }}
    />
  );
}
