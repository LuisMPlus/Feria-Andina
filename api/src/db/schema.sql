CREATE TABLE IF NOT EXISTS cooperativas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(150) NOT NULL,
  cuit VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  telefono VARCHAR(40),
  ubicacion VARCHAR(200) NOT NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_modificacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_eliminacion TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS productos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperativa_id UUID NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  stock INTEGER NOT NULL CHECK (stock >= 0),
  categoria VARCHAR(100) NOT NULL DEFAULT 'General',
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_modificacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_eliminacion TIMESTAMPTZ,
  UNIQUE (id, cooperativa_id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cooperativa_id UUID NOT NULL REFERENCES cooperativas(id) ON DELETE RESTRICT,
  comprador_nombre VARCHAR(150) NOT NULL,
  comprador_email VARCHAR(150) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente', 'preparado', 'entregado', 'cancelado')),
  total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fecha_modificacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (id, cooperativa_id)
);

CREATE TABLE IF NOT EXISTS items_pedido (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL,
  producto_id UUID NOT NULL,
  cooperativa_id UUID NOT NULL,
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario NUMERIC(12, 2) NOT NULL CHECK (precio_unitario >= 0),
  descuento NUMERIC(4, 3) CHECK (descuento >= 0 AND descuento <= 1),
  FOREIGN KEY (pedido_id, cooperativa_id) REFERENCES pedidos(id, cooperativa_id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id, cooperativa_id) REFERENCES productos(id, cooperativa_id) ON DELETE RESTRICT,
  UNIQUE (pedido_id, producto_id)
);

CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'comprador'
    CHECK (rol IN ('comprador', 'cooperativa', 'admin')),
  cooperativa_id UUID REFERENCES cooperativas(id) ON DELETE SET NULL,
  fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
