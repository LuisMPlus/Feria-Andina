import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { eliminarJson, enviarJson, obtenerJson } from '../services/api';
import { cargarCatalogo } from '../store/catalogoSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { EstadoPedido, PanelVentas, Pedido, Producto } from '../types';

const formateadorPesos = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});

const formateadorFechaHora = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Devuelve la fecha local actual en formato `YYYY-MM-DD`.
 */
export function obtenerFechaLocalHoy(ahora = new Date()): string {
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function formatearFechaHoraPedido(fechaIso: string): string {
  const fecha = new Date(fechaIso);
  if (Number.isNaN(fecha.getTime())) {
    return '—';
  }
  return formateadorFechaHora.format(fecha);
}

const COLOR_POR_ESTADO: Record<
  EstadoPedido,
  'warning' | 'info' | 'success' | 'error'
> = {
  pendiente: 'warning',
  preparado: 'info',
  entregado: 'success',
  cancelado: 'error',
};

/**
 * Panel de gestión para usuarios con rol `cooperativa`:
 * - ABM de productos y stock (RF2)
 * - Gestión de estados de pedidos recibidos (RF4)
 * - Panel de ventas por producto y por mes (RF5)
 */
export function PanelCooperativa() {
  const dispatch = useAppDispatch();
  const { usuario, token } = useAppSelector((state) => state.auth);
  const { productos } = useAppSelector((state) => state.catalogo);
  const [tab, setTab] = useState<'productos' | 'pedidos' | 'ventas'>(
    'productos'
  );
  const [filtroPedidos, setFiltroPedidos] = useState<'hoy' | 'todos'>('hoy');
  const [ordenPedidos, setOrdenPedidos] = useState<'estado' | 'recientes'>(
    'estado'
  );
  const [filtroEstado, setFiltroEstado] = useState<'todos' | EstadoPedido>(
    'todos'
  );
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [ventas, setVentas] = useState<PanelVentas>({
    porProducto: [],
    porMes: [],
  });
  const [errorPanel, setErrorPanel] = useState<string | null>(null);

  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [categoria, setCategoria] = useState('');

  const recargarDatos = useCallback(async () => {
    if (!token || !usuario?.cooperativaId) {
      return;
    }
    void dispatch(cargarCatalogo({ cooperativaId: usuario.cooperativaId }));
    const paramsPedidos = new URLSearchParams({ orden: ordenPedidos });
    if (filtroPedidos === 'hoy') {
      paramsPedidos.set('fecha', obtenerFechaLocalHoy());
    }
    try {
      const [listaPedidos, resumenVentas] = await Promise.all([
        obtenerJson<Pedido[]>(`/pedidos?${paramsPedidos.toString()}`, token),
        obtenerJson<PanelVentas>('/ventas', token),
      ]);
      setPedidos(listaPedidos);
      setVentas(resumenVentas);
    } catch (err) {
      setErrorPanel(
        err instanceof Error ? err.message : 'Error al cargar datos del panel'
      );
    }
  }, [dispatch, filtroPedidos, ordenPedidos, token, usuario?.cooperativaId]);

  useEffect(() => {
    void recargarDatos();
  }, [recargarDatos]);

  if (!usuario || usuario.rol !== 'cooperativa' || !token) {
    return null;
  }

  const handleCrearProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorPanel(null);
    try {
      await enviarJson<
        { nombre: string; precio: number; stock: number; categoria: string },
        Producto
      >(
        '/productos',
        'POST',
        {
          nombre,
          precio: Number(precio),
          stock: Number(stock),
          categoria: categoria || 'General',
        },
        token
      );
      setNombre('');
      setPrecio('');
      setStock('');
      setCategoria('');
      await recargarDatos();
    } catch (err) {
      setErrorPanel(
        err instanceof Error ? err.message : 'No se pudo crear el producto'
      );
    }
  };

  const handleSumarStock = async (producto: Producto, delta: number) => {
    const nuevoStock = Math.max(0, producto.stock + delta);
    setErrorPanel(null);
    try {
      await enviarJson<{ stock: number }, Producto>(
        `/productos/${producto.id}`,
        'PATCH',
        { stock: nuevoStock },
        token
      );
      await recargarDatos();
    } catch (err) {
      setErrorPanel(
        err instanceof Error ? err.message : 'No se pudo actualizar el stock'
      );
    }
  };

  const handleEliminarProducto = async (id: string) => {
    setErrorPanel(null);
    try {
      await eliminarJson(`/productos/${id}`, token);
      await recargarDatos();
    } catch (err) {
      setErrorPanel(
        err instanceof Error ? err.message : 'No se pudo eliminar el producto'
      );
    }
  };

  const handleCambiarEstado = async (
    pedidoId: string,
    estado: EstadoPedido
  ) => {
    setErrorPanel(null);
    try {
      await enviarJson<{ estado: EstadoPedido }, Pedido>(
        `/pedidos/${pedidoId}/estado`,
        'PATCH',
        { estado },
        token
      );
      await recargarDatos();
    } catch (err) {
      setErrorPanel(
        err instanceof Error ? err.message : 'No se pudo cambiar el estado'
      );
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, mb: 3 }}>
      <Typography variant="h6" fontWeight={700} gutterBottom>
        Panel de Cooperativa
      </Typography>

      <Tabs
        value={tab}
        onChange={(_e, v: 'productos' | 'pedidos' | 'ventas') => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2 }}
      >
        <Tab label="Productos y stock" value="productos" />
        <Tab label={`Pedidos (${pedidos.length})`} value="pedidos" />
        <Tab label="Panel de ventas" value="ventas" />
      </Tabs>

      {errorPanel && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorPanel}
        </Alert>
      )}

      {tab === 'productos' && (
        <Box>
          <Box
            component="form"
            onSubmit={(e) => void handleCrearProducto(e)}
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr 1fr auto' },
              gap: 1.5,
              mb: 3,
              alignItems: 'center',
            }}
          >
            <TextField
              label="Nombre"
              size="small"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
            <TextField
              label="Precio"
              type="number"
              size="small"
              required
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
            />
            <TextField
              label="Stock"
              type="number"
              size="small"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
            <TextField
              label="Categoría"
              size="small"
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
            />
            <Button type="submit" variant="contained">
              Agregar
            </Button>
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Producto</TableCell>
                  <TableCell>Precio</TableCell>
                  <TableCell>Stock</TableCell>
                  <TableCell align="right">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {productos.map((prod) => (
                  <TableRow key={prod.id}>
                    <TableCell>{prod.nombre}</TableCell>
                    <TableCell>{formateadorPesos.format(prod.precio)}</TableCell>
                    <TableCell>{prod.stock}</TableCell>
                    <TableCell align="right">
                      <Box
                        sx={{
                          display: 'flex',
                          gap: 0.5,
                          justifyContent: 'flex-end',
                          flexWrap: 'wrap',
                        }}
                      >
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => void handleSumarStock(prod, -1)}
                        >
                          -1
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => void handleSumarStock(prod, 1)}
                        >
                          +1
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          onClick={() => void handleEliminarProducto(prod.id)}
                        >
                          Eliminar
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {tab === 'pedidos' && (() => {
        const cantidadPendientes = pedidos.filter(
          (p) => p.estado === 'pendiente'
        ).length;
        const cantidadPreparados = pedidos.filter(
          (p) => p.estado === 'preparado'
        ).length;
        const pedidosVisibles =
          ordenPedidos === 'estado' && filtroEstado !== 'todos'
            ? pedidos.filter((p) => p.estado === filtroEstado)
            : pedidos;

        return (
          <Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1.5,
                mb: 2,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: 1,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}
              >
                <Button
                  size="small"
                  variant={filtroPedidos === 'hoy' ? 'contained' : 'outlined'}
                  onClick={() => setFiltroPedidos('hoy')}
                >
                  Pedidos de hoy
                </Button>
                <Button
                  size="small"
                  variant={filtroPedidos === 'todos' ? 'contained' : 'outlined'}
                  onClick={() => setFiltroPedidos('todos')}
                >
                  Todos
                </Button>
                <FormControl size="small" sx={{ minWidth: 165 }}>
                  <InputLabel id="orden-pedidos-label">Ordenar por</InputLabel>
                  <Select
                    labelId="orden-pedidos-label"
                    label="Ordenar por"
                    value={ordenPedidos}
                    onChange={(e) => {
                      const nuevoOrden = e.target.value as
                        | 'estado'
                        | 'recientes';
                      setOrdenPedidos(nuevoOrden);
                      if (nuevoOrden !== 'estado') {
                        setFiltroEstado('todos');
                      }
                    }}
                  >
                    <MenuItem value="estado">Por estado</MenuItem>
                    <MenuItem value="recientes">Más recientes</MenuItem>
                  </Select>
                </FormControl>
                {ordenPedidos === 'estado' && (
                  <FormControl size="small" sx={{ minWidth: 165 }}>
                    <InputLabel id="filtro-estado-pedidos-label">
                      Estado
                    </InputLabel>
                    <Select
                      labelId="filtro-estado-pedidos-label"
                      label="Estado"
                      value={filtroEstado}
                      onChange={(e) =>
                        setFiltroEstado(
                          e.target.value as 'todos' | EstadoPedido
                        )
                      }
                    >
                      <MenuItem value="todos">Todos los estados</MenuItem>
                      <MenuItem value="pendiente">Pendiente</MenuItem>
                      <MenuItem value="preparado">Preparado</MenuItem>
                      <MenuItem value="entregado">Entregado</MenuItem>
                      <MenuItem value="cancelado">Cancelado</MenuItem>
                    </Select>
                  </FormControl>
                )}
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip
                  size="small"
                  color="warning"
                  label={`Pendientes: ${cantidadPendientes}`}
                />
                <Chip
                  size="small"
                  color="info"
                  label={`Preparados: ${cantidadPreparados}`}
                />
              </Box>
            </Box>

            {pedidosVisibles.length === 0 ? (
              <Typography color="text.secondary" sx={{ py: 2 }}>
                {pedidos.length > 0
                  ? 'No hay pedidos con el estado seleccionado.'
                  : filtroPedidos === 'hoy'
                    ? 'No hay pedidos registrados en el día de hoy.'
                    : 'No hay pedidos registrados.'}
              </Typography>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Creación del pedido</TableCell>
                      <TableCell>Última modificación</TableCell>
                      <TableCell>Comprador</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell align="right">Cambiar estado</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pedidosVisibles.map((pedido) => (
                      <TableRow key={pedido.id}>
                        <TableCell>
                          {formatearFechaHoraPedido(pedido.fechaCreacion)}
                        </TableCell>
                        <TableCell>
                          {formatearFechaHoraPedido(pedido.fechaModificacion)}
                        </TableCell>
                        <TableCell>{pedido.compradorNombre}</TableCell>
                        <TableCell>
                          {formateadorPesos.format(pedido.total)}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={pedido.estado}
                            color={COLOR_POR_ESTADO[pedido.estado]}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Box
                            sx={{
                              display: 'flex',
                              gap: 0.5,
                              justifyContent: 'flex-end',
                              flexWrap: 'wrap',
                            }}
                          >
                            {pedido.estado === 'pendiente' && (
                              <Button
                                size="small"
                                variant="contained"
                                color="info"
                                onClick={() =>
                                  void handleCambiarEstado(
                                    pedido.id,
                                    'preparado'
                                  )
                                }
                              >
                                Preparado
                              </Button>
                            )}
                            {pedido.estado === 'preparado' && (
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                onClick={() =>
                                  void handleCambiarEstado(
                                    pedido.id,
                                    'entregado'
                                  )
                                }
                              >
                                Entregado
                              </Button>
                            )}
                            {(pedido.estado === 'pendiente' ||
                              pedido.estado === 'preparado') && (
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() =>
                                  void handleCambiarEstado(
                                    pedido.id,
                                    'cancelado'
                                  )
                                }
                              >
                                Cancelar
                              </Button>
                            )}
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        );
      })()}

      {tab === 'ventas' && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Ventas por producto
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Producto</TableCell>
                    <TableCell align="right">Unidades</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ventas.porProducto.map((fila) => (
                    <TableRow key={fila.productoId}>
                      <TableCell>{fila.nombre}</TableCell>
                      <TableCell align="right">
                        {fila.unidadesVendidas}
                      </TableCell>
                      <TableCell align="right">
                        {formateadorPesos.format(fila.totalVendido)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          <Box>
            <Typography variant="subtitle1" fontWeight={600} gutterBottom>
              Ventas por mes
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Mes</TableCell>
                    <TableCell align="right">Pedidos</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ventas.porMes.map((fila) => (
                    <TableRow key={fila.mes}>
                      <TableCell>{fila.mes}</TableCell>
                      <TableCell align="right">
                        {fila.cantidadPedidos}
                      </TableCell>
                      <TableCell align="right">
                        {formateadorPesos.format(fila.totalVendido)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        </Box>
      )}
    </Paper>
  );
}
