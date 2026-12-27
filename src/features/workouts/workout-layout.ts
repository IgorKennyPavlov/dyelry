// Reserve more space for the focused controls than for the browsing list.
export const workoutParentWidth = (width: number, fontScale: number) => {
  const scale = Math.max(1, fontScale)
  return width >= 660 * scale ? Math.floor(width * 0.46) : 0
}
