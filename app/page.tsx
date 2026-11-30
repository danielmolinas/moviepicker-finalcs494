import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function Home() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 8 }}>
      <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
        <Typography variant="h3" component="h1">
          Movie Picker
        </Typography>
        <Typography>Discover movies through dialogue.</Typography>
        <Button variant="contained">Search</Button>
      </Stack>
    </Container>
  );
}