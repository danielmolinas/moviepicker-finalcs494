export function parseQuoteSearch(value: unknown) {
  if (typeof value !== "string") return null

  const query = value.trim()

  if (!query || query.length > 80 || query.includes("\0")) {
    return null
  }

  // Escape regex characters so user input is matched literally
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  // Match whole words and phrases, not substrings
  const pattern = `(?<![[:alnum:]_])${literal}(?![[:alnum:]_])`

  return { query, pattern}
}