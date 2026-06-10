export interface Profile {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  direccion: string;
  is_admin: boolean;
  created_at: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
  created_at: string;
}

export interface Marca {
  id: string;
  nombre: string;
  created_at: string;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  descuento: number;
  stock: number;
  imagen: string;
  categoria_id: string;
  marca_id: string;
  activo: boolean;
  created_at: string;
  categorias?: Categoria;
  marcas?: Marca;
}

export interface Variante {
  id: string;
  producto_id: string;
  color: string;
  talla: string;
  stock: number;
}

export interface MetodoPago {
  id: string;
  nombre: string;
  codigo: string;
  activo: boolean;
}

export interface EstadoPedido {
  id: string;
  nombre: string;
  color: string;
}

export interface Pedido {
  id: string;
  usuario_id: string;
  fecha: string;
  total: number;
  metodo_pago_id: string;
  estado_pedido_id: string;
  direccion_entrega: string;
  metodo_entrega: string;
  costo_envio: number;
  descuento: number;
  notas: string;
  datos_pago: Record<string, unknown>;
  created_at: string;
  metodos_pago?: MetodoPago;
  estados_pedido?: EstadoPedido;
  profiles?: Profile;
  detalle_pedido?: DetallePedido[];
}

export interface DetallePedido {
  id: string;
  pedido_id: string;
  producto_id: string;
  cantidad: number;
  precio_unitario: number;
  productos?: Producto;
}

export interface Resena {
  id: string;
  usuario_id: string;
  producto_id: string;
  comentario: string;
  puntuacion: number;
  fecha: string;
  profiles?: Profile;
}

export interface CarritoItem {
  id: string;
  carrito_id: string;
  producto_id: string;
  cantidad: number;
  productos: Producto;
}
