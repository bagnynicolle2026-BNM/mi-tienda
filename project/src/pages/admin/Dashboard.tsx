import { useState, useEffect } from 'react';
import { ShoppingBag, Users, TrendingUp, XCircle, Package, DollarSign } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Pedido } from '../../types';
import AdminLayout from '../../components/AdminLayout';

interface Stats {
  totalVentas: number;
  totalCancelados: number;
  pedidosActivos: number;
  pedidosCancelados: number;
  totalUsuarios: number;
  totalProductos: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalVentas: 0,
    totalCancelados: 0,
    pedidosActivos: 0,
    pedidosCancelados: 0,
    totalUsuarios: 0,
    totalProductos: 0,
  });
  const [pedidosRecientes, setPedidosRecientes] = useState<Pedido[]>([]);
  const [pedidosCancelados, setPedidosCancelados] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'recientes' | 'cancelados'>('recientes');

  const estadoColors: Record<string, string> = {
    Pendiente: 'bg-yellow-100 text-yellow-700',
    Confirmado: 'bg-blue-100 text-blue-700',
    Enviado: 'bg-purple-100 text-purple-700',
    Entregado: 'bg-green-100 text-green-700',
    Cancelado: 'bg-red-100 text-red-700',
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [
        { data: allPedidos },
        { count: totalUsuarios },
        { count: totalProductos },
      ] = await Promise.all([
        supabase.from('pedidos').select('*, estados_pedido(*), metodos_pago(*), profiles(nombre, apellido), detalle_pedido(cantidad, precio_unitario, productos(nombre))').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('productos').select('*', { count: 'exact', head: true }).eq('activo', true),
      ]);

      const pedidos = (allPedidos || []) as Pedido[];
      const cancelados = pedidos.filter(p => p.estados_pedido?.nombre === 'Cancelado');
      const activos = pedidos.filter(p => p.estados_pedido?.nombre !== 'Cancelado');

      const totalVentas = activos.reduce((sum, p) => sum + p.total, 0);
      const totalCancelados = cancelados.reduce((sum, p) => sum + p.total, 0);

      setStats({
        totalVentas,
        totalCancelados,
        pedidosActivos: activos.length,
        pedidosCancelados: cancelados.length,
        totalUsuarios: totalUsuarios || 0,
        totalProductos: totalProductos || 0,
      });

      setPedidosRecientes(pedidos.slice(0, 10));
      setPedidosCancelados(cancelados);
      setLoading(false);
    };

    fetchData();
  }, []);

  const statCards = [
    {
      label: 'Total Ventas (sin cancelados)',
      value: `S/. ${stats.totalVentas.toFixed(2)}`,
      icon: TrendingUp,
      color: 'bg-green-500',
      bg: 'bg-green-50',
      text: 'text-green-600',
      desc: `${stats.pedidosActivos} pedidos activos`,
    },
    {
      label: 'Total Cancelados',
      value: `S/. ${stats.totalCancelados.toFixed(2)}`,
      icon: XCircle,
      color: 'bg-red-500',
      bg: 'bg-red-50',
      text: 'text-red-600',
      desc: `${stats.pedidosCancelados} pedidos cancelados`,
    },
    {
      label: 'Clientes Registrados',
      value: stats.totalUsuarios.toString(),
      icon: Users,
      color: 'bg-blue-500',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      desc: 'usuarios en total',
    },
    {
      label: 'Productos Activos',
      value: stats.totalProductos.toString(),
      icon: Package,
      color: 'bg-purple-500',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      desc: 'en catalogo',
    },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-28 animate-pulse" />)}
        </div>
        <div className="bg-white rounded-2xl h-64 animate-pulse" />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs font-medium text-gray-500">{card.label}</p>
              <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center`}>
                <card.icon size={20} className={card.text} />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900 mb-1">{card.value}</p>
            <p className="text-xs text-gray-400">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Revenue breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 rounded-2xl p-5 text-white">
          <DollarSign size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Ingresos Reales (sin cancelados)</p>
          <p className="text-3xl font-black">S/. {stats.totalVentas.toFixed(2)}</p>
          <p className="text-xs opacity-70 mt-1">{stats.pedidosActivos} pedidos exitosos</p>
        </div>
        <div className="bg-gradient-to-r from-red-600 to-rose-500 rounded-2xl p-5 text-white">
          <XCircle size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Monto Total Cancelado</p>
          <p className="text-3xl font-black">S/. {stats.totalCancelados.toFixed(2)}</p>
          <p className="text-xs opacity-70 mt-1">{stats.pedidosCancelados} pedidos cancelados</p>
        </div>
        <div className="bg-gradient-to-r from-slate-700 to-slate-600 rounded-2xl p-5 text-white">
          <ShoppingBag size={24} className="mb-2 opacity-80" />
          <p className="text-sm opacity-80">Total Bruto (con cancelados)</p>
          <p className="text-3xl font-black">S/. {(stats.totalVentas + stats.totalCancelados).toFixed(2)}</p>
          <p className="text-xs opacity-70 mt-1">{stats.pedidosActivos + stats.pedidosCancelados} pedidos totales</p>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button
            onClick={() => setActiveView('recientes')}
            className={`px-6 py-4 text-sm font-medium transition ${activeView === 'recientes' ? 'text-red-600 border-b-2 border-red-600 bg-red-50/30' : 'text-gray-500 hover:text-slate-700'}`}
          >
            Pedidos Recientes ({pedidosRecientes.length})
          </button>
          <button
            onClick={() => setActiveView('cancelados')}
            className={`px-6 py-4 text-sm font-medium transition flex items-center gap-2 ${activeView === 'cancelados' ? 'text-red-600 border-b-2 border-red-600 bg-red-50/30' : 'text-gray-500 hover:text-slate-700'}`}
          >
            <XCircle size={14} />
            Pedidos Cancelados ({pedidosCancelados.length})
            {pedidosCancelados.length > 0 && (
              <span className="bg-red-100 text-red-600 text-xs rounded-full px-1.5 py-0.5 font-bold">!</span>
            )}
          </button>
        </div>

        {activeView === 'recientes' && (
          <div className="overflow-x-auto">
            {pedidosRecientes.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <ShoppingBag size={40} className="mx-auto mb-2 opacity-30" />
                <p>No hay pedidos aun</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-gray-500 bg-gray-50">
                    <th className="text-left px-4 py-3 font-semibold">Pedido</th>
                    <th className="text-left px-4 py-3 font-semibold">Cliente</th>
                    <th className="text-left px-4 py-3 font-semibold">Fecha</th>
                    <th className="text-left px-4 py-3 font-semibold">Metodo Pago</th>
                    <th className="text-right px-4 py-3 font-semibold">Total</th>
                    <th className="text-center px-4 py-3 font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pedidosRecientes.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50/50 transition">
                      <td className="px-4 py-3 text-sm font-mono text-slate-600">#{p.id.slice(0, 8).toUpperCase()}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{p.profiles?.nombre} {p.profiles?.apellido}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{new Date(p.fecha).toLocaleDateString('es-PE')}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{p.metodos_pago?.nombre}</td>
                      <td className="px-4 py-3 text-sm font-bold text-slate-800 text-right">S/. {p.total.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${estadoColors[p.estados_pedido?.nombre || ''] || 'bg-gray-100 text-gray-600'}`}>
                          {p.estados_pedido?.nombre}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeView === 'cancelados' && (
          <div>
            {/* Cancelled stats summary */}
            {pedidosCancelados.length > 0 && (
              <div className="p-4 bg-red-50 border-b border-red-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <XCircle size={20} className="text-red-500" />
                  <div>
                    <p className="text-sm font-bold text-red-700">Resumen de Cancelaciones</p>
                    <p className="text-xs text-red-500">{pedidosCancelados.length} pedidos cancelados - Monto total: S/. {stats.totalCancelados.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            )}
            <div className="overflow-x-auto">
              {pedidosCancelados.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <XCircle size={40} className="mx-auto mb-2 opacity-30" />
                  <p>No hay pedidos cancelados</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="text-xs text-gray-500 bg-red-50/50">
                      <th className="text-left px-4 py-3 font-semibold">Pedido</th>
                      <th className="text-left px-4 py-3 font-semibold">Cliente</th>
                      <th className="text-left px-4 py-3 font-semibold">Fecha</th>
                      <th className="text-left px-4 py-3 font-semibold">Productos</th>
                      <th className="text-left px-4 py-3 font-semibold">Metodo Pago</th>
                      <th className="text-right px-4 py-3 font-semibold">Monto Perdido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {pedidosCancelados.map(p => (
                      <tr key={p.id} className="hover:bg-red-50/30 transition">
                        <td className="px-4 py-3 text-sm font-mono text-slate-600">#{p.id.slice(0, 8).toUpperCase()}</td>
                        <td className="px-4 py-3 text-sm text-slate-700">{p.profiles?.nombre} {p.profiles?.apellido}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">{new Date(p.fecha).toLocaleDateString('es-PE')}</td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          {p.detalle_pedido?.map(d => `${d.productos?.nombre} x${d.cantidad}`).join(', ') || '-'}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{p.metodos_pago?.nombre}</td>
                        <td className="px-4 py-3 text-sm font-bold text-red-600 text-right">-S/. {p.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-red-50 font-bold">
                      <td colSpan={5} className="px-4 py-3 text-sm text-red-700">Total Monto Cancelado:</td>
                      <td className="px-4 py-3 text-sm text-red-700 text-right">-S/. {stats.totalCancelados.toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
