import {
  Box,
  Container,
  CssBaseline,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material';
import { AuthPanel } from './components/AuthPanel';
import { CarritoPedido } from './components/CarritoPedido';
import { PanelCooperativa } from './components/PanelCooperativa';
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
      <Container maxWidth="lg">
        <Box sx={{ py: { xs: 3, sm: 6 } }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Feria Andina
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Plataforma de productos y pedidos de cooperativas regionales.
          </Typography>
          <AuthPanel />
          <PanelCooperativa />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
              gap: 3,
              alignItems: 'start',
            }}
          >
            <Catalogo />
            <CarritoPedido />
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  );
}
