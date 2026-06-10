import { useState, useEffect } from 'react';
import { Search, ShieldCheck, Shield } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Profile } from '../../types';
import AdminLayout from '../../components/AdminLayout';

export default function AdminUsers() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setUsers(data || []);
    setLoading(false);
  };

  const toggleAdmin = async (userId: string, current: boolean) => {
    if (!confirm(current ? 'Quitar permisos de admin?' : 'Dar permisos de admin a este usuario?')) return;
    await supabase.from('profiles').update({ is_admin: !current }).eq('id', userId);
    await fetchUsers();
  };

  const filtered = users.filter(u => !search || `${u.nombre} ${u.apellido}`.toLowerCase().includes(search.toLowerCase()) || u.id.includes(search));

  return (
    <AdminLayout>
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Buscar usuario..." value={search} onChange={e => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-red-400" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-100 rounded animate-pulse" />)}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs text-gray-500 bg-gray-50 border-b border-gray-100">
                  <th className="text-left px-4 py-3 font-semibold">Usuario</th>
                  <th className="text-left px-4 py-3 font-semibold">DNI</th>
                  <th className="text-left px-4 py-3 font-semibold">Telefono</th>
                  <th className="text-left px-4 py-3 font-semibold">Registro</th>
                  <th className="text-center px-4 py-3 font-semibold">Rol</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                          {u.nombre?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-800">{u.nombre} {u.apellido}</p>
                          <p className="text-xs text-gray-400 font-mono">{u.id.slice(0, 12)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{u.dni || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{u.telefono || '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{new Date(u.created_at).toLocaleDateString('es-PE')}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${u.is_admin ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                        {u.is_admin ? 'Admin' : 'Cliente'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => toggleAdmin(u.id, u.is_admin)} className={`p-1.5 rounded-lg transition ${u.is_admin ? 'hover:bg-red-50 text-blue-500 hover:text-red-500' : 'hover:bg-blue-50 text-gray-400 hover:text-blue-500'}`}>
                        {u.is_admin ? <ShieldCheck size={16} /> : <Shield size={16} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-10 text-gray-400 text-sm">No se encontraron usuarios</div>}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
