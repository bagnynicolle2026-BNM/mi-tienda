import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { items, loading, removeItem, updateQuantity, subtotal, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Inicia sesion para ver tu carrito</h2>
        <p className="text-gray-500 mb-6">Necesitas una cuenta para agregar productos al carrito</p>
        <Link to="/login" className="bg-red-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-red-700 transition inline-block">
          Iniciar Sesion
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl h-24 border border-gray-100" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <ShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Tu carrito esta vacio</h2>
        <p className="text-gray-500 mb-6">Agrega productos para comenzar tu compra</p>
        <Link to="/productos" className="bg-red-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-red-700 transition inline-block">
          Explorar Productos
        </Link>
      </div>
    );
  }

  const envio = subtotal >= 150 ? 0 : 15;
  const total = subtotal + envio;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 transition text-slate-600">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-slate-800">Mi Carrito de Compras</h1>
        <span className="bg-red-600 text-white text-sm rounded-full px-2.5 py-0.5 font-semibold">{totalItems}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(item => {
            const precio = item.productos?.precio || 0;
            const descuento = item.productos?.descuento || 0;
            const precioFinal = precio - (precio * descuento / 100);
            const subtotalItem = precioFinal * item.cantidad;

            return (
              <div key={item.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 hover:shadow-md transition">
                <Link to={`/producto/${item.producto_id}`} className="shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-gray-50">
                  {item.productos?.imagen ? (
                    <img src={item.productos.imagen} alt={item.productos.nombre} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      <ShoppingCart size={24} />
                    </div>
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <Link to={`/producto/${item.producto_id}`} className="font-semibold text-slate-800 text-sm hover:text-red-600 transition line-clamp-2">
                    {item.productos?.nombre}
                  </Link>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-400">{item.productos?.categorias?.nombre}</span>
                    <span className="text-xs text-gray-300">•</span>
                    <span className="text-xs text-gray-400">{item.productos?.marcas?.nombre}</span>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.id, item.cantidad - 1)}
                        className="p-1.5 hover:bg-gray-50 text-slate-600 transition"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-sm font-semibold min-w-[1.5rem] text-center">{item.cantidad}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.cantidad + 1)}
                        className="p-1.5 hover:bg-gray-50 text-slate-600 transition"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        {descuento > 0 && (
                          <span className="text-xs text-gray-400 line-through block">S/. {(precio * item.cantidad).toFixed(2)}</span>
                        )}
                        <span className="font-bold text-slate-900">S/. {subtotalItem.toFixed(2)}</span>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          <Link to="/productos" className="flex items-center gap-2 text-sm text-red-600 hover:underline px-2 py-1">
            <ArrowLeft size={14} /> Seguir Comprando
          </Link>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
            <h3 className="font-bold text-slate-800 text-lg mb-4">Resumen del Pedido</h3>

            <div className="space-y-2.5 mb-4">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal ({totalItems} items)</span>
                <span>S/. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Descuentos</span>
                <span className="text-green-600">- S/. 0.00</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Costo de Envio</span>
                <span className={envio === 0 ? 'text-green-600 font-medium' : ''}>
                  {envio === 0 ? 'GRATIS' : `S/. ${envio.toFixed(2)}`}
                </span>
              </div>
              {envio > 0 && (
                <p className="text-xs text-gray-400">Agrega S/. {(150 - subtotal).toFixed(2)} mas para envio gratis</p>
              )}
              <hr className="border-gray-100" />
              <div className="flex justify-between font-bold text-lg text-slate-900">
                <span>Total Final</span>
                <span>S/. {total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition shadow-sm hover:shadow-red-200 active:scale-[0.98]"
            >
              Proceder al Pago
            </button>

            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-400">
              <span>Pagos seguros con</span>
              <span className="font-semibold text-gray-600">Culqi</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
