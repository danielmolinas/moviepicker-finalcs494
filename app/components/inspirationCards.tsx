import { NorthEast as NorthEastIcon } from "@mui/icons-material"
import { Box, ButtonBase, Typography } from "@mui/material"
import { screenplayFont } from "@/app/screenplayStyles"

const categories = [
  { title: "Love & connection", words: ["love", "together", "forever"] },
  { title: "Life & reflection", words: ["life", "remember", "time"] },
  { title: "Adventure & escape", words: ["run", "escape", "somewhere"] },
  { title: "Home & belonging", words: ["home", "family", "stay"] },
]

export default function InspirationCards({ onSearch }: { onSearch: (word: string) => void }) {
  return (
    <Box component="section" aria-labelledby="inspiration-heading" sx={{ pt: 1 }}>
      <Typography
        id="inspiration-heading"
        component="h2"
        variant="h5"
        sx={{ color: "text.primary", fontFamily: screenplayFont, fontWeight: 700 }}
      >
        Need inspiration?
      </Typography>
      <Typography sx={{ color: "text.secondary", mt: 0.5, mb: 3 }}>
        Start with a feeling, a thought, or a familiar phrase.
      </Typography>

      <Box
        component="ul"
        sx={{
          listStyle: "none",
          m: 0,
          p: 0,
          "& > li:not(:last-child)": { borderBottom: 1, borderColor: "divider" },
        }}
      >
        {categories.map(({ title, words }) => (
          <Box key={title} component="li">
            <ButtonBase
              type="button"
              disableRipple
              onClick={() => onSearch(words[Math.floor(Math.random() * words.length)])}
              sx={{
                width: "100%",
                display: "grid",
                gridTemplateColumns: { xs: "minmax(0, 1fr) auto", sm: "minmax(0, 1fr) auto auto" },
                columnGap: { xs: 1.5, sm: 3 },
                rowGap: 0.25,
                justifyItems: "start",
                px: 0.75,
                py: { xs: 1.75, sm: 2.25 },
                color: "text.primary",
                textAlign: "left",
                "&:hover": { bgcolor: "action.hover" },
                "&.Mui-focusVisible": { outline: "2px solid", outlineOffset: -2 },
              }}
            >
              <Typography component="span" sx={{ fontFamily: screenplayFont, fontWeight: 700, fontSize: "1rem" }}>
                {title}
              </Typography>
              <Typography
                component="span"
                variant="body2"
                sx={{ gridColumn: { xs: 1, sm: "auto" }, color: "text.secondary", fontFamily: screenplayFont }}
              >
                {words.join(" / ")}
              </Typography>
              <NorthEastIcon
                fontSize="small"
                aria-hidden="true"
                sx={{ gridColumn: { xs: 2, sm: 3 }, gridRow: { xs: "1 / span 2", sm: 1 }, color: "text.secondary" }}
              />
            </ButtonBase>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
