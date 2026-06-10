import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Save, Package } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Producto, Categoria, Marca } from '../../types';
import AdminLayout from '../../components/AdminLayout';

const emptyForm = { nombre: '', descripcion: '', precio: '', descuento: '0', stock: '', imagen: '', categoria_id: '', marca_id: '', activo: true };

export default function AdminProducts() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [{ data: prods }, { data: cats }, { data: brds }] = await Promise.all([
      supabase.from('productos').select('*, categorias(*), marcas(*)').order('created_at', { ascending: false }),
      supabase.from('categorias').select('*'),
      supabase.from('marcas').select('*'),
    ]);
    setProductos((prods || []) as Producto[]);
    setCategorias(cats || []);
    setMarcas(brds || []);
    setLoading(false);
  };

  const handleEdit = (p: Producto) => {
    setEditing(p.id);
    setForm({ nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio.toString(), descuento: (p.descuento || 0).toString(), stock: p.stock.toString(), imagen: p.imagen || '', categoria_id: p.categoria_id, marca_id: p.marca_id, activo: p.activo });
    setShowForm(true);
  };

  const handleNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
    setError('');
  };

  const handleSave = async () => {
    setError('');
    if (!form.nombre || !form.precio || !form.stock || !form.categoria_id || !form.marca_id) {
      setError('Completa los campos obligatorios');
      return;
    }
    setSaving(true);
    const data = { nombre: form.nombre, descripcion: form.descripcion, precio: parseFloat(form.precio), descuento: parseFloat(form.descuento || '0'), stock: parseInt(form.stock), imagen: form.imagen, categoria_id: form.categoria_id, marca_id: form.marca_id, activo: form.activo };

    if (editing) {
      await supabase.from('productos').update(data).eq('id', editing);
    } else {
      await supabase.from('productos').insert(data);
    }
    setSaving(false);
    setShowForm(false);
    await fetchAll();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este producto?')) return;
    await supabase.from('productos').update({ activo: false }).eq('id', id);
    await fetchAll();
  };

  const filtered = productos.filter(p => !search || p.nombre.toLowerCase().includes(search.toLowerCase()));
  const up = (k: string, v: string | boolean) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row gap-3 justify-between mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar producto..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-red-400" />
        </div>
        <button onClick={handleNew} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition">
          <Plus size={16} /> Nuevo Producto
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-slate-800">{editing ? 'Editar Producto' : 'Nuevo Producto'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-3">
              {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">{error}</p>}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nombre <span className="text-red-500">*</span></label>
                <input type="text" value={form.nombre} onChange={e => up('nombre', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Descripcion</label>
                <textarea rows={2} value={form.descripcion} onChange={e => up('descripcion', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 resize-none" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Precio <span className="text-red-500">*</span></label>
                  <input type="number" step="0.01" value={form.precio} onChange={e => up('precio', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Descuento %</label>
                  <input type="number" min="0" max="100" value={form.descuento} onChange={e => up('descuento', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Stock <span className="text-red-500">*</span></label>
                  <input type="number" value={form.stock} onChange={e => up('stock', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">URL de Imagen</label>
                <input type="url" value={form.imagen} onChange={e => up('imagen', e.target.value)} placeholder="https://..." className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Categoria <span className="text-red-500">*</span></label>
                  <select value={form.categoria_id} onChange={e => up('categoria_id', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 bg-white">
                    <option value="">Seleccionar...</option>
                    {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Marca <span className="text-red-500">*</span></label>
                  <select value={form.marca_id} onChange={e => up('marca_id', e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400 bg-white">
                    <option value="">Seleccionar...</option>
                    {marcas.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.activo} onChange={e => up('activo', e.target.checked)} />
                Producto activo (visible en tienda)
              </label>
              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm hover:bg-gray-50 transition">Cancelar</button>
                <button onClick={handleSave} disabled={saving} className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium transition flex items-center justify-center gap-1">
                  {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
                  {editing ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-500 bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold">Producto</th>
                  <th className="text-left px-4 py-3 font-semibold">Categoria</th>
                  <th className="text-left px-4 py-3 font-semibold">Marca</th>
                  <th className="text-right px-4 py-3 font-semibold">Precio</th>
                  <th className="text-right px-4 py-3 font-semibold">Stock</th>
                  <th className="text-center px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                          {p.imagen ? <img src={p.imagen} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={16} className="text-gray-400" /></div>}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{p.nombre}</p>
                          {p.descuento > 0 && <span className="text-xs text-red-500">-{p.descuento}% OFF</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.categorias?.nombre}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.marcas?.nombre}</td>
                    <td className="px-4 py-3 text-sm font-bold text-slate-800 text-right">S/. {p.precio.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-right">
                      <span className={`font-medium ${p.stock === 0 ? 'text-red-500' : p.stock < 5 ? 'text-yellow-500' : 'text-green-600'}`}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.activo ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-end">
                        <button onClick={() => handleEdit(p)} className="p-1.5 hover:bg-blue-50 text-blue-500 rounded-lg transition"><Edit2 size={14} /></button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-10 text-gray-400 text-sm">No se encontraron productos</div>}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
