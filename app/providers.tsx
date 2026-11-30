"use client"

import type { ReactNode } from "react"
import { CssBaseline } from "@mui/material"
import { createTheme, ThemeProvider } from "@mui/material/styles"
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter"

const theme = createTheme({
  palette: {
    primary: { main: "#734f96"}
  },
  typography: {
    fontFamily: "var(--font-dm-sans), Arial, sans-serif",
  },
})

export default function Providers ({ children }: {children: ReactNode}) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  )
}


