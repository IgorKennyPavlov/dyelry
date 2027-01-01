interface IStepLayout {
  y: number
  height: number
}

// Keep up to two complete preceding workouts only if the suggested row still fits.
export const stepOffset = (rows: ReadonlyMap<number, IStepLayout>, next: number, viewport: number) => {
  const target = rows.get(next)
  if (!target || !viewport) return

  const bottom = target.y + target.height
  if (next <= 2 && bottom <= viewport) return 0

  const context = [next - 2, next - 1].map((i) => rows.get(i)).find((row) => row && bottom - row.y <= viewport)
  return context?.y ?? target.y
}
