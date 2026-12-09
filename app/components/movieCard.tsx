import Image from "next/image"
import { useState } from "react"
import { PlayArrowOutlined as PlayArrowOutlinedIcon, Shuffle as ShuffleIcon, Star as StarIcon } from "@mui/icons-material"
import { Box, Button, Chip, Stack, Typography } from "@mui/material"
import { editorialLabelSx, screenplayColors, screenplayFont } from "@/app/screenplayStyles"
import { highlightQuote } from "./quoteHighlight"
import TrailerDialog from "./trailerDialog"

export type MovieDetails = {
  title: string
  releaseYear: string | null
  posterUrl: string | null
  backdropUrl: string | null
  runtime: number | null
  rating: number | null
  director: string | null
  tagline: string | null
  synopsis: string | null
  genres: string[]
  trailerUrl: string | null
}

const metadataTextSx = { fontWeight: 600, color: "text.secondary" }
const metadataRowSx = { ...metadataTextSx, fontSize: "0.9375rem" }

type MovieCardProps = {
  quote: string
  query: string
  movie: MovieDetails
  nextDisabled: boolean
  nextLabel: string
  onNext: () => void
}

function formatRuntime(minutes: number | null) {
  if (!minutes) return null

  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60

  return [
    hours ? hours + "h" : null,
    remainder ? remainder + "m" : null,
  ].filter(Boolean).join(" ")
}

export default function MovieCard({
  quote,
  query,
  movie,
  nextDisabled,
  nextLabel,
  onNext,
}: MovieCardProps) {
  const [trailerOpen, setTrailerOpen] = useState(false)
  const [failedPosterUrl, setFailedPosterUrl] = useState<string | null>(null)
  const yearAndRuntime = [movie.releaseYear, formatRuntime(movie.runtime)]
    .filter(Boolean)
    .join(" · ")

  return (
    <>
      <Box
        component="section"
        aria-labelledby="revealed-movie-title"
        sx={{
          display: "grid",
          gridTemplateColumns: movie.posterUrl
            ? { xs: "minmax(74px, 29%) minmax(0, 1fr)", sm: "clamp(145px, 23vw, 235px) minmax(0, 1fr)" }
            : "minmax(0, 1fr)",
          alignItems: "start",
          columnGap: { xs: 2, sm: 4, md: 5 },
          rowGap: { xs: 3, sm: 3.5, md: 4 },
          maxWidth: 960,
          mx: "auto",
          color: "text.primary",
        }}
      >
        {movie.posterUrl && (
          <Box sx={{ minWidth: 0, gridRow: { sm: "span 2" }, position: "relative", aspectRatio: "235 / 353" }}>
            {movie.posterUrl === failedPosterUrl ? (
              <Box
                role="img"
                aria-label={movie.title + " poster unavailable"}
                sx={{ position: "absolute", inset: 0, bgcolor: "background.paper", border: 1, borderColor: "divider", borderRadius: "6px" }}
              />
            ) : (
              <Image
                src={movie.posterUrl}
                alt={movie.title + " poster"}
                fill
                sizes="(max-width: 599px) 29vw, (max-width: 1020px) 23vw, 235px"
                loading="eager"
                onError={() => setFailedPosterUrl(movie.posterUrl)}
                style={{ objectFit: "contain", borderRadius: 6, boxShadow: "0 10px 30px rgba(0, 0, 0, 0.28)" }}
              />
            )}
          </Box>
        )}

        <Stack spacing={1} sx={{ minWidth: 0 }}>
          <Typography
            id="revealed-movie-title"
            component="h1"
            sx={{
              fontFamily: screenplayFont,
              fontSize: { xs: "1.625rem", sm: "2.5rem", md: "3.25rem" },
              fontWeight: 800,
              lineHeight: 1.12,
              overflowWrap: "anywhere",
            }}
          >
            {movie.title}
          </Typography>
          {yearAndRuntime && (
            <Typography variant="body2" sx={metadataRowSx}>{yearAndRuntime}</Typography>
          )}
          {movie.director && (
            <Typography variant="body2" sx={{ ...metadataRowSx, overflowWrap: "anywhere" }}>
              Directed by <Box component="strong" sx={{ color: "text.primary", fontWeight: 700 }}>{movie.director}</Box>
            </Typography>
          )}
          {movie.rating != null && (
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
              <StarIcon sx={{ color: "#F3CC75", fontSize: 27 }} aria-hidden="true" />
              <Typography component="span" sx={{ fontWeight: 800, fontSize: "1.25rem", lineHeight: 1.2 }}>
                {movie.rating.toFixed(1)}
                <Box component="span" sx={{ ...metadataTextSx, fontSize: "0.75rem" }}>/10</Box>
              </Typography>
              <Typography variant="caption" sx={metadataTextSx}>TMDB</Typography>
            </Stack>
          )}
          {movie.genres.length > 0 && (
            <Stack direction="row" sx={{ gap: 0.75, flexWrap: "wrap" }}>
              {movie.genres.map((genre) => (
                <Chip
                  key={genre}
                  label={genre}
                  size="small"
                  variant="outlined"
                  sx={{
                    backgroundColor: "rgba(255, 254, 250, 0.85)",
                    borderColor: "divider",
                    color: "text.primary",
                    fontWeight: 500,
                    fontSize: "0.8125rem",
                  }}
                />
              ))}
            </Stack>
          )}
        </Stack>
        <Stack spacing={1.5} sx={{ gridColumn: { xs: "1 / -1", sm: "auto" }, minWidth: 0 }}>
          <Typography component="h2" variant="h6" sx={{ fontFamily: screenplayFont, fontWeight: 700 }}>
            About the movie
          </Typography>
          {movie.tagline && (
            <Typography sx={{ color: "text.secondary", fontStyle: "italic" }}>
              {movie.tagline}
            </Typography>
          )}
          <Typography sx={{ color: "text.secondary", lineHeight: 1.65 }}>
            {movie.synopsis || "Synopsis unavailable."}
          </Typography>
          <Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
            {movie.trailerUrl ? (
              <Button
                variant="contained"
                startIcon={<PlayArrowOutlinedIcon aria-hidden="true" />}
                onClick={() => setTrailerOpen(true)}
              >
                Watch trailer
              </Button>
            ) : (
              <Typography sx={{ color: "text.secondary" }} variant="body2">
                Trailer unavailable.
              </Typography>
            )}
            <Button
              variant="outlined"
              startIcon={<ShuffleIcon aria-hidden="true" />}
              onClick={onNext}
              disabled={nextDisabled}
            >
              {nextLabel}
            </Button>
          </Stack>
        </Stack>
        <Box sx={{ gridColumn: "1 / -1", px: { xs: 2, sm: 2.5 }, py: { xs: 2.5, sm: 3.5 }, bgcolor: "background.paper", color: "text.primary", border: 1, borderColor: "divider", borderLeft: "3px solid " + screenplayColors.ink }}>
          <Typography sx={editorialLabelSx}>
            SELECTED DIALOGUE
          </Typography>
          <Typography
            component="blockquote"
            variant="h5"
            sx={{ m: 0, mt: 1, fontFamily: screenplayFont, fontSize: { xs: "1.125rem", sm: "1.375rem" }, lineHeight: 1.6, overflowWrap: "anywhere" }}
          >
            {highlightQuote(quote, query)}
          </Typography>
        </Box>
      </Box>
      {movie.trailerUrl && (
        <TrailerDialog
          title={movie.title}
          trailerUrl={movie.trailerUrl}
          open={trailerOpen}
          onClose={() => setTrailerOpen(false)}
        />
      )}
    </>
  )
}
