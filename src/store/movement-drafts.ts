// Editors remain mounted in inactive tabs. A dirty draft must survive a change in a different tab.
const drafts = new Map<symbol, readonly string[]>()
export const registerMovementDraft = (token: symbol, titles: readonly string[]) => {
  drafts.set(token, titles)
  return () => {
    drafts.delete(token)
  }
}
export const blockedDraft = (names: string[], owner?: symbol) =>
  Array.from(drafts).some(([token, titles]) => token !== owner && titles.some((title) => names.includes(title)))
