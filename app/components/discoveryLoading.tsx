import { LinearProgress, Paper, Typography } from "@mui/material"
import { editorialLabelSx, paperCardSx, screenplayFont } from "@/app/screenplayStyles"

type DiscoveryLoadingProps = {
  label: string
  title: string
  description: string
  progressLabel: string
}

export default function DiscoveryLoading({ label, title, description, progressLabel }: DiscoveryLoadingProps) {
  return (
    <Paper elevation={0} sx={{ ...paperCardSx, px: { xs: 2.5, sm: 4 }, pt: 3, pb: { xs: 4, sm: 6 } }}>
      <Typography sx={editorialLabelSx}>{label}</Typography>
      <Typography
        component="h2"
        variant="h5"
        role="status"
        sx={{ fontFamily: screenplayFont, fontWeight: 700, mt: 3, textAlign: "center" }}
      >
        {title}
      </Typography>
      <Typography sx={{ color: "text.secondary", my: 2, textAlign: "center", overflowWrap: "anywhere" }}>
        {description}
      </Typography>
      <LinearProgress
        aria-label={progressLabel}
        sx={{ bgcolor: "divider", width: "100%", maxWidth: 360, height: 4, mt: 3, mx: "auto" }}
      />
    </Paper>
  )
}
