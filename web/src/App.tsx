import {
  Box,
  Container,
  CssBaseline,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material';

const temaFeriaAndina = createTheme({
  palette: {
    primary: {
      main: '#2e7d32',
    },
    secondary: {
      main: '#d84315',
    },
  },
});

export function App() {
  return (
    <ThemeProvider theme={temaFeriaAndina}>
      <CssBaseline />
      <Container maxWidth="md">
        <Box sx={{ py: 6 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Feria Andina
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Plataforma de productos y pedidos de cooperativas regionales.
          </Typography>
        </Box>
      </Container>
    </ThemeProvider>
  );
}
