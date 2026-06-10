import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Categoria } from '../../types';
import AdminLayout from '../../components/AdminLayout';

export default function AdminCategories() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ nombre: '', slug: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchCats(); }, []);

  const fetchCats = async () => {
    setLoading(true);
    const { data } = await supabase.from('categorias').select('*').order('nombre');
    setCategorias(data || []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.nombre || !form.slug) return;
    setSaving(true);
    if (editing) {
      await supabase.from('categorias').update(form).eq('id', editing);
    } else {
      await supabase.from('categorias').insert(form);
    }
    setSaving(false);
    setShowForm(false);
    await fetchCats();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta categoria?')) return;
    await supabase.from('categorias').delete().eq('id', id);
    await fetchCats();
  };

  const handleEdit = (c: Categoria) => {
    setEditing(c.id);
    setForm({ nombre: c.nombre, slug: c.slug });
    setShowForm(true);
  };

  return (
    <AdminLayout>
      <div className="flex justify-end mb-5">
        <button onClick={() => { setEditing(null); setForm({ nombre: '', slug: '' }); setShowForm(true); }}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
          <Plus size={16} /> Nueva Categoria
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-slate-800">{editing ? 'Editar Categoria' : 'Nueva Categoria'}</h3>
              <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nombre</label>
                <input type="text" value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Slug (URL)</label>
                <input type="text" value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-red-400" />
              </div>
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
              <th className="text-left px-4 py-3 font-semibold">Slug</th>
              <th className="px-4 py-3" />
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {categorias.map(c => (
                <tr key={c.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{c.nombre}</td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-500">{c.slug}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => handleEdit(c)} className="p-1.5 hover:bg-blue-50 text-blue-500 rounded-lg"><Edit2 size={14} /></button>
                      <button onClick={() => handleDelete(c.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg"><Trash2 size={14} /></button>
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
