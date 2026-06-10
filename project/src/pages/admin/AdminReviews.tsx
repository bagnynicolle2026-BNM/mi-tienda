import { useState, useEffect } from 'react';
import { Star, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/AdminLayout';

export default function AdminReviews() {
  const [resenas, setResenas] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchResenas(); }, []);

  const fetchResenas = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('resenas')
      .select('*, profiles(nombre, apellido), productos(nombre, imagen)')
      .order('fecha', { ascending: false });
    setResenas(data || []);
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar esta resena?')) return;
    await supabase.from('resenas').delete().eq('id', id);
    await fetchResenas();
  };

  return (
    <AdminLayout>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 rounded animate-pulse" />)}</div> : (
          <div className="divide-y divide-gray-50">
            {(resenas as Record<string, unknown>[]).map((r) => (
              <div key={r.id as string} className="p-4 hover:bg-gray-50/50 flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                  {(r.productos as { imagen?: string })?.imagen && (
                    <img src={(r.productos as { imagen: string }).imagen} alt="" className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-800">{(r.productos as { nombre: string })?.nombre}</p>
                      <p className="text-xs text-gray-500">{(r.profiles as { nombre: string; apellido: string })?.nombre} {(r.profiles as { nombre: string; apellido: string })?.apellido}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} size={12} className={i < (r.puntuacion as number) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
                        ))}
                      </div>
                      <button onClick={() => handleDelete(r.id as string)} className="p-1 hover:bg-red-50 text-red-400 rounded-lg transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">{r.comentario as string}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{new Date(r.fecha as string).toLocaleDateString('es-PE')}</p>
                </div>
              </div>
            ))}
            {resenas.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No hay resenas aun</div>}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
