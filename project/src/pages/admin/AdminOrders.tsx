import { useState, useEffect } from 'react';
import { Search, Filter, Eye } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Pedido } from '../../types';
import AdminLayout from '../../components/AdminLayout';

const estadoColors: Record<string, string> = {
  Pendiente: 'bg-yellow-100 text-yellow-700',
  Confirmado: 'bg-blue-100 text-blue-700',
  Enviado: 'bg-purple-100 text-purple-700',
  Entregado: 'bg-green-100 text-green-700',
  Cancelado: 'bg-red-100 text-red-700',
};

export default function AdminOrders() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [estados, setEstados] = useState<{ id: string; nombre: string }[]>([]);

  useEffect(() => {
    fetchPedidos();
    supabase.from('estados_pedido').select('*').then(({ data }) => setEstados(data || []));
  }, []);

  const fetchPedidos = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('pedidos')
      .select('*, estados_pedido(*), metodos_pago(*), profiles(nombre, apellido, correo:id), detalle_pedido(*, productos(nombre, imagen))')
      .order('created_at', { ascending: false });
    setPedidos((data || []) as Pedido[]);
    setLoading(false);
  };

  const updateEstado = async (pedidoId: string, estadoId: string) => {
    await supabase.from('pedidos').update({ estado_pedido_id: estadoId }).eq('id', pedidoId);
    await fetchPedidos();
    if (selectedPedido?.id === pedidoId) {
      const updated = pedidos.find(p => p.id === pedidoId);
      if (updated) setSelectedPedido({ ...updated, estado_pedido_id: estadoId });
    }
  };

  const filtered = pedidos.filter(p => {
    const matchSearch = !search || p.id.includes(search) || `${p.profiles?.nombre} ${p.profiles?.apellido}`.toLowerCase().includes(search.toLowerCase());
    const matchEstado = !estadoFiltro || p.estados_pedido?.nombre === estadoFiltro;
    return matchSearch && matchEstado;
  });

  return (
    <AdminLayout>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por ID o cliente..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-red-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400 shrink-0" />
          <select
            value={estadoFiltro}
            onChange={e => setEstadoFiltro(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400 bg-white"
          >
            <option value="">Todos los estados</option>
            {estados.map(e => <option key={e.id} value={e.nombre}>{e.nombre}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Table */}
        <div className={`${selectedPedido ? 'xl:col-span-2' : 'xl:col-span-3'} bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden`}>
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-gray-500 bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 font-semibold">Pedido</th>
                    <th className="text-left px-4 py-3 font-semibold">Cliente</th>
                    <th className="text-left px-4 py-3 font-semibold">Fecha</th>
                    <th className="text-right px-4 py-3 font-semibold">Total</th>
                    <th className="text-center px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(p => (
                    <tr key={p.id} className={`hover:bg-gray-50/50 transition cursor-pointer ${selectedPedido?.id === p.id ? 'bg-red-50/30' : ''}`} onClick={() => setSelectedPedido(p)}>
                      <td className="px-4 py-3 text-sm font-mono text-slate-600">#{p.id.slice(0, 8).toUpperCase()}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{p.profiles?.nombre} {p.profiles?.apellido}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{new Date(p.fecha).toLocaleDateString('es-PE')}</td>
                      <td className="px-4 py-3 text-sm font-bold text-slate-800 text-right">S/. {p.total.toFixed(2)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${estadoColors[p.estados_pedido?.nombre || ''] || 'bg-gray-100 text-gray-600'}`}>
                          {p.estados_pedido?.nombre}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Eye size={14} className="text-gray-400 hover:text-red-500 mx-auto" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400 text-sm">No se encontraron pedidos</div>
              )}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedPedido && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800">Detalle del Pedido</h3>
              <button onClick={() => setSelectedPedido(null)} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-sm"><span className="text-gray-500">ID:</span> <span className="font-mono text-xs">#{selectedPedido.id.slice(0, 8).toUpperCase()}</span></p>
              <p className="text-sm"><span className="text-gray-500">Cliente:</span> {selectedPedido.profiles?.nombre} {selectedPedido.profiles?.apellido}</p>
              <p className="text-sm"><span className="text-gray-500">Fecha:</span> {new Date(selectedPedido.fecha).toLocaleString('es-PE')}</p>
              <p className="text-sm"><span className="text-gray-500">Pago:</span> {selectedPedido.metodos_pago?.nombre}</p>
              <p className="text-sm"><span className="text-gray-500">Entrega:</span> {selectedPedido.direccion_entrega}</p>
            </div>

            {/* Products */}
            <div className="border border-gray-100 rounded-xl p-3 mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-2">PRODUCTOS</p>
              {selectedPedido.detalle_pedido?.map(d => (
                <div key={d.id} className="flex items-center gap-2 py-1.5 border-b border-gray-50 last:border-0">
                  {d.productos?.imagen && <img src={d.productos.imagen} alt="" className="w-8 h-8 rounded-lg object-cover" />}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{d.productos?.nombre}</p>
                    <p className="text-xs text-gray-400">x{d.cantidad} × S/. {d.precio_unitario.toFixed(2)}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-700">S/. {(d.cantidad * d.precio_unitario).toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-sm mt-2 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>S/. {selectedPedido.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Update status */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">CAMBIAR ESTADO</label>
              <select
                value={selectedPedido.estado_pedido_id}
                onChange={e => updateEstado(selectedPedido.id, e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400"
              >
                {estados.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
