import { FormatQuote as FormatQuoteIcon, LocalMoviesOutlined as LocalMoviesOutlinedIcon, SearchOutlined as SearchOutlinedIcon } from "@mui/icons-material"
import { Box, Divider, Stack, Typography } from "@mui/material"

import { screenplayFont } from "@/app/screenplayStyles"

const steps = [
  { title: "Search", description: "Enter a word or phrase.", Icon: SearchOutlinedIcon },
  { title: "Browse", description: "Read quotes from different movies.", Icon: FormatQuoteIcon },
  { title: "Reveal", description: "Discover the movie behind the words.", Icon: LocalMoviesOutlinedIcon },
]

export default function HowItWorks() {
  return (
    <Box component="section" aria-label="How scriptd works" sx={{ pt: 1 }}>
      <Divider />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ py: { xs: 3.5, sm: 4 } }}>
        {steps.map(({ title, description, Icon }) => (
          <Stack
            key={title}
            spacing={1}
            sx={{ flex: 1, alignItems: "center", textAlign: "center" }}
          >
            <Icon aria-hidden="true" sx={{ color: "text.primary", fontSize: 28 }} />
            <Typography component="h2" sx={{ color: "text.primary", fontFamily: screenplayFont, fontSize: "1.125rem", fontWeight: 700 }}>{title}</Typography>
            <Typography sx={{ color: "text.secondary" }} variant="body2">{description}</Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  )
}
