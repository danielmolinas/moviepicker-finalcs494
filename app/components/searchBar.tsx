import type { SubmitEvent } from "react"
import { NorthEast as NorthEastIcon, SearchOutlined as SearchOutlinedIcon } from "@mui/icons-material"
import { Button, InputAdornment, Paper, Stack, TextField, Typography } from "@mui/material"

import { screenplayColors } from "@/app/screenplayStyles"
import { MAX_QUOTE_SEARCH_LENGTH } from "@/lib/quoteSearch"

type SearchBarProps = {
  value: string
  compact?: boolean
  busy: boolean
  searching: boolean
  onChange: (value: string) => void
  onSearch: () => void
}

export default function SearchBar({
  value,
  compact = false,
  busy,
  searching,
  onChange,
  onSearch,
}: SearchBarProps) {
  const canSubmit = !busy && value.trim().length > 0

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (canSubmit) onSearch()
  }

  return (
    <form onSubmit={submit}>
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 0,
          borderColor: screenplayColors.strongBorder,
          bgcolor: "background.paper",
          boxShadow: compact ? "none" : "3px 3px 0 " + screenplayColors.ink,
          "&:focus-within": { borderColor: screenplayColors.ink },
        }}
      >
        <Stack direction={{ xs: "column", sm: "row" }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Enter a word or phrase"
            value={value}
            disabled={busy}
            onChange={(event) => onChange(event.target.value)}
            slotProps={{
              htmlInput: {
                maxLength: MAX_QUOTE_SEARCH_LENGTH,
                "aria-label": "Word or phrase",
                "aria-describedby": "search-help",
              },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize="small" aria-hidden="true" />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              minWidth: 0,
              pl: compact ? 0.5 : 0.75,
              pt: compact ? "1px" : 0.75,
              pb: { xs: compact ? "7px" : 1.5, sm: compact ? "1px" : 0.75 },
              "& .MuiOutlinedInput-root": { bgcolor: "transparent", minHeight: compact ? 44 : 46, fontSize: "0.9375rem" },
              "& .MuiOutlinedInput-notchedOutline": { borderStyle: "none" },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            endIcon={!compact && <NorthEastIcon aria-hidden="true" />}
            disabled={!canSubmit}
            sx={{ flexShrink: 0, px: 1.75 }}
          >
            {searching ? "Searching…" : "Find a quote"}
          </Button>
        </Stack>
      </Paper>
      <Typography
        id="search-help"
        hidden={compact}
        variant="body2"
        sx={{ color: "text.secondary", mt: 1, textAlign: "center" }}
      >
        Matches the exact word or phrase. Capitalization does not matter.
      </Typography>
    </form>
  )
}
