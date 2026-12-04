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
