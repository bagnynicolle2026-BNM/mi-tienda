import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Marca } from '../../types';
import AdminLayout from '../../components/AdminLayout';

export default function AdminBrands() {
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [nombre, setNombre] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchMarcas(); }, []);

  const fetchMarcas = async () => {
    setLoading(true);
    const { data } = await supabase.from('marcas').select('*').order('nombre');
    setMarcas(data || []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!nombre.trim()) return;
    setSaving(true);
    if (editing) await supabase.from('marcas').update({ nombre }).eq('id', editing);
    else await supabase.from('marcas').insert({ nombre });
    setSaving(false);
    setShowForm(false);
    setNombre('');
    await fetchMarcas();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta marca?')) return;
    await supabase.from('marcas').delete().eq('id', id);
    await fetchMarcas();
  };

  return (
    <AdminLayout>
      <div className="flex justify-end mb-5">
        <button onClick={() => { setEditing(null); setNombre(''); setShowForm(true); }}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
          <Plus size={16} /> Nueva Marca
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xs">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-slate-800">{editing ? 'Editar Marca' : 'Nueva Marca'}</h3>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-3">
              <input type="text" placeholder="Nombre de la marca" value={nombre} onChange={e => setNombre(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-400" />
              <div className="flex gap-2">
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
              <th className="text-left px-4 py-3 font-semibold">Creado</th>
              <th className="px-4 py-3" />
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {marcas.map(m => (
                <tr key={m.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{m.nombre}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{new Date(m.created_at).toLocaleDateString('es-PE')}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => { setEditing(m.id); setNombre(m.nombre); setShowForm(true); }} className="p-1.5 hover:bg-blue-50 text-blue-500 rounded-lg"><Edit2 size={14} /></button>
                      <button onClick={() => handleDelete(m.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={14} /></button>
                    </div>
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
