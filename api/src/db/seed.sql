INSERT INTO cooperativas (id, nombre, cuit, email, telefono, ubicacion, activa)
VALUES
  (
    '550e8400-e29b-41d4-a716-446655440000',
    'Cooperativa Valle Andino',
    '30-12345678-9',
    'contacto@valleandino.org',
    '+54 387 400-1122',
    'Salta',
    TRUE
  ),
  (
    '660e8400-e29b-41d4-a716-446655440001',
    'Cooperativa Quebrada Viva',
    '30-98765432-1',
    'hola@quebradaviva.org',
    '+54 388 400-3344',
    'Jujuy',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO productos (id, cooperativa_id, nombre, descripcion, precio, stock, categoria, activo)
VALUES
  (
    '7c9e6679-7425-40de-944b-e07fc1f90ae1',
    '550e8400-e29b-41d4-a716-446655440000',
    'Quinoa Orgánica',
    'Quinoa blanca lavada de altura, bolsa de 1 kg.',
    1500.50,
    25,
    'Granos',
    TRUE
  ),
  (
    '7c9e6679-7425-40de-944b-e07fc1f90ae2',
    '550e8400-e29b-41d4-a716-446655440000',
    'Miel de Altura',
    'Miel pura multifloral de los valles calchaquíes, frasco de 500 g.',
    2300.00,
    0,
    'Almacén',
    TRUE
  ),
  (
    '7c9e6679-7425-40de-944b-e07fc1f90ae3',
    '550e8400-e29b-41d4-a716-446655440000',
    'Pimentón de Cachi',
    'Pimentón dulce molido artesanal, paquete de 250 g.',
    1850.00,
    18,
    'Especias',
    TRUE
  ),
  (
    '7c9e6679-7425-40de-944b-e07fc1f90ae4',
    '550e8400-e29b-41d4-a716-446655440000',
    'Dulce de Cayote',
    'Dulce regional con nueces peladas, frasco de 450 g.',
    2900.00,
    12,
    'Dulces',
    TRUE
  ),
  (
    '7c9e6679-7425-40de-944b-e07fc1f90ae5',
    '550e8400-e29b-41d4-a716-446655440000',
    'Maíz Morado',
    'Grano seco seleccionado para api o chicha, bolsa de 1 kg.',
    1400.00,
    30,
    'Granos',
    TRUE
  ),
  (
    '7c9e6679-7425-40de-944b-e07fc1f90ae6',
    '660e8400-e29b-41d4-a716-446655440001',
    'Papa Andina',
    'Variedad collareja de la quebrada, bolsa de 2 kg.',
    2100.00,
    40,
    'Verduras',
    TRUE
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO pedidos (
  id, cooperativa_id, comprador_nombre, comprador_email, estado, total, fecha_creacion, fecha_modificacion
)
VALUES
  (
    'a1000000-0000-4000-8000-000000000001',
    '550e8400-e29b-41d4-a716-446655440000',
    'Lucía Gómez',
    'lucia@ejemplo.com',
    'entregado',
    2800.00,
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '08:30') AT TIME ZONE 'America/Argentina/Buenos_Aires',
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '09:10') AT TIME ZONE 'America/Argentina/Buenos_Aires'
  ),
  (
    'a1000000-0000-4000-8000-000000000002',
    '550e8400-e29b-41d4-a716-446655440000',
    'Carlos Ruiz',
    'carlos@ejemplo.com',
    'pendiente',
    6600.00,
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '11:15') AT TIME ZONE 'America/Argentina/Buenos_Aires',
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '11:15') AT TIME ZONE 'America/Argentina/Buenos_Aires'
  ),
  (
    'a1000000-0000-4000-8000-000000000003',
    '550e8400-e29b-41d4-a716-446655440000',
    'Sofía Díaz',
    'sofia@ejemplo.com',
    'cancelado',
    1500.50,
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '08:10') AT TIME ZONE 'America/Argentina/Buenos_Aires',
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '08:45') AT TIME ZONE 'America/Argentina/Buenos_Aires'
  ),
  (
    'a1000000-0000-4000-8000-000000000004',
    '550e8400-e29b-41d4-a716-446655440000',
    'Martín Sosa',
    'martin@ejemplo.com',
    'preparado',
    4501.50,
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '10:00') AT TIME ZONE 'America/Argentina/Buenos_Aires',
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '10:30') AT TIME ZONE 'America/Argentina/Buenos_Aires'
  ),
  (
    'a1000000-0000-4000-8000-000000000005',
    '550e8400-e29b-41d4-a716-446655440000',
    'Ana Pérez',
    'ana@ejemplo.com',
    'pendiente',
    3700.00,
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '09:20') AT TIME ZONE 'America/Argentina/Buenos_Aires',
    ((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date + TIME '09:20') AT TIME ZONE 'America/Argentina/Buenos_Aires'
  ),
  (
    'a1000000-0000-4000-8000-000000000006',
    '550e8400-e29b-41d4-a716-446655440000',
    'Elena Torres',
    'elena@ejemplo.com',
    'entregado',
    12600.00,
    (((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date - 1) + TIME '16:40') AT TIME ZONE 'America/Argentina/Buenos_Aires',
    (((NOW() AT TIME ZONE 'America/Argentina/Buenos_Aires')::date - 1) + TIME '17:20') AT TIME ZONE 'America/Argentina/Buenos_Aires'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO items_pedido (
  id, pedido_id, producto_id, cooperativa_id, cantidad, precio_unitario, descuento
)
VALUES
  (
    'b1000000-0000-4000-8000-000000000001',
    'a1000000-0000-4000-8000-000000000001',
    '7c9e6679-7425-40de-944b-e07fc1f90ae5',
    '550e8400-e29b-41d4-a716-446655440000',
    2,
    1400.00,
    NULL
  ),
  (
    'b1000000-0000-4000-8000-000000000002',
    'a1000000-0000-4000-8000-000000000002',
    '7c9e6679-7425-40de-944b-e07fc1f90ae4',
    '550e8400-e29b-41d4-a716-446655440000',
    1,
    2900.00,
    NULL
  ),
  (
    'b1000000-0000-4000-8000-000000000003',
    'a1000000-0000-4000-8000-000000000002',
    '7c9e6679-7425-40de-944b-e07fc1f90ae3',
    '550e8400-e29b-41d4-a716-446655440000',
    2,
    1850.00,
    NULL
  ),
  (
    'b1000000-0000-4000-8000-000000000004',
    'a1000000-0000-4000-8000-000000000003',
    '7c9e6679-7425-40de-944b-e07fc1f90ae1',
    '550e8400-e29b-41d4-a716-446655440000',
    1,
    1500.50,
    NULL
  ),
  (
    'b1000000-0000-4000-8000-000000000005',
    'a1000000-0000-4000-8000-000000000004',
    '7c9e6679-7425-40de-944b-e07fc1f90ae1',
    '550e8400-e29b-41d4-a716-446655440000',
    3,
    1500.50,
    NULL
  ),
  (
    'b1000000-0000-4000-8000-000000000006',
    'a1000000-0000-4000-8000-000000000005',
    '7c9e6679-7425-40de-944b-e07fc1f90ae3',
    '550e8400-e29b-41d4-a716-446655440000',
    2,
    1850.00,
    NULL
  ),
  (
    'b1000000-0000-4000-8000-000000000007',
    'a1000000-0000-4000-8000-000000000006',
    '7c9e6679-7425-40de-944b-e07fc1f90ae5',
    '550e8400-e29b-41d4-a716-446655440000',
    10,
    1400.00,
    0.100
  )
ON CONFLICT (id) DO NOTHING;
