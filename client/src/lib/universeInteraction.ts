export function starAction(
  selected: string | null,
  slug: string,
  pointer: string,
) {
  return pointer === "mouse" || selected === slug ? "navigate" : "preview";
}
export function isTap(
  start: { x: number; y: number },
  end: { x: number; y: number },
) {
  return Math.hypot(end.x - start.x, end.y - start.y) <= 8;
}
