"use client"

import Image from "next/image"
import { useState } from "react"
import { Alert, Box, Button, Container, Divider, Link, Paper, Stack, Typography } from "@mui/material"

import DiscoveryLoading from "@/app/components/discoveryLoading"
import HowItWorks from "@/app/components/howItWorks"
import InspirationCards from "@/app/components/inspirationCards"
import MovieCard, { type MovieDetails } from "@/app/components/movieCard"
import QuoteCard from "@/app/components/quoteCard"
import SearchBar from "@/app/components/searchBar"
import { editorialLabelSx, paperCardSx, screenplayColors, screenplayFont } from "@/app/screenplayStyles"
import { MAX_QUOTE_SEARCH_LENGTH, type QuoteMatch, type QuoteSearchResult } from "@/lib/quoteSearch"

const pageContainerSx = { maxWidth: 1120, px: { xs: 2.5, sm: 4 } }
const compactHomepage = "@media (min-width: 600px) and (max-height: 1150px)"

const noticeSx = {
  ...paperCardSx,
  color: "text.primary",
  "& .MuiAlert-icon": { color: "text.secondary" },
}

async function postJson<T>(url: string, body: object): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })

  if (!response.ok) throw new Error("Request failed")

  return response.json() as Promise<T>
}

export default function MoviePicker() {
  const [input, setInput] = useState("")
  const [activeQuery, setActiveQuery] = useState("")
  const [result, setResult] = useState<QuoteMatch | null>(null)
  const [movie, setMovie] = useState<MovieDetails | null>(null)
  const [failedBackdropUrl, setFailedBackdropUrl] = useState<string | null>(null)
  const [seenMovieIds, setSeenMovieIds] = useState<string[]>([])
  const [notice, setNotice] = useState<"no_matches" | "exhausted" | null>(null)
  const [pending, setPending] = useState<"search" | "next" | "reveal" | null>(
    null,
  )
  const [error, setError] = useState("")

  const busy = pending !== null
  const searching = pending === "search"
  const exhausted = notice === "exhausted"
  const nextDisabled = busy || exhausted
  const nextLabel = pending === "next" ? "Finding a quote…" : "Next Quote"

  const showIntro = !activeQuery
  const hasCard = searching || !!result || notice === "no_matches"
  const showDialogueContext = !searching && !!result && !movie
  const useProportionalSpacing = searching || showDialogueContext
  const discoveryNotices = (
    <>
      {error && <Alert severity="error" sx={noticeSx}>{error}</Alert>}
      {exhausted && (
        <Alert severity="info" role="status" sx={noticeSx}>
          {"You've seen all matching movies for this search."}
        </Alert>
      )}
    </>
  )
  const searchBar = (
    <SearchBar
      value={input}
      compact={!showIntro}
      busy={busy}
      searching={searching}
      onChange={setInput}
      onSearch={() => void search(input)}
    />
  )

  function searchSuggestedWord(word: string) {
    setInput(word)
    void search(word)
  }

  async function search(value: string, next = false) {
    if (busy) return

    const query = value.trim()

    if (!query || query.length > MAX_QUOTE_SEARCH_LENGTH) {
      setError("Enter a word or phrase between 1 and 80 characters.")
      return
    }

    const history = next ? seenMovieIds : []

    setPending(next ? "next" : "search")
    setError("")
    setMovie(null)

    if (!next) {
      setActiveQuery(query)
      setResult(null)
      setSeenMovieIds([])
      setNotice(null)
    }

    try {
      const data = await postJson<QuoteSearchResult>("/api/quotes/search", {
        query,
        seenMovieIds: history,
      })

      if (data.status === "match") {
        setResult(data)
        setSeenMovieIds([...history, data.movieId])
        setNotice(null)
      } else {
        setNotice(data.status)
      }
    } catch {
      setError(
        next
          ? "Could not load the next quote. Try again."
          : "Could not search quotes. Try again.",
      )
    } finally {
      setPending(null)
    }
  }

  function nextQuote() {
    void search(activeQuery, true)
  }

  async function reveal() {
    if (busy || !result) return

    setPending("reveal")
    setError("")
    setFailedBackdropUrl(null)

    try {
      const details = await postJson<MovieDetails>("/api/movies/reveal", { quoteId: result.quoteId })
      setMovie(details)
    } catch {
      setError("Could not reveal the movie. Try again.")
    } finally {
      setPending(null)
    }
  }

  return (
    <Box
      sx={{
        position: "relative",
        isolation: "isolate",
        containerType: movie ? "inline-size" : undefined,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          zIndex: -1,
          backgroundImage: "url(/grain.svg)",
          backgroundRepeat: "repeat",
          opacity: 0.025,
          pointerEvents: "none",
        },
      }}
    >
      <Container
        component="main"
        maxWidth={false}
        sx={{
          flex: "1 0 auto",
          ...pageContainerSx,
          pt: { xs: 3, sm: 4 },
          [compactHomepage]: showIntro ? { pt: 3 } : undefined,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          component="header"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "auto minmax(0, 1fr)" },
            gridTemplateRows: "minmax(48px, auto)",
            alignItems: "center",
            gap: { xs: 1, sm: 3 },
            pb: 2,
            borderBottom: 1,
            borderColor: "transparent",
          }}
        >
          <Link
            href="/"
            underline="none"
            aria-label="scriptd home"
            sx={{
              display: "inline-flex",
              justifySelf: "start",
              alignItems: "center",
              color: "text.primary",
              borderRadius: 1,
              "&:focus-visible": {
                outline: "2px solid",
                outlineColor: "primary.main",
                outlineOffset: 4,
              },
            }}
          >
            <Typography
              component="span"
              sx={{ fontFamily: screenplayFont, fontSize: "1.625rem", fontWeight: 700, lineHeight: 1 }}
            >
              scriptd.
            </Typography>
          </Link>
          {!showIntro && searchBar}
        </Box>

        {showIntro ? (
          <Stack
            sx={{
              flex: "1 0 auto",
              justifyContent: "space-between",
              gap: { xs: 3, sm: 4 },
              pb: { xs: 3.5, sm: 4 },
              [compactHomepage]: { gap: 2, pb: 3 },
            }}
          >
            <Box sx={{ mt: { xs: 4, sm: 5 }, [compactHomepage]: { mt: 2 } }}>
              <Box
                sx={{
                  position: "relative",
                  textAlign: "center",
                  pt: { sm: 2 },
                  pb: { xs: 1, sm: 2 },
                  mb: { xs: 2, sm: 3 },
                  [compactHomepage]: { pt: 0, pb: 1, mb: 2 },
                }}
              >
                <Typography aria-hidden="true" sx={{ ...editorialLabelSx, position: "absolute", top: 0, left: 0, opacity: 0.45, display: { xs: "none", sm: "block" } }}>
                  INT.
                </Typography>
                <Typography
                  component="h1"
                  sx={{
                    color: "text.primary",
                    fontFamily: screenplayFont,
                    fontSize: { xs: "clamp(1.625rem, 6.8vw, 2.25rem)", sm: "clamp(2.25rem, 5.5vw, 3rem)" },
                    fontWeight: 700,
                    lineHeight: 1.1,
                    letterSpacing: "-0.025em",
                  }}
                >
                  Find a movie<br />through dialogue.
                </Typography>
                <Typography sx={{ color: "text.secondary", fontSize: "0.9375rem", mt: { xs: 2, sm: 2.5 }, maxWidth: 490, mx: "auto", [compactHomepage]: { mt: 1.5 } }}>
                  Enter a word or phrase to browse matching quotes. If a line interests
                  you, reveal the movie.
                </Typography>
                <Typography aria-hidden="true" sx={{ ...editorialLabelSx, position: "absolute", bottom: 0, right: 0, opacity: 0.45, display: { xs: "none", sm: "block" } }}>
                  FADE IN:
                </Typography>
              </Box>

              <Box sx={{ width: { xs: "100%", sm: "88%" }, maxWidth: 880, mx: "auto" }}>
                {searchBar}
              </Box>

              <Stack
                direction="row"
                sx={{ alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 1, mt: 2 }}
              >
                <Typography sx={editorialLabelSx}>TRY:</Typography>
                {["home", "tomorrow", "love"].map((word) => (
                  <Button
                    key={word}
                    size="small"
                    variant="outlined"
                    sx={{ borderColor: screenplayColors.strongBorder, px: 1.75, minHeight: 36, fontFamily: screenplayFont, fontWeight: 400, textTransform: "uppercase" }}
                    onClick={() => searchSuggestedWord(word)}
                  >
                    {word}
                  </Button>
                ))}
              </Stack>
            </Box>
            {error && discoveryNotices}
            <Box>
              <HowItWorks />
              <Divider />
            </Box>
            <InspirationCards onSearch={searchSuggestedWord} />
          </Stack>
        ) : (
          <Box
            sx={movie
              ? { position: "relative", flex: "1 0 auto", pt: { xs: 12, sm: 26, md: 34 }, pb: { xs: 4, sm: 6 } }
              : {
                  flex: "1 0 auto",
                  display: "grid",
                  gridTemplateRows: useProportionalSpacing ? "minmax(0, 2fr) auto minmax(0, 5fr)" : "1fr auto 1fr",
                  py: 3,
                }}
          >
            {movie?.backdropUrl && movie.backdropUrl !== failedBackdropUrl && (
              <Box
                aria-hidden="true"
                sx={{
                  position: "absolute",
                  top: 0,
                  left: "calc((100% - min(100cqw, 1380px)) / 2)",
                  width: "min(100cqw, 1380px)",
                  height: { xs: 170, sm: 390, md: "clamp(390px, 55svh, 550px)" },
                  zIndex: -1,
                  pointerEvents: "none",
                  maskImage: "linear-gradient(to right, transparent 3%, rgb(0 0 0 / 40%) 12%, #000 24% 76%, rgb(0 0 0 / 40%) 88%, transparent 97%)",
                  maskRepeat: "no-repeat",
                }}
              >
                <Image
                  src={movie.backdropUrl}
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  loading="eager"
                  onError={() => setFailedBackdropUrl(movie.backdropUrl)}
                  style={{
                    objectFit: "cover",
                    objectPosition: "center 35%",
                    maskImage: "linear-gradient(to bottom, transparent 0%, #000 12% 27%, rgb(0 0 0 / 70%) 40%, rgb(0 0 0 / 15%) 57%, transparent 75%)",
                    maskRepeat: "no-repeat",
                  }}
                />
              </Box>
            )}
            <Box sx={{ gridRow: 1, alignSelf: "end" }}>
              {hasCard && !useProportionalSpacing && (error || exhausted) && (
                <Stack spacing={2} sx={{ pb: 2 }}>{discoveryNotices}</Stack>
              )}
            </Box>
            <Box sx={{ gridRow: 2, minWidth: 0 }}>
              {showDialogueContext && (
                <Stack spacing={2} sx={{ pb: 2 }}>
                  {discoveryNotices}
                  <Typography align="center" sx={{ color: "text.secondary", fontFamily: screenplayFont, overflowWrap: "anywhere" }}>
                    {`Dialogue containing "${activeQuery}"`}
                  </Typography>
                </Stack>
              )}
              {searching ? (
                <DiscoveryLoading
                  label="SEARCHING"
                  title="Finding dialogue…"
                  description={'Searching for lines containing "' + activeQuery + '".'}
                  progressLabel="Searching dialogue"
                />
              ) : result && movie ? (
                <MovieCard
                  quote={result.quote}
                  query={activeQuery}
                  movie={movie}
                  nextDisabled={nextDisabled}
                  nextLabel={nextLabel}
                  onNext={nextQuote}
                />
              ) : result ? (
                <QuoteCard
                  quote={result.quote}
                  query={activeQuery}
                  busy={busy}
                  nextDisabled={nextDisabled}
                  nextLabel={nextLabel}
                  revealing={pending === "reveal"}
                  onNext={nextQuote}
                  onReveal={() => void reveal()}
                />
              ) : notice === "no_matches" ? (
                <Paper
                  elevation={0}
                  sx={{ ...paperCardSx, p: { xs: 3, sm: 5 }, textAlign: "center" }}
                >
                  <Typography component="h2" variant="h5" role="status" sx={{ fontFamily: screenplayFont, fontWeight: 700 }}>
                    No matching quotes
                  </Typography>
                  <Typography
                    sx={{ color: "text.secondary", mt: 2, overflowWrap: "anywhere" }}
                  >
                    {`We couldn't find "${activeQuery}". Try a shorter phrase or a different word.`}
                  </Typography>
                </Paper>
              ) : discoveryNotices}
            </Box>
          </Box>
        )}
      </Container>

      <Container
        component="footer"
        aria-label="Credits"
        maxWidth={false}
        sx={{ ...pageContainerSx, pb: { xs: 3, sm: 2 } }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ justifyContent: "space-between", pt: 2 }}
        >
          <Typography sx={{ fontFamily: screenplayFont, fontWeight: 700, fontSize: "1.125rem" }}>scriptd.</Typography>
          <Stack
            spacing={0.5}
            sx={{
              color: "text.secondary",
              fontFamily: screenplayFont,
              fontSize: "0.875rem",
              fontWeight: 400,
              lineHeight: 1.5,
              textAlign: "left",
            }}
          >
            <Box component="p" sx={{ m: 0 }}>
              Dialogue:{" "}
              <Link color="inherit" href="https://www.cs.cornell.edu/~cristian/Cornell_Movie-Dialogs_Corpus.html">
                Cornell Movie-Dialogs Corpus
              </Link>
            </Box>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Link href="https://www.themoviedb.org" sx={{ display: "inline-flex", flexShrink: 0 }}>
                <Image
                  src="/tmdbLogo.svg"
                  alt="The Movie Database"
                  width={76}
                  height={10}
                  style={{ height: "auto", filter: "brightness(0)" }}
                />
              </Link>
              <Box component="p" sx={{ m: 0, minWidth: 0, fontSize: "0.75rem" }}>
                This product uses the TMDB API but is not endorsed or certified by TMDB.
              </Box>
            </Stack>
          </Stack>
        </Stack>
      </Container>
    </Box>
  )
}
