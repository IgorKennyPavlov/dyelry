export const parseUniqueJson = (text: string): unknown => {
  // JSON.parse would silently keep only the last occurrence, including escaped spellings of a key.
  const scopes: (Set<string> | null)[] = []
  for (const match of text.matchAll(/("(?:[^"\\]|\\[\s\S])*")(\s*:)?|[{}[\]]/g)) {
    const [token, string, colon] = match
    switch (token) {
      case '{':
        scopes.push(new Set())
        break
      case '[':
        scopes.push(null)
        break
      case '}':
      case ']':
        scopes.pop()
        break
      default: {
        const scope = scopes.at(-1)
        if (!scope || !colon) break
        const key = JSON.parse(string) as string
        if (scope.has(key)) throw new Error(`Conflicting JSON key ${JSON.stringify(key)}`)
        scope.add(key)
      }
    }
  }
  return JSON.parse(text)
}
