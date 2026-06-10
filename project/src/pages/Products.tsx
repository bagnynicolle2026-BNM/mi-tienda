import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producto, Categoria, Marca } from '../types';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const categoriaSlug = searchParams.get('categoria') || '';
  const marcaFiltro = searchParams.get('marca') || '';
  const queryBusqueda = searchParams.get('q') || '';
  const [busqueda, setBusqueda] = useState(queryBusqueda);
  const [precioMin, setPrecioMin] = useState('');
  const [precioMax, setPrecioMax] = useState('');
  const [orden, setOrden] = useState('reciente');

  useEffect(() => {
    Promise.all([
      supabase.from('categorias').select('*'),
      supabase.from('marcas').select('*'),
    ]).then(([cats, brds]) => {
      setCategorias(cats.data || []);
      setMarcas(brds.data || []);
    });
  }, []);

  useEffect(() => {
    setBusqueda(queryBusqueda);
  }, [queryBusqueda]);

  useEffect(() => {
    const fetchProductos = async () => {
      setLoading(true);
      let query = supabase
        .from('productos')
        .select('*, categorias(*), marcas(*)')
        .eq('activo', true);

      if (categoriaSlug) {
        const cat = categorias.find(c => c.slug === categoriaSlug);
        if (cat) query = query.eq('categoria_id', cat.id);
      }
      if (marcaFiltro) {
        const marca = marcas.find(m => m.nombre === marcaFiltro);
        if (marca) query = query.eq('marca_id', marca.id);
      }
      if (busqueda) query = query.ilike('nombre', `%${busqueda}%`);
      if (precioMin) query = query.gte('precio', parseFloat(precioMin));
      if (precioMax) query = query.lte('precio', parseFloat(precioMax));

      if (orden === 'reciente') query = query.order('created_at', { ascending: false });
      else if (orden === 'precio_asc') query = query.order('precio', { ascending: true });
      else if (orden === 'precio_desc') query = query.order('precio', { ascending: false });
      else if (orden === 'nombre') query = query.order('nombre', { ascending: true });

      const { data } = await query;
      setProductos(data || []);
      setLoading(false);
    };

    fetchProductos();
  }, [categoriaSlug, marcaFiltro, busqueda, precioMin, precioMax, orden, categorias, marcas]);

  const clearFilters = () => {
    setSearchParams({});
    setBusqueda('');
    setPrecioMin('');
    setPrecioMax('');
  };

  const activeFilters = [categoriaSlug, marcaFiltro, busqueda, precioMin, precioMax].filter(Boolean).length;
  const catActual = categorias.find(c => c.slug === categoriaSlug);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          {catActual ? catActual.nombre : busqueda ? `Resultados para "${busqueda}"` : 'Todos los Productos'}
        </h1>
        {!loading && (
          <p className="text-sm text-gray-500 mt-1">{productos.length} productos encontrados</p>
        )}
      </div>

      <div className="flex gap-6">
        {/* Filters sidebar */}
        <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-64 shrink-0`}>
          <div className="bg-white rounded-2xl border border-gray-100 p-4 sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Filtros</h3>
              {activeFilters > 0 && (
                <button onClick={clearFilters} className="text-xs text-red-600 hover:underline flex items-center gap-1">
                  <X size={12} /> Limpiar ({activeFilters})
                </button>
              )}
            </div>

            {/* Search */}
            <div className="mb-4">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Buscar</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Nombre del producto..."
                  value={busqueda}
                  onChange={e => setBusqueda(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl pl-3 pr-8 py-2 text-sm focus:outline-none focus:border-red-400 focus:ring-1 focus:ring-red-400"
                />
                <Search size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            {/* Categorias */}
            <div className="mb-4">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Categoria</label>
              <div className="space-y-1">
                <button
                  onClick={() => { const p = new URLSearchParams(searchParams); p.delete('categoria'); setSearchParams(p); }}
                  className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition ${!categoriaSlug ? 'bg-red-50 text-red-600 font-medium' : 'text-slate-600 hover:bg-gray-50'}`}
                >
                  Todas
                </button>
                {categorias.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => { const p = new URLSearchParams(searchParams); p.set('categoria', cat.slug); setSearchParams(p); }}
                    className={`w-full text-left text-sm px-3 py-1.5 rounded-lg transition ${categoriaSlug === cat.slug ? 'bg-red-50 text-red-600 font-medium' : 'text-slate-600 hover:bg-gray-50'}`}
                  >
                    {cat.nombre}
                  </button>
                ))}
              </div>
            </div>

            {/* Marcas */}
            <div className="mb-4">
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Marca</label>
              <div className="space-y-1">
                {marcas.map(m => (
                  <label key={m.id} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer hover:text-slate-800">
                    <input
                      type="radio"
                      name="marca"
                      checked={marcaFiltro === m.nombre}
                      onChange={() => { const p = new URLSearchParams(searchParams); p.set('marca', m.nombre); setSearchParams(p); }}
                      className="text-red-600"
                    />
                    {m.nombre}
                  </label>
                ))}
              </div>
            </div>

            {/* Precio */}
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Precio (S/.)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={precioMin}
                  onChange={e => setPrecioMin(e.target.value)}
                  className="w-1/2 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-red-400"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={precioMax}
                  onChange={e => setPrecioMax(e.target.value)}
                  className="w-1/2 border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:border-red-400"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          {/* Sort + Filter toggle */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-xl text-sm text-slate-700 hover:border-red-300 transition"
            >
              <SlidersHorizontal size={16} />
              Filtros {activeFilters > 0 && <span className="bg-red-600 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{activeFilters}</span>}
            </button>
            <select
              value={orden}
              onChange={e => setOrden(e.target.value)}
              className="ml-auto border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 bg-white"
            >
              <option value="reciente">Mas Recientes</option>
              <option value="precio_asc">Precio: Menor a Mayor</option>
              <option value="precio_desc">Precio: Mayor a Menor</option>
              <option value="nombre">Nombre A-Z</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                    <div className="h-4 bg-gray-200 rounded" />
                    <div className="h-5 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : productos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {productos.map(p => <ProductCard key={p.id} producto={p} />)}
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400">
              <Search size={48} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No se encontraron productos</p>
              <p className="text-sm mt-1">Intenta con otros filtros o terminos de busqueda</p>
              {activeFilters > 0 && (
                <button onClick={clearFilters} className="mt-4 text-red-600 text-sm hover:underline">
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
