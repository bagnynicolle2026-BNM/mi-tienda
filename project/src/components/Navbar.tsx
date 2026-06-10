import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, ChevronDown, Heart, Package, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const categories = [
  { label: 'Gorras', slug: 'gorras' },
  { label: 'Ropa', slug: 'ropa' },
  { label: 'Accesorios', slug: 'accesorios' },
  { label: 'Lifestyle', slug: 'lifestyle' },
  { label: 'Novedades', slug: 'novedades' },
  { label: 'Exclusivos', slug: 'exclusivos' },
];

export default function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/productos?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleSignOut = async () => {
    setUserMenuOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-lg' : 'bg-white shadow-sm'}`}>
      {/* Top bar */}
      <div className="bg-slate-900 text-white text-xs py-1.5 text-center">
        <span>Envio gratis en pedidos mayores a S/. 150 &nbsp;|&nbsp; Compra segura y protegida</span>
      </div>

      {/* Main navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="bg-red-600 text-white font-black text-xl px-3 py-1 rounded tracking-wider">BF</div>
            <span className="font-bold text-slate-900 text-lg hidden sm:block">TiendaBF</span>
          </Link>

          {/* Search - desktop */}
          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-6 hidden md:flex">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Buscar productos, marcas..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-full pl-4 pr-12 py-2 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-red-600 transition">
                <Search size={18} />
              </button>
            </div>
          </form>

          {/* Right icons */}
          <div className="flex items-center gap-1">
            {/* User menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-gray-100 text-sm font-medium text-slate-700 transition"
              >
                <User size={20} />
                <span className="hidden sm:block max-w-[80px] truncate">
                  {user ? (profile?.nombre || 'Mi Cuenta') : 'Mi Cuenta'}
                </span>
                <ChevronDown size={14} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-xs text-gray-500">Bienvenido!</p>
                    <p className="text-sm font-semibold text-slate-800">Gestiona tu cuenta</p>
                  </div>
                  {user ? (
                    <>
                      <Link to="/cuenta" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition">
                        <User size={16} /> Mi Perfil
                      </Link>
                      <Link to="/cuenta/pedidos" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition">
                        <Package size={16} /> Mis Pedidos
                      </Link>
                      <Link to="/cuenta/favoritos" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition">
                        <Heart size={16} /> Favoritos
                      </Link>
                      {profile?.is_admin && (
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-blue-600 hover:bg-blue-50 transition font-medium">
                          Panel Admin
                        </Link>
                      )}
                      <hr className="my-1" />
                      <button onClick={handleSignOut} className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition">
                        <LogOut size={16} /> Cerrar Sesion
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition">
                        <LogOut size={16} className="rotate-180" /> Iniciar Sesion
                      </Link>
                      <Link to="/registro" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-gray-50 transition">
                        <User size={16} /> Registrarse
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Cart */}
            <Link to="/carrito" className="relative flex items-center p-2 rounded-lg hover:bg-gray-100 transition">
              <ShoppingCart size={22} className="text-slate-700" />
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition text-slate-700"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Category nav - desktop */}
        <nav className="hidden md:flex items-center gap-1 py-2 border-t border-gray-100">
          <Link to="/productos" className={`px-4 py-1.5 text-sm font-medium rounded-full transition ${location.pathname === '/productos' && !location.search.includes('categoria') ? 'bg-red-600 text-white' : 'text-slate-700 hover:bg-gray-100'}`}>
            Todo
          </Link>
          {categories.map(cat => (
            <Link
              key={cat.slug}
              to={`/productos?categoria=${cat.slug}`}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition ${location.search.includes(cat.slug) ? 'bg-red-600 text-white' : 'text-slate-700 hover:bg-gray-100'}`}
            >
              {cat.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 px-4 pb-4">
          <form onSubmit={handleSearch} className="mt-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full border border-gray-300 rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none focus:border-red-500"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                <Search size={16} />
              </button>
            </div>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.map(cat => (
              <Link
                key={cat.slug}
                to={`/productos?categoria=${cat.slug}`}
                onClick={() => setMenuOpen(false)}
                className="px-3 py-1.5 text-sm rounded-full bg-gray-100 text-slate-700 hover:bg-red-600 hover:text-white transition"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
