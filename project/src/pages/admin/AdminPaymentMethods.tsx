import { useState, useEffect } from 'react';
import { Plus, Edit2, X, Save, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { MetodoPago } from '../../types';
import AdminLayout from '../../components/AdminLayout';

export default function AdminPaymentMethods() {
  const [metodos, setMetodos] = useState<MetodoPago[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ nombre: '', codigo: '', activo: true });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchMetodos(); }, []);

  const fetchMetodos = async () => {
    setLoading(true);
    const { data } = await supabase.from('metodos_pago').select('*').order('nombre');
    setMetodos(data || []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.nombre || !form.codigo) return;
    setSaving(true);
    if (editing) await supabase.from('metodos_pago').update(form).eq('id', editing);
    else await supabase.from('metodos_pago').insert(form);
    setSaving(false);
    setShowForm(false);
    await fetchMetodos();
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('metodos_pago').update({ activo: !current }).eq('id', id);
    await fetchMetodos();
  };

  return (
    <AdminLayout>
      <div className="flex justify-end mb-5">
        <button onClick={() => { setEditing(null); setForm({ nombre: '', codigo: '', activo: true }); setShowForm(true); }}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
          <Plus size={16} /> Nuevo Metodo
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-slate-800">{editing ? 'Editar Metodo' : 'Nuevo Metodo de Pago'}</h3>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nombre</label>
                <input type="text" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Codigo (unico)</label>
                <input type="text" value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value.toLowerCase().replace(/\s/g, '_') }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-red-400" />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={form.activo} onChange={e => setForm(p => ({ ...p, activo: e.target.checked })) } />
                Activo
              </label>
              <div className="flex gap-2 pt-1">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600">Cancelar</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm flex items-center justify-center gap-1">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
                  {editing ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? <div className="p-6 space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />)}</div> : (
          <table className="w-full">
            <thead><tr className="text-xs text-gray-500 bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 font-semibold">Nombre</th>
              <th className="text-left px-4 py-3 font-semibold">Codigo</th>
              <th className="text-center px-4 py-3 font-semibold">Estado</th>
              <th className="px-4 py-3" />
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {metodos.map(m => (
                <tr key={m.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{m.nombre}</td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{m.codigo}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleActive(m.id, m.activo)} className="transition">
                      {m.activo
                        ? <ToggleRight size={24} className="text-green-500 mx-auto" />
                        : <ToggleLeft size={24} className="text-gray-400 mx-auto" />}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => { setEditing(m.id); setForm({ nombre: m.nombre, codigo: m.codigo, activo: m.activo }); setShowForm(true); }}
                      className="p-1.5 hover:bg-blue-50 text-blue-500 rounded-lg"><Edit2 size={14} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminLayout>
  );
}
