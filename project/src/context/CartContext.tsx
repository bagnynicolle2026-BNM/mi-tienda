import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { CarritoItem, Producto } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CarritoItem[];
  loading: boolean;
  addItem: (producto: Producto, cantidad?: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  updateQuantity: (itemId: string, cantidad: number) => Promise<void>;
  clearCart: () => Promise<void>;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CarritoItem[]>([]);
  const [carritoId, setCarritoId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) { setItems([]); setCarritoId(null); return; }
    setLoading(true);
    try {
      let { data: carrito } = await supabase
        .from('carrito')
        .select('id')
        .eq('usuario_id', user.id)
        .maybeSingle();

      if (!carrito) {
        const { data: newCarrito } = await supabase
          .from('carrito')
          .insert({ usuario_id: user.id })
          .select('id')
          .single();
        carrito = newCarrito;
      }

      if (!carrito) return;
      setCarritoId(carrito.id);

      const { data: details } = await supabase
        .from('carrito_detalle')
        .select('*, productos(*, categorias(*), marcas(*))')
        .eq('carrito_id', carrito.id);

      setItems((details as CarritoItem[]) || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const addItem = async (producto: Producto, cantidad = 1) => {
    if (!user || !carritoId) return;
    const existing = items.find(i => i.producto_id === producto.id);
    if (existing) {
      await updateQuantity(existing.id, existing.cantidad + cantidad);
    } else {
      await supabase.from('carrito_detalle').insert({
        carrito_id: carritoId,
        producto_id: producto.id,
        cantidad,
      });
      await fetchCart();
    }
  };

  const removeItem = async (itemId: string) => {
    await supabase.from('carrito_detalle').delete().eq('id', itemId);
    setItems(prev => prev.filter(i => i.id !== itemId));
  };

  const updateQuantity = async (itemId: string, cantidad: number) => {
    if (cantidad < 1) { await removeItem(itemId); return; }
    await supabase.from('carrito_detalle').update({ cantidad }).eq('id', itemId);
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, cantidad } : i));
  };

  const clearCart = async () => {
    if (!carritoId) return;
    await supabase.from('carrito_detalle').delete().eq('carrito_id', carritoId);
    setItems([]);
  };

  const totalItems = items.reduce((sum, i) => sum + i.cantidad, 0);
  const subtotal = items.reduce((sum, i) => {
    const precio = i.productos?.precio || 0;
    const descuento = i.productos?.descuento || 0;
    return sum + (precio - (precio * descuento / 100)) * i.cantidad;
  }, 0);

  return (
    <CartContext.Provider value={{ items, loading, addItem, removeItem, updateQuantity, clearCart, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
