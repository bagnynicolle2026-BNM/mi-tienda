import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Tag } from 'lucide-react';
import { Producto } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface Props {
  producto: Producto;
}

export default function ProductCard({ producto }: Props) {
  const { addItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const precioFinal = producto.precio - (producto.precio * (producto.descuento || 0) / 100);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    await addItem(producto);
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col">
      <Link to={`/producto/${producto.id}`} className="block relative overflow-hidden bg-gray-50 aspect-square">
        {producto.imagen ? (
          <img
            src={producto.imagen}
            alt={producto.nombre}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ShoppingCart size={48} />
          </div>
        )}
        {producto.descuento > 0 && (
          <div className="absolute top-2 left-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
            <Tag size={10} /> -{producto.descuento}%
          </div>
        )}
        {producto.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-white text-gray-800 text-sm font-bold px-4 py-2 rounded-full">Agotado</span>
          </div>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-1 text-xs text-gray-400 mb-1">
          <span className="bg-gray-100 px-2 py-0.5 rounded-full">{producto.categorias?.nombre}</span>
          <span className="bg-gray-100 px-2 py-0.5 rounded-full">{producto.marcas?.nombre}</span>
        </div>

        <Link to={`/producto/${producto.id}`} className="font-semibold text-slate-800 text-sm leading-tight mb-2 hover:text-red-600 transition line-clamp-2 flex-1">
          {producto.nombre}
        </Link>

        <div className="flex items-center gap-1 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={12} className={`${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
          ))}
          <span className="text-xs text-gray-400">(12)</span>
        </div>

        <div className="flex items-center justify-between mt-auto">
          <div>
            {producto.descuento > 0 && (
              <span className="text-xs text-gray-400 line-through block">S/. {producto.precio.toFixed(2)}</span>
            )}
            <span className="text-lg font-bold text-slate-900">S/. {precioFinal.toFixed(2)}</span>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={adding || producto.stock === 0}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              added
                ? 'bg-green-500 text-white'
                : adding
                ? 'bg-gray-200 text-gray-500 cursor-wait'
                : producto.stock === 0
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700 active:scale-95'
            }`}
          >
            <ShoppingCart size={15} />
            <span className="hidden sm:inline">{added ? 'Agregado' : 'Agregar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
