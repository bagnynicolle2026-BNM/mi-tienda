import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TruckIcon, ShieldCheck, RefreshCcw, Headphones, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producto, Categoria } from '../types';
import ProductCard from '../components/ProductCard';

const banners = [
  {
    title: 'Nueva Coleccion 2025',
    subtitle: 'Descubre las ultimas tendencias en moda y accesorios',
    cta: 'Explorar Ahora',
    bg: 'from-slate-900 to-slate-700',
    accent: 'text-red-400',
    image: 'https://images.pexels.com/photos/934070/pexels-photo-934070.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750',
  },
  {
    title: 'Gorras & Caps',
    subtitle: 'Las mejores marcas: Nike, Adidas, New Balance y mas',
    cta: 'Ver Gorras',
    link: '/productos?categoria=gorras',
    bg: 'from-red-900 to-red-700',
    accent: 'text-yellow-300',
    image: 'https://images.pexels.com/photos/1124465/pexels-photo-1124465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750',
  },
  {
    title: 'Hasta 40% OFF',
    subtitle: 'Ofertas especiales en ropa y accesorios seleccionados',
    cta: 'Ver Ofertas',
    bg: 'from-blue-900 to-blue-700',
    accent: 'text-green-300',
    image: 'https://images.pexels.com/photos/5698856/pexels-photo-5698856.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750',
  },
];

const features = [
  { icon: TruckIcon, title: 'Envio Rapido', desc: 'Entrega en 24-48h en Piura' },
  { icon: ShieldCheck, title: 'Compra Segura', desc: 'Pagos encriptados con SSL' },
  { icon: RefreshCcw, title: 'Devoluciones', desc: '30 dias sin preguntas' },
  { icon: Headphones, title: 'Soporte 24/7', desc: 'Atencion al cliente siempre' },
];

export default function Home() {
  const [currentBanner, setCurrentBanner] = useState(0);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setCurrentBanner(p => (p + 1) % banners.length), 5000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: prods }, { data: cats }] = await Promise.all([
        supabase.from('productos').select('*, categorias(*), marcas(*)').eq('activo', true).order('created_at', { ascending: false }).limit(8),
        supabase.from('categorias').select('*').limit(6),
      ]);
      setProductos(prods || []);
      setCategorias(cats || []);
      setLoading(false);
    };
    fetchData();
  }, []);

  const banner = banners[currentBanner];

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <section className="relative h-[480px] sm:h-[540px] overflow-hidden">
        <div
          className={`absolute inset-0 bg-gradient-to-r ${banner.bg} transition-all duration-700`}
        >
          <img
            src={banner.image}
            alt="Banner"
            className="w-full h-full object-cover mix-blend-overlay opacity-50"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center">
          <div className="max-w-xl">
            <span className={`text-sm font-semibold tracking-widest uppercase ${banner.accent} mb-2 block`}>
              TiendaBF 2025
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight mb-4">
              {banner.title}
            </h1>
            <p className="text-lg text-gray-200 mb-6">{banner.subtitle}</p>
            <Link
              to={banners[currentBanner].link || '/productos'}
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-full transition-all hover:gap-3 shadow-lg hover:shadow-red-500/30"
            >
              {banner.cta} <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        {/* Banner controls */}
        <button
          onClick={() => setCurrentBanner(p => (p - 1 + banners.length) % banners.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition backdrop-blur-sm"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={() => setCurrentBanner(p => (p + 1) % banners.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition backdrop-blur-sm"
        >
          <ChevronRight size={20} />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentBanner(i)}
              className={`rounded-full transition-all ${i === currentBanner ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/50'}`}
            />
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map(f => (
            <div key={f.title} className="flex items-center gap-3 p-3">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center shrink-0">
                <f.icon size={20} className="text-red-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-800">{f.title}</p>
                <p className="text-xs text-gray-500">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categorias.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Categorias</h2>
            <Link to="/productos" className="text-red-600 text-sm font-medium hover:underline flex items-center gap-1">
              Ver todo <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {categorias.map(cat => (
              <Link
                key={cat.id}
                to={`/productos?categoria=${cat.slug}`}
                className="group flex flex-col items-center gap-2 p-4 bg-white rounded-2xl border border-gray-100 hover:border-red-200 hover:shadow-md transition-all"
              >
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-xl group-hover:bg-red-100 transition">
                  {cat.slug === 'gorras' ? '🧢' : cat.slug === 'ropa' ? '👕' : cat.slug === 'accesorios' ? '👜' : cat.slug === 'lifestyle' ? '✨' : cat.slug === 'novedades' ? '🆕' : '⭐'}
                </div>
                <span className="text-xs font-medium text-slate-700 text-center">{cat.nombre}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Productos Destacados</h2>
          <Link to="/productos" className="text-red-600 text-sm font-medium hover:underline flex items-center gap-1">
            Ver todos <ArrowRight size={14} />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : productos.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {productos.map(p => <ProductCard key={p.id} producto={p} />)}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg font-medium">Aun no hay productos</p>
            <p className="text-sm mt-1">El administrador puede agregar productos desde el panel.</p>
          </div>
        )}
      </section>

      {/* Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <div className="bg-gradient-to-r from-slate-900 to-slate-700 rounded-3xl p-8 sm:p-12 flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden relative">
          <div className="absolute inset-0 opacity-10" style={{backgroundImage: 'radial-gradient(circle at 30% 50%, #ef4444 0%, transparent 60%), radial-gradient(circle at 70% 30%, #3b82f6 0%, transparent 60%)'}} />
          <div className="relative">
            <span className="text-red-400 text-sm font-semibold tracking-widest uppercase">Oferta Especial</span>
            <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">Registrate y Obtener 10% OFF</h3>
            <p className="text-gray-300 mt-2">En tu primera compra. Usa el codigo: <span className="text-yellow-400 font-bold">BIENVENIDO10</span></p>
          </div>
          <Link to="/registro" className="relative shrink-0 bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3 rounded-full transition shadow-xl">
            Crear Cuenta
          </Link>
        </div>
      </section>
    </div>
  );
}
