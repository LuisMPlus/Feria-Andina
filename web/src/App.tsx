import {
  Box,
  Container,
  CssBaseline,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material';
import { Catalogo } from './pages/Catalogo';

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

/**
 * Componente raíz de la aplicación Feria Andina.
 */
export function App() {
  return (
    <ThemeProvider theme={temaFeriaAndina}>
      <CssBaseline />
      <Container maxWidth="md">
        <Box sx={{ py: 6 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Feria Andina
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Plataforma de productos y pedidos de cooperativas regionales.
          </Typography>
          <Catalogo />
        </Box>
      </Container>
    </ThemeProvider>
  );
}
