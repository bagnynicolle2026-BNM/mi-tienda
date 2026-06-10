
/*
# Schema: Sistema Web de Ventas Online (Tienda BF)

## Overview
Complete e-commerce schema for an online store inspired by Falabella.
Supports product catalog, shopping cart, orders, payment methods, reviews, and admin management.

## New Tables
1. `profiles` - Extended user data linked to auth.users (name, lastname, dni, phone, address, is_admin)
2. `categorias` - Product categories (gorras, ropa, accesorios, etc.)
3. `marcas` - Product brands (Nike, Adidas, etc.)
4. `productos` - Product catalog with price, stock, image URL, category, brand
5. `variantes` - Product variants (color, size, stock per variant)
6. `carrito` - Shopping cart per user
7. `carrito_detalle` - Cart items (product + quantity)
8. `metodos_pago` - Available payment methods (Yape, Tarjeta Crédito, etc.)
9. `estados_pedido` - Order statuses (Pendiente, Confirmado, Cancelado, etc.)
10. `pedidos` - Orders with total, delivery address, payment method, status
11. `detalle_pedido` - Order line items
12. `resenas` - Product reviews with rating 1-5

## Security
- RLS enabled on ALL tables
- Authenticated users manage their own data
- Admin can read/write everything via is_admin flag in profiles
- Products, categories, brands, methods are publicly readable
- Orders and cart restricted to owner

## Notes
- Passwords stored via Supabase auth (not in profiles)
- is_admin defaults to false; set manually for admins
- EstadosPedido seeded with: Pendiente, Confirmado, Enviado, Entregado, Cancelado
- MetodosPago seeded with: Yape, Tarjeta de Crédito, Tarjeta de Débito, Pago en Efectivo
*/

-- PROFILES (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre text NOT NULL DEFAULT '',
  apellido text NOT NULL DEFAULT '',
  dni char(8) DEFAULT '',
  telefono text DEFAULT '',
  direccion text DEFAULT '',
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
DROP POLICY IF EXISTS "profiles_admin_all" ON profiles;

CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
TO authenticated USING (auth.uid() = id);

-- CATEGORIAS
CREATE TABLE IF NOT EXISTS categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "categorias_public_read" ON categorias;
DROP POLICY IF EXISTS "categorias_admin_write" ON categorias;

CREATE POLICY "categorias_public_read" ON categorias FOR SELECT
TO anon, authenticated USING (true);
CREATE POLICY "categorias_admin_insert" ON categorias FOR INSERT
TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "categorias_admin_update" ON categorias FOR UPDATE
TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "categorias_admin_delete" ON categorias FOR DELETE
TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- MARCAS
CREATE TABLE IF NOT EXISTS marcas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE marcas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "marcas_public_read" ON marcas;
DROP POLICY IF EXISTS "marcas_admin_insert" ON marcas;
DROP POLICY IF EXISTS "marcas_admin_update" ON marcas;
DROP POLICY IF EXISTS "marcas_admin_delete" ON marcas;

CREATE POLICY "marcas_public_read" ON marcas FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "marcas_admin_insert" ON marcas FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "marcas_admin_update" ON marcas FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "marcas_admin_delete" ON marcas FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- PRODUCTOS
CREATE TABLE IF NOT EXISTS productos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  descripcion text DEFAULT '',
  precio decimal(10,2) NOT NULL,
  descuento decimal(5,2) DEFAULT 0,
  stock integer NOT NULL DEFAULT 0,
  imagen text DEFAULT '',
  categoria_id uuid NOT NULL REFERENCES categorias(id) ON DELETE RESTRICT,
  marca_id uuid NOT NULL REFERENCES marcas(id) ON DELETE RESTRICT,
  activo boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "productos_public_read" ON productos;
DROP POLICY IF EXISTS "productos_admin_insert" ON productos;
DROP POLICY IF EXISTS "productos_admin_update" ON productos;
DROP POLICY IF EXISTS "productos_admin_delete" ON productos;

CREATE POLICY "productos_public_read" ON productos FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "productos_admin_insert" ON productos FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "productos_admin_update" ON productos FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "productos_admin_delete" ON productos FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- VARIANTES
CREATE TABLE IF NOT EXISTS variantes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  producto_id uuid NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  color text DEFAULT '',
  talla text DEFAULT '',
  stock integer NOT NULL DEFAULT 0
);

ALTER TABLE variantes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "variantes_public_read" ON variantes;
DROP POLICY IF EXISTS "variantes_admin_insert" ON variantes;
DROP POLICY IF EXISTS "variantes_admin_update" ON variantes;
DROP POLICY IF EXISTS "variantes_admin_delete" ON variantes;

CREATE POLICY "variantes_public_read" ON variantes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "variantes_admin_insert" ON variantes FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "variantes_admin_update" ON variantes FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "variantes_admin_delete" ON variantes FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- METODOS_PAGO
CREATE TABLE IF NOT EXISTS metodos_pago (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  codigo text NOT NULL UNIQUE,
  activo boolean NOT NULL DEFAULT true
);

ALTER TABLE metodos_pago ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "metodos_pago_public_read" ON metodos_pago;
DROP POLICY IF EXISTS "metodos_pago_admin_insert" ON metodos_pago;
DROP POLICY IF EXISTS "metodos_pago_admin_update" ON metodos_pago;
DROP POLICY IF EXISTS "metodos_pago_admin_delete" ON metodos_pago;

CREATE POLICY "metodos_pago_public_read" ON metodos_pago FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "metodos_pago_admin_insert" ON metodos_pago FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "metodos_pago_admin_update" ON metodos_pago FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "metodos_pago_admin_delete" ON metodos_pago FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- ESTADOS_PEDIDO
CREATE TABLE IF NOT EXISTS estados_pedido (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL UNIQUE,
  color text DEFAULT 'gray'
);

ALTER TABLE estados_pedido ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "estados_pedido_public_read" ON estados_pedido;
DROP POLICY IF EXISTS "estados_pedido_admin_insert" ON estados_pedido;
DROP POLICY IF EXISTS "estados_pedido_admin_update" ON estados_pedido;
DROP POLICY IF EXISTS "estados_pedido_admin_delete" ON estados_pedido;

CREATE POLICY "estados_pedido_public_read" ON estados_pedido FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "estados_pedido_admin_insert" ON estados_pedido FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "estados_pedido_admin_update" ON estados_pedido FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "estados_pedido_admin_delete" ON estados_pedido FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- CARRITO
CREATE TABLE IF NOT EXISTS carrito (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(usuario_id)
);

ALTER TABLE carrito ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "carrito_select_own" ON carrito;
DROP POLICY IF EXISTS "carrito_insert_own" ON carrito;
DROP POLICY IF EXISTS "carrito_update_own" ON carrito;
DROP POLICY IF EXISTS "carrito_delete_own" ON carrito;

CREATE POLICY "carrito_select_own" ON carrito FOR SELECT TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "carrito_insert_own" ON carrito FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "carrito_update_own" ON carrito FOR UPDATE TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "carrito_delete_own" ON carrito FOR DELETE TO authenticated USING (auth.uid() = usuario_id);

-- CARRITO_DETALLE
CREATE TABLE IF NOT EXISTS carrito_detalle (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  carrito_id uuid NOT NULL REFERENCES carrito(id) ON DELETE CASCADE,
  producto_id uuid NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  cantidad integer NOT NULL DEFAULT 1,
  UNIQUE(carrito_id, producto_id)
);

ALTER TABLE carrito_detalle ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "carrito_detalle_select_own" ON carrito_detalle;
DROP POLICY IF EXISTS "carrito_detalle_insert_own" ON carrito_detalle;
DROP POLICY IF EXISTS "carrito_detalle_update_own" ON carrito_detalle;
DROP POLICY IF EXISTS "carrito_detalle_delete_own" ON carrito_detalle;

CREATE POLICY "carrito_detalle_select_own" ON carrito_detalle FOR SELECT
TO authenticated USING (EXISTS (SELECT 1 FROM carrito WHERE carrito.id = carrito_detalle.carrito_id AND carrito.usuario_id = auth.uid()));
CREATE POLICY "carrito_detalle_insert_own" ON carrito_detalle FOR INSERT
TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM carrito WHERE carrito.id = carrito_detalle.carrito_id AND carrito.usuario_id = auth.uid()));
CREATE POLICY "carrito_detalle_update_own" ON carrito_detalle FOR UPDATE
TO authenticated USING (EXISTS (SELECT 1 FROM carrito WHERE carrito.id = carrito_detalle.carrito_id AND carrito.usuario_id = auth.uid()));
CREATE POLICY "carrito_detalle_delete_own" ON carrito_detalle FOR DELETE
TO authenticated USING (EXISTS (SELECT 1 FROM carrito WHERE carrito.id = carrito_detalle.carrito_id AND carrito.usuario_id = auth.uid()));

-- PEDIDOS
CREATE TABLE IF NOT EXISTS pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE RESTRICT,
  fecha timestamptz NOT NULL DEFAULT now(),
  total decimal(10,2) NOT NULL,
  metodo_pago_id uuid NOT NULL REFERENCES metodos_pago(id),
  estado_pedido_id uuid NOT NULL REFERENCES estados_pedido(id),
  direccion_entrega text NOT NULL,
  metodo_entrega text DEFAULT 'Retiro en tienda',
  costo_envio decimal(10,2) DEFAULT 0,
  descuento decimal(10,2) DEFAULT 0,
  notas text DEFAULT '',
  datos_pago jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "pedidos_select_own" ON pedidos;
DROP POLICY IF EXISTS "pedidos_insert_own" ON pedidos;
DROP POLICY IF EXISTS "pedidos_update_own" ON pedidos;
DROP POLICY IF EXISTS "pedidos_select_admin" ON pedidos;
DROP POLICY IF EXISTS "pedidos_update_admin" ON pedidos;

CREATE POLICY "pedidos_select_own" ON pedidos FOR SELECT
TO authenticated USING (auth.uid() = usuario_id OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "pedidos_insert_own" ON pedidos FOR INSERT
TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "pedidos_update_own" ON pedidos FOR UPDATE
TO authenticated USING (auth.uid() = usuario_id OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "pedidos_delete_own" ON pedidos FOR DELETE
TO authenticated USING (auth.uid() = usuario_id OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- DETALLE_PEDIDO
CREATE TABLE IF NOT EXISTS detalle_pedido (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id uuid NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id uuid NOT NULL REFERENCES productos(id),
  cantidad integer NOT NULL,
  precio_unitario decimal(10,2) NOT NULL
);

ALTER TABLE detalle_pedido ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "detalle_pedido_select_own" ON detalle_pedido;
DROP POLICY IF EXISTS "detalle_pedido_insert_own" ON detalle_pedido;
DROP POLICY IF EXISTS "detalle_pedido_update_admin" ON detalle_pedido;
DROP POLICY IF EXISTS "detalle_pedido_delete_cascade" ON detalle_pedido;

CREATE POLICY "detalle_pedido_select_own" ON detalle_pedido FOR SELECT
TO authenticated USING (EXISTS (SELECT 1 FROM pedidos WHERE pedidos.id = detalle_pedido.pedido_id AND (pedidos.usuario_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true))));
CREATE POLICY "detalle_pedido_insert_own" ON detalle_pedido FOR INSERT
TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM pedidos WHERE pedidos.id = detalle_pedido.pedido_id AND pedidos.usuario_id = auth.uid()));
CREATE POLICY "detalle_pedido_update_admin" ON detalle_pedido FOR UPDATE
TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));
CREATE POLICY "detalle_pedido_delete_cascade" ON detalle_pedido FOR DELETE
TO authenticated USING (EXISTS (SELECT 1 FROM pedidos WHERE pedidos.id = detalle_pedido.pedido_id AND (pedidos.usuario_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true))));

-- RESENAS
CREATE TABLE IF NOT EXISTS resenas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  producto_id uuid NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
  comentario text DEFAULT '',
  puntuacion integer NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  fecha timestamptz DEFAULT now(),
  UNIQUE(usuario_id, producto_id)
);

ALTER TABLE resenas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "resenas_public_read" ON resenas;
DROP POLICY IF EXISTS "resenas_insert_own" ON resenas;
DROP POLICY IF EXISTS "resenas_update_own" ON resenas;
DROP POLICY IF EXISTS "resenas_delete_own" ON resenas;

CREATE POLICY "resenas_public_read" ON resenas FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "resenas_insert_own" ON resenas FOR INSERT TO authenticated WITH CHECK (auth.uid() = usuario_id);
CREATE POLICY "resenas_update_own" ON resenas FOR UPDATE TO authenticated USING (auth.uid() = usuario_id);
CREATE POLICY "resenas_delete_own" ON resenas FOR DELETE TO authenticated USING (auth.uid() = usuario_id OR EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.is_admin = true));

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_productos_marca ON productos(marca_id);
CREATE INDEX IF NOT EXISTS idx_carrito_usuario ON carrito(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_usuario ON pedidos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_pedidos_estado ON pedidos(estado_pedido_id);
CREATE INDEX IF NOT EXISTS idx_detalle_pedido_pedido ON detalle_pedido(pedido_id);
CREATE INDEX IF NOT EXISTS idx_resenas_producto ON resenas(producto_id);

-- SEED: Estados del Pedido
INSERT INTO estados_pedido (nombre, color) VALUES
  ('Pendiente', 'yellow'),
  ('Confirmado', 'blue'),
  ('Enviado', 'purple'),
  ('Entregado', 'green'),
  ('Cancelado', 'red')
ON CONFLICT (nombre) DO NOTHING;

-- SEED: Metodos de Pago
INSERT INTO metodos_pago (nombre, codigo) VALUES
  ('Yape', 'yape'),
  ('Tarjeta de Crédito', 'tarjeta_credito'),
  ('Tarjeta de Débito', 'tarjeta_debito'),
  ('Pago en Efectivo', 'efectivo')
ON CONFLICT (codigo) DO NOTHING;

-- SEED: Categorias
INSERT INTO categorias (nombre, slug) VALUES
  ('Gorras', 'gorras'),
  ('Ropa', 'ropa'),
  ('Accesorios', 'accesorios'),
  ('Lifestyle', 'lifestyle'),
  ('Novedades', 'novedades'),
  ('Exclusivos', 'exclusivos')
ON CONFLICT (slug) DO NOTHING;

-- SEED: Marcas
INSERT INTO marcas (nombre) VALUES
  ('Nike'), ('Adidas'), ('Puma'), ('New Balance'), ('Under Armour'), ('Reebok')
ON CONFLICT DO NOTHING;
