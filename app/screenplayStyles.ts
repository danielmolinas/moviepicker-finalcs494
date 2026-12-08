export const screenplayFont = 'var(--font-courier-prime), "Courier New", monospace'

export const screenplayColors = {
  paper: "#F4F1EA",
  surface: "#FFFEFA",
  ink: "#1C1C1C",
  muted: "#716C63",
  highlight: "#F5DE83",
  border: "#D4CFC4",
  strongBorder: "#BDB8AD",
}

export const editorialLabelSx = {
  fontFamily: screenplayFont,
  color: "text.secondary",
  fontSize: "0.8125rem",
  letterSpacing: "0.12em",
}

export const paperCardSx = {
  bgcolor: "background.paper",
  border: "1px solid",
  borderColor: screenplayColors.strongBorder,
  borderRadius: 0,
  boxShadow: "4px 5px 0 " + screenplayColors.border,
}
