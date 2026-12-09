import { readFileSync } from "node:fs"

function readCatalogFile(name) {
  return JSON.parse(readFileSync(new URL("../data/" + name, import.meta.url), "utf8"))
}

export const overrides = readCatalogFile("tmdbOverrides.json")
export const exclusions = readCatalogFile("tmdbExclusions.json")
export const mappingNotes = readCatalogFile("tmdbMappingNotes.json")

export const expectedCatalog = {
  movies: 617,
  quotes: 304446,
  linked: 610,
  unlinked: 7,
  searchableQuotes: 300752,
  searchablePercent: 98.79,
}

const assignedIds = new Set()
for (const [id, tmdbId] of Object.entries(overrides)) {
  if (!/^m\d+$/.test(id) || !Number.isInteger(tmdbId) || tmdbId <= 0 ||
      assignedIds.has(tmdbId) || Object.hasOwn(exclusions, id)) {
    throw new Error("Invalid or conflicting TMDB override for " + id)
  }
  assignedIds.add(tmdbId)
}

for (const [id, { reason, previousTmdbId }] of Object.entries(exclusions)) {
  if (!/^m\d+$/.test(id) || !reason ||
      (previousTmdbId !== undefined && (!Number.isInteger(previousTmdbId) || previousTmdbId <= 0))) {
    throw new Error("Invalid TMDB exclusion for " + id)
  }
}

export function searchablePercent(searchable, total) {
  return total ? Number((searchable / total * 100).toFixed(2)) : 0
}

export function catalogRuleIssues(movies) {
  const moviesById = new Map(movies.map((movie) => [movie.id, movie.tmdb_id]))
  return {
    missingOrIncorrectOverrides: Object.entries(overrides)
      .filter(([id, tmdbId]) => moviesById.get(id) !== tmdbId)
      .map(([id]) => id),
    missingOrLinkedExclusions: Object.keys(exclusions)
      .filter((id) => moviesById.get(id) !== null),
    unexpectedUnlinkedMovies: movies.filter((movie) => movie.tmdb_id === null && !Object.hasOwn(exclusions, movie.id))
      .map((movie) => movie.id),
  }
}
