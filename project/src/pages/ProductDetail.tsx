import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, Plus, Minus, Tag, Package, Truck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producto, Resena } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { user } = useAuth();
  const [producto, setProducto] = useState<Producto | null>(null);
  const [relacionados, setRelacionados] = useState<Producto[]>([]);
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [loading, setLoading] = useState(true);
  const [cantidad, setCantidad] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [comentario, setComentario] = useState('');
  const [puntuacion, setPuntuacion] = useState(5);
  const [submitingResena, setSubmitingResena] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProducto = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('productos')
        .select('*, categorias(*), marcas(*)')
        .eq('id', id)
        .maybeSingle();

      if (!data) { navigate('/productos'); return; }
      setProducto(data);

      const [{ data: rel }, { data: rev }] = await Promise.all([
        supabase.from('productos').select('*, categorias(*), marcas(*)').eq('categoria_id', data.categoria_id).neq('id', id).limit(4),
        supabase.from('resenas').select('*, profiles(nombre, apellido)').eq('producto_id', id).order('fecha', { ascending: false }),
      ]);
      setRelacionados(rel || []);
      setResenas(rev || []);
      setLoading(false);
    };
    if (id) fetchProducto();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return; }
    if (!producto) return;
    setAdding(true);
    await addItem(producto, cantidad);
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleSubmitResena = async () => {
    if (!user || !producto) return;
    if (!comentario.trim()) return;
    setSubmitingResena(true);
    await supabase.from('resenas').upsert({
      usuario_id: user.id,
      producto_id: producto.id,
      comentario,
      puntuacion,
    });
    const { data } = await supabase.from('resenas').select('*, profiles(nombre, apellido)').eq('producto_id', producto.id).order('fecha', { ascending: false });
    setResenas(data || []);
    setComentario('');
    setSubmitingResena(false);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="aspect-square bg-gray-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-200 rounded w-2/3" />
            <div className="h-8 bg-gray-200 rounded w-1/2" />
            <div className="h-20 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!producto) return null;

  const precioFinal = producto.precio - (producto.precio * (producto.descuento || 0) / 100);
  const avgRating = resenas.length > 0 ? (resenas.reduce((s, r) => s + r.puntuacion, 0) / resenas.length) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-red-600 transition">Inicio</Link>
        <span>/</span>
        <Link to="/productos" className="hover:text-red-600 transition">Productos</Link>
        <span>/</span>
        <Link to={`/productos?categoria=${producto.categorias?.slug}`} className="hover:text-red-600 transition">{producto.categorias?.nombre}</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium line-clamp-1">{producto.nombre}</span>
      </div>

      {/* Main product section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="relative">
          {producto.imagen ? (
            <img src={producto.imagen} alt={producto.nombre} className="w-full rounded-2xl object-cover shadow-lg" />
          ) : (
            <div className="w-full aspect-square bg-gray-100 rounded-2xl flex items-center justify-center text-gray-300">
              <Package size={80} />
            </div>
          )}
          {producto.descuento > 0 && (
            <div className="absolute top-4 left-4 bg-red-600 text-white px-3 py-1.5 rounded-full font-bold flex items-center gap-1.5">
              <Tag size={14} /> -{producto.descuento}% OFF
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex gap-2 mb-3">
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{producto.categorias?.nombre}</span>
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{producto.marcas?.nombre}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">{producto.nombre}</h1>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className={i < Math.round(avgRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
              ))}
            </div>
            <span className="text-sm text-gray-500">{avgRating.toFixed(1)} ({resenas.length} resenas)</span>
          </div>

          {/* Price */}
          <div className="mb-4">
            {producto.descuento > 0 && (
              <span className="text-gray-400 line-through text-lg">S/. {producto.precio.toFixed(2)}</span>
            )}
            <div className="text-3xl font-black text-slate-900">S/. {precioFinal.toFixed(2)}</div>
            {producto.descuento > 0 && (
              <span className="text-green-600 text-sm font-medium">Ahorra S/. {(producto.precio - precioFinal).toFixed(2)}</span>
            )}
          </div>

          {/* Description */}
          {producto.descripcion && (
            <p className="text-gray-600 leading-relaxed mb-6">{producto.descripcion}</p>
          )}

          {/* Stock */}
          <div className="flex items-center gap-2 mb-6">
            <Package size={16} className={producto.stock > 0 ? 'text-green-500' : 'text-red-500'} />
            <span className={`text-sm font-medium ${producto.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {producto.stock > 0 ? `${producto.stock} unidades disponibles` : 'Agotado'}
            </span>
          </div>

          {/* Quantity + Add to cart */}
          {producto.stock > 0 && (
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setCantidad(c => Math.max(1, c - 1))}
                  className="p-3 hover:bg-gray-50 text-slate-600 transition"
                >
                  <Minus size={16} />
                </button>
                <span className="px-4 font-semibold text-slate-800 min-w-[2rem] text-center">{cantidad}</span>
                <button
                  onClick={() => setCantidad(c => Math.min(producto.stock, c + 1))}
                  className="p-3 hover:bg-gray-50 text-slate-600 transition"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-semibold transition-all ${
                  added ? 'bg-green-500 text-white' : 'bg-red-600 hover:bg-red-700 text-white active:scale-95'
                }`}
              >
                <ShoppingCart size={18} />
                {adding ? 'Agregando...' : added ? 'Agregado al Carrito' : 'Agregar al Carrito'}
              </button>
            </div>
          )}

          {/* Shipping info */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Truck size={16} className="text-green-500" /> Envio gratis en pedidos mayores a S/. 150
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Package size={16} className="text-blue-500" /> Entrega estimada: 1-3 dias habiles
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-slate-800 mb-6">Resenas y Opiniones</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Write review */}
          {user && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-slate-800 mb-3">Deja tu Resena</h3>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map(s => (
                  <button key={s} onClick={() => setPuntuacion(s)}>
                    <Star size={24} className={s <= puntuacion ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                placeholder="Cuéntanos tu experiencia con este producto..."
                value={comentario}
                onChange={e => setComentario(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400"
              />
              <button
                onClick={handleSubmitResena}
                disabled={submitingResena || !comentario.trim()}
                className="mt-2 w-full py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
              >
                {submitingResena ? 'Publicando...' : 'Publicar Resena'}
              </button>
            </div>
          )}

          {/* Reviews list */}
          <div className={user ? 'lg:col-span-2' : 'lg:col-span-3'}>
            {resenas.length > 0 ? (
              <div className="space-y-3">
                {resenas.map(r => (
                  <div key={r.id} className="bg-white rounded-2xl border border-gray-100 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="font-medium text-slate-800 text-sm">{r.profiles?.nombre} {r.profiles?.apellido}</span>
                        <div className="flex gap-0.5 mt-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={12} className={i < r.puntuacion ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-gray-400">{new Date(r.fecha).toLocaleDateString('es-PE')}</span>
                    </div>
                    <p className="text-sm text-gray-600">{r.comentario}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 bg-gray-50 rounded-2xl">
                <p className="font-medium">Aun no hay resenas</p>
                {user && <p className="text-sm mt-1">Se el primero en comentar este producto</p>}
                {!user && <Link to="/login" className="text-sm text-red-600 hover:underline mt-1 block">Inicia sesion para dejar una resena</Link>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related products */}
      {relacionados.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-800">Productos Relacionados</h2>
            <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition">
              <ArrowLeft size={14} /> Volver
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relacionados.map(p => <ProductCard key={p.id} producto={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
