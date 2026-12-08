export const MAX_QUOTE_SEARCH_LENGTH = 80

export type QuoteMatch = {
  status: "match"
  quote: string
  quoteId: string
  movieId: string
}

export type QuoteSearchResult = QuoteMatch | { status: "no_matches" | "exhausted" }

export function escapeRegexLiteral(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

export function parseQuoteSearch(value: unknown) {
  if (typeof value !== "string") return null

  const query = value.trim()

  if (!query || query.length > MAX_QUOTE_SEARCH_LENGTH || query.includes("\0")) {
    return null
  }

  // Escape regex characters so user input is matched literally
  const literal = escapeRegexLiteral(query)
  // Match whole words and phrases, not substrings
  const pattern = `(?<![[:alnum:]_])${literal}(?![[:alnum:]_])`

  return { query, pattern }
}