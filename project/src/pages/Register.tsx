import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '', password: '', confirmPassword: '',
    nombre: '', apellido: '', dni: '', telefono: '', direccion: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field: string, value: string) => setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const { email, password, confirmPassword, nombre, apellido, telefono } = formData;
    if (!email || !password || !nombre || !apellido) { setError('Completa los campos obligatorios'); return; }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres'); return; }
    if (password !== confirmPassword) { setError('Las contraseñas no coinciden'); return; }
    if (telefono && !/^\d{9}$/.test(telefono)) { setError('El telefono debe tener 9 digitos'); return; }

    setLoading(true);
    const { error } = await signUp(email, password, { nombre, apellido, dni: formData.dni, telefono, direccion: formData.direccion });
    setLoading(false);
    if (error) {
      if (error.message?.includes('already registered')) setError('Este correo ya esta registrado');
      else setError('Error al crear la cuenta. Intenta nuevamente.');
      return;
    }
    navigate('/');
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="bg-red-600 text-white font-black text-2xl px-3 py-1 rounded">BF</div>
            </Link>
            <h1 className="text-2xl font-bold text-slate-800 mt-4">Crea tu Cuenta</h1>
            <p className="text-gray-500 text-sm mt-1">Registrate para continuar con tu compra</p>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-5">
              <AlertCircle size={16} className="shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nombre <span className="text-red-500">*</span></label>
                <input type="text" value={formData.nombre} onChange={e => update('nombre', e.target.value)} placeholder="Tu nombre"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Apellido <span className="text-red-500">*</span></label>
                <input type="text" value={formData.apellido} onChange={e => update('apellido', e.target.value)} placeholder="Tu apellido"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Correo Electronico <span className="text-red-500">*</span></label>
              <input type="email" value={formData.email} onChange={e => update('email', e.target.value)} placeholder="tu@correo.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">DNI</label>
                <input type="text" value={formData.dni} onChange={e => update('dni', e.target.value.replace(/\D/g, '').slice(0, 8))} placeholder="12345678" maxLength={8}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Telefono</label>
                <div className="flex">
                  <span className="flex items-center px-2 border border-r-0 border-gray-200 rounded-l-xl bg-gray-50 text-xs text-gray-500">+51</span>
                  <input type="tel" value={formData.telefono} onChange={e => update('telefono', e.target.value.replace(/\D/g, '').slice(0, 9))} placeholder="9XXXXXXXX"
                    className="flex-1 border border-gray-200 rounded-r-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Direccion</label>
              <input type="text" value={formData.direccion} onChange={e => update('direccion', e.target.value)} placeholder="Tu direccion completa"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña <span className="text-red-500">*</span></label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={formData.password} onChange={e => update('password', e.target.value)} placeholder="Minimo 6 caracteres"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-11 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-slate-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Confirmar Contraseña <span className="text-red-500">*</span></label>
              <input type="password" value={formData.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} placeholder="Repite tu contraseña"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500" />
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98] shadow-sm">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <><UserPlus size={18} /> Crear Cuenta</>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            Ya tienes cuenta?{' '}
            <Link to="/login" className="text-red-600 font-semibold hover:underline">Inicia sesion</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
