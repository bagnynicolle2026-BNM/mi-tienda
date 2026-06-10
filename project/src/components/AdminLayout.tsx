import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, Tag, Award, ShoppingBag, CreditCard,
  MessageSquare, LogOut, Menu, X, ChevronRight, Home
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/admin/pedidos', icon: ShoppingBag, label: 'Pedidos' },
  { path: '/admin/productos', icon: Package, label: 'Productos' },
  { path: '/admin/categorias', icon: Tag, label: 'Categorias' },
  { path: '/admin/marcas', icon: Award, label: 'Marcas' },
  { path: '/admin/usuarios', icon: Users, label: 'Usuarios' },
  { path: '/admin/metodos-pago', icon: CreditCard, label: 'Metodos de Pago' },
  { path: '/admin/resenas', icon: MessageSquare, label: 'Resenas' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isActive = (item: typeof navItems[0]) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 bottom-0 w-64 bg-slate-900 z-40 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 flex flex-col`}>
        {/* Logo */}
        <div className="p-5 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="bg-red-600 text-white font-black text-lg px-2.5 py-0.5 rounded">BF</div>
            <div>
              <p className="font-bold text-white text-sm">TiendaBF</p>
              <p className="text-xs text-slate-400">Panel Admin</p>
            </div>
          </div>
        </div>

        {/* Admin info */}
        <div className="px-4 py-3 bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-red-600 flex items-center justify-center text-white font-bold text-sm">
              {profile?.nombre?.charAt(0) || 'A'}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{profile?.nombre} {profile?.apellido}</p>
              <p className="text-xs text-slate-400">Administrador</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive(item)
                  ? 'bg-red-600 text-white'
                  : 'text-slate-400 hover:bg-slate-700/60 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              {item.label}
              {isActive(item) && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="p-3 border-t border-slate-700 space-y-1">
          <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-slate-700/60 hover:text-white transition">
            <Home size={18} /> Ver Tienda
          </Link>
          <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:bg-red-600/20 hover:text-red-400 transition">
            <LogOut size={18} /> Cerrar Sesion
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition text-gray-600">
            <Menu size={20} />
          </button>
          <h1 className="font-bold text-slate-800 text-lg flex-1">
            {navItems.find(i => isActive(i))?.label || 'Admin'}
          </h1>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
