import { Box } from "@mui/material"

import { screenplayColors } from "@/app/screenplayStyles"
import { escapeRegexLiteral } from "@/lib/quoteSearch"

export function highlightQuote(text: string, query: string) {
  if (!query) return text

  const literal = escapeRegexLiteral(query)
  const word = "[\\p{L}\\p{N}_]"
  const pattern = new RegExp(
    `(?<!${word})(${literal})(?!${word})`,
    "giu",
  )

  return text.split(pattern).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <Box
        key={index}
        component="mark"
        sx={{ bgcolor: screenplayColors.highlight, color: "text.primary", px: "0.08em" }}
      >
        {part}
      </Box>
    ),
  )
}
