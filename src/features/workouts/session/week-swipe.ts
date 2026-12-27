export const weekSwipeDirection = (dx: number, dy: number, width: number) => {
  if (Math.abs(dx) < Math.max(48, width / 4) || Math.abs(dx) < 2 * Math.abs(dy)) return 0
  return dx < 0 ? 1 : -1
}
