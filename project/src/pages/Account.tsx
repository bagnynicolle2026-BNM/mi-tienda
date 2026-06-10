import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { User, Package, Edit3, Save, X, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Pedido } from '../types';

const estadoColors: Record<string, string> = {
  Pendiente: 'bg-yellow-100 text-yellow-700',
  Confirmado: 'bg-blue-100 text-blue-700',
  Enviado: 'bg-purple-100 text-purple-700',
  Entregado: 'bg-green-100 text-green-700',
  Cancelado: 'bg-red-100 text-red-700',
};

export default function Account() {
  const { tab } = useParams<{ tab?: string }>();
  const activeTab = tab || 'perfil';
  const { profile, refreshProfile, user } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ nombre: '', apellido: '', dni: '', telefono: '', direccion: '' });
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loadingPedidos, setLoadingPedidos] = useState(false);
  const [cancelando, setCancelando] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        nombre: profile.nombre,
        apellido: profile.apellido,
        dni: profile.dni || '',
        telefono: profile.telefono || '',
        direccion: profile.direccion || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (activeTab === 'pedidos') {
      fetchPedidos();
    }
  }, [activeTab]);

  const fetchPedidos = async () => {
    if (!user) return;
    setLoadingPedidos(true);
    const { data } = await supabase
      .from('pedidos')
      .select('*, metodos_pago(*), estados_pedido(*), detalle_pedido(*, productos(nombre, imagen))')
      .eq('usuario_id', user.id)
      .order('created_at', { ascending: false });
    setPedidos(data || []);
    setLoadingPedidos(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update(formData).eq('id', user.id);
    setSaving(false);
    if (error) {
      setMessage({ type: 'error', text: 'Error al guardar los cambios' });
    } else {
      await refreshProfile();
      setEditing(false);
      setMessage({ type: 'success', text: 'Perfil actualizado correctamente' });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  const handleCancelOrder = async (pedidoId: string) => {
    if (!confirm('¿Estas seguro de que deseas cancelar este pedido?')) return;
    setCancelando(pedidoId);

    const { data: estadoCancelado } = await supabase
      .from('estados_pedido')
      .select('id')
      .eq('nombre', 'Cancelado')
      .maybeSingle();

    if (!estadoCancelado) { setCancelando(null); return; }

    const { error } = await supabase
      .from('pedidos')
      .update({ estado_pedido_id: estadoCancelado.id })
      .eq('id', pedidoId)
      .eq('usuario_id', user?.id);

    if (!error) {
      setMessage({ type: 'success', text: 'Pedido cancelado exitosamente' });
      await fetchPedidos();
    } else {
      setMessage({ type: 'error', text: 'No se pudo cancelar el pedido' });
    }
    setCancelando(null);
    setTimeout(() => setMessage(null), 3000);
  };

  const tabs = [
    { id: 'perfil', label: 'Mi Perfil', icon: User },
    { id: 'pedidos', label: 'Mis Pedidos', icon: Package },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">
        Hola, {profile?.nombre || 'Usuario'}
      </h1>

      {message && (
        <div className={`flex items-center gap-2 text-sm rounded-xl p-3 mb-4 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6 w-fit">
        {tabs.map(t => (
          <Link
            key={t.id}
            to={`/cuenta/${t.id}`}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-gray-500 hover:text-slate-700'}`}
          >
            <t.icon size={16} /> {t.label}
          </Link>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'perfil' && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-slate-800">Datos Personales</h2>
            {!editing ? (
              <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium">
                <Edit3 size={15} /> Editar
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 border border-gray-200 rounded-lg">
                  <X size={14} /> Cancelar
                </button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-1 text-sm text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
                  Guardar
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Nombre', key: 'nombre' },
              { label: 'Apellido', key: 'apellido' },
              { label: 'DNI', key: 'dni' },
              { label: 'Telefono', key: 'telefono' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-500 mb-1">{f.label}</label>
                {editing ? (
                  <input
                    type="text"
                    value={formData[f.key as keyof typeof formData]}
                    onChange={e => setFormData(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                  />
                ) : (
                  <p className="text-sm text-slate-800 py-2.5 border-b border-gray-100">
                    {formData[f.key as keyof typeof formData] || <span className="text-gray-400 italic">No especificado</span>}
                  </p>
                )}
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Correo Electronico</label>
              <p className="text-sm text-slate-800 py-2.5 border-b border-gray-100">{user?.email}</p>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">Direccion</label>
              {editing ? (
                <input
                  type="text"
                  value={formData.direccion}
                  onChange={e => setFormData(prev => ({ ...prev, direccion: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
                />
              ) : (
                <p className="text-sm text-slate-800 py-2.5 border-b border-gray-100">
                  {formData.direccion || <span className="text-gray-400 italic">No especificada</span>}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'pedidos' && (
        <div>
          {loadingPedidos ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl h-20 border border-gray-100 animate-pulse" />)}
            </div>
          ) : pedidos.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <Package size={48} className="mx-auto text-gray-300 mb-3" />
              <h3 className="font-semibold text-slate-700">No tienes pedidos aun</h3>
              <Link to="/productos" className="text-red-600 text-sm hover:underline mt-1 inline-block">Comenzar a comprar</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {pedidos.map(pedido => (
                <div key={pedido.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition">
                  <div className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-800">Pedido #{pedido.id.slice(0, 8).toUpperCase()}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${estadoColors[pedido.estados_pedido?.nombre || ''] || 'bg-gray-100 text-gray-600'}`}>
                          {pedido.estados_pedido?.nombre}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{new Date(pedido.fecha).toLocaleString('es-PE')}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {pedido.metodos_pago?.nombre} &bull; {pedido.direccion_entrega}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-slate-900">S/. {pedido.total.toFixed(2)}</p>
                      {(pedido.estados_pedido?.nombre === 'Pendiente' || pedido.estados_pedido?.nombre === 'Confirmado') && (
                        <button
                          onClick={() => handleCancelOrder(pedido.id)}
                          disabled={cancelando === pedido.id}
                          className="mt-2 text-xs text-red-500 hover:text-red-700 flex items-center gap-1 ml-auto border border-red-200 px-2 py-1 rounded-lg hover:bg-red-50 transition"
                        >
                          <XCircle size={12} />
                          {cancelando === pedido.id ? 'Cancelando...' : 'Cancelar'}
                        </button>
                      )}
                    </div>
                  </div>
                  {pedido.detalle_pedido && pedido.detalle_pedido.length > 0 && (
                    <div className="border-t border-gray-50 px-4 py-3 flex gap-2 overflow-x-auto">
                      {pedido.detalle_pedido.map(d => (
                        <div key={d.id} className="shrink-0 flex items-center gap-2 bg-gray-50 rounded-xl px-2 py-1">
                          {d.productos?.imagen && (
                            <img src={d.productos.imagen} alt="" className="w-6 h-6 rounded object-cover" />
                          )}
                          <span className="text-xs text-slate-600">{d.productos?.nombre}</span>
                          <span className="text-xs text-gray-400">x{d.cantidad}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
