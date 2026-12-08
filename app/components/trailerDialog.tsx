import { useId } from "react"
import { Close as CloseIcon, OpenInNew as OpenInNewIcon, YouTube as YouTubeIcon } from "@mui/icons-material"
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, Typography } from "@mui/material"

import { screenplayFont } from "@/app/screenplayStyles"

type TrailerDialogProps = {
  title: string
  trailerUrl: string
  open: boolean
  onClose: () => void
}

export default function TrailerDialog({ title, trailerUrl, open, onClose }: TrailerDialogProps) {
  const titleId = useId()
  const videoId = trailerUrl.match(/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})(?:&|$)/)?.[1]

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      maxWidth={false}
      fullWidth
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(28, 28, 28, 0.18)",
            backdropFilter: "blur(4px)",
          },
        },
        paper: {
          sx: {
            m: { xs: 2, sm: 4 },
            p: { xs: 2, sm: 3 },
            width: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" },
            maxWidth: { sm: "clamp(560px, calc((100dvh - 215px) * 16 / 9), 1020px)" },
            maxHeight: { xs: "calc(100% - 32px)", sm: "calc(100% - 64px)" },
            backgroundColor: "rgba(255, 255, 255, 0.5)",
            backgroundImage: "none",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.7)",
            borderRadius: "24px",
            boxShadow: "0 20px 60px rgba(28, 28, 28, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.7)",
          },
        },
      }}
    >
      <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2 }}>
        <DialogTitle
          component="h2"
          id={titleId}
          sx={{ p: 0, color: "text.primary", fontSize: { xs: "1.375rem", sm: "2rem" }, fontWeight: 800, lineHeight: 1.15, overflowWrap: "anywhere" }}
        >
          {title}
        </DialogTitle>
        <IconButton
          aria-label="Close trailer"
          onClick={onClose}
          sx={{
            flexShrink: 0,
            color: "text.secondary",
            backgroundColor: "rgba(255, 255, 255, 0.35)",
            border: "1px solid rgba(255, 255, 255, 0.5)",
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.55)" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </Stack>
      <DialogContent sx={{ p: 0, flexShrink: 0, overflow: "visible" }}>
        {open && videoId && (
          <Box
            component="iframe"
            src={"https://www.youtube-nocookie.com/embed/" + videoId}
            title={title + " movie trailer"}
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
            sx={{
              display: "block",
              width: "100%",
              aspectRatio: "16 / 9",
              border: 0,
              borderRadius: "12px",
              boxShadow: "0 6px 16px rgba(28, 28, 28, 0.16)",
            }}
          />
        )}
      </DialogContent>
      <DialogActions disableSpacing sx={{ p: 0, mt: 2, justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
        <Typography variant="body2" sx={{ color: "text.secondary", fontFamily: screenplayFont, fontWeight: 700 }}>
          scriptd.
        </Typography>
        <Button
          href={trailerUrl}
          target="_blank"
          rel="noopener noreferrer"
          startIcon={<YouTubeIcon aria-hidden="true" />}
          endIcon={<OpenInNewIcon aria-hidden="true" />}
          sx={{
            ml: "auto",
            px: { xs: 1, sm: 1.5 },
            backgroundColor: "rgba(255, 255, 255, 0.35)",
            border: "1px solid rgba(255, 255, 255, 0.5)",
            borderRadius: "10px",
            color: "primary.main",
            fontWeight: 600,
            "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.55)" },
          }}
        >
          Watch on YouTube
        </Button>
      </DialogActions>
    </Dialog>
  )
}
