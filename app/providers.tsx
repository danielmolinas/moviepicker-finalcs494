"use client"

import type { ReactNode } from "react"
import { CssBaseline } from "@mui/material"
import { createTheme, ThemeProvider } from "@mui/material/styles"
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter"

import { screenplayColors } from "./screenplayStyles"

const theme = createTheme({
  palette: {
    primary: { main: screenplayColors.ink, contrastText: screenplayColors.surface },
    background: { default: screenplayColors.paper, paper: screenplayColors.surface },
    text: { primary: screenplayColors.ink, secondary: screenplayColors.muted },
    divider: screenplayColors.border,
  },
  typography: {
    fontFamily: "var(--font-dm-sans), Arial, sans-serif"
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: { html: { scrollbarGutter: "stable" } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        outlined: ({ theme }) => ({ borderColor: theme.palette.primary.main }),
        root: {
          textTransform: "none",
          borderRadius: 0,
          fontWeight: 700,
          minHeight: 44,
          "&.Mui-focusVisible": { outline: "2px solid", outlineColor: screenplayColors.ink, outlineOffset: 3 },
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none", borderRadius: 0 },
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 0, backgroundColor: screenplayColors.surface },
      }
    }
  }
})

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  )
}
