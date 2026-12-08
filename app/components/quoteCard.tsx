import { NorthEast as NorthEastIcon, VisibilityOffOutlined as VisibilityOffOutlinedIcon } from "@mui/icons-material"
import { Button, Divider, Paper, Stack, Typography } from "@mui/material"
import { editorialLabelSx, paperCardSx, screenplayFont } from "@/app/screenplayStyles"
import DiscoveryLoading from "./discoveryLoading"
import { highlightQuote } from "./quoteHighlight"

type QuoteCardProps = {
  quote: string
  query: string
  busy: boolean
  nextDisabled: boolean
  nextLabel: string
  revealing?: boolean
  onNext: () => void
  onReveal: () => void
}

export default function QuoteCard({
  quote,
  query,
  busy,
  nextDisabled,
  nextLabel,
  revealing = false,
  onNext,
  onReveal,
}: QuoteCardProps) {
  if (revealing) {
    return (
      <DiscoveryLoading
        label="FADE IN:"
        title="Revealing your movie…"
        description="Discovering the story behind the dialogue."
        progressLabel="Loading movie details"
      />
    )
  }

  return (
    <Paper elevation={0} sx={{ ...paperCardSx, p: { xs: 2.5, sm: 4 } }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
        <Typography sx={editorialLabelSx}>DIALOGUE</Typography>
        <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", color: "text.secondary" }}>
          <VisibilityOffOutlinedIcon fontSize="small" aria-hidden="true" />
          <Typography sx={editorialLabelSx}>MOVIE HIDDEN</Typography>
        </Stack>
      </Stack>

      <Typography
        component="blockquote"
        sx={{
          width: "fit-content",
          maxWidth: "min(34ch, 100%)",
          textAlign: "left",
          mx: "auto",
          my: { xs: 3, sm: 4, md: 5 },
          fontFamily: screenplayFont,
          fontSize: { xs: "1.25rem", sm: "1.5rem", md: "1.75rem" },
          lineHeight: 1.65,
          overflowWrap: "anywhere",
        }}
      >
        {highlightQuote(quote, query)}
      </Typography>

      <Divider sx={{ mb: 3 }} />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "center" }}>
        <Button variant="outlined" disabled={nextDisabled} onClick={onNext}>
          {nextLabel}
        </Button>
        <Button
          variant="contained"
          endIcon={<NorthEastIcon aria-hidden="true" />}
          disabled={busy}
          onClick={onReveal}
        >
          Reveal Movie
        </Button>
      </Stack>
    </Paper>
  )
}
