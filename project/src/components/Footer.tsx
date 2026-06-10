import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-red-600 text-white font-black text-xl px-3 py-1 rounded">BF</div>
              <span className="font-bold text-white text-lg">TiendaBF</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Tu tienda de moda y estilo online. Productos de calidad, envios rapidos y pagos seguros.
            </p>
            <div className="flex gap-3 mt-4">
              <a href="#" className="w-9 h-9 bg-slate-700 rounded-full flex items-center justify-center hover:bg-blue-600 transition"><Facebook size={16} /></a>
              <a href="#" className="w-9 h-9 bg-slate-700 rounded-full flex items-center justify-center hover:bg-pink-600 transition"><Instagram size={16} /></a>
              <a href="#" className="w-9 h-9 bg-slate-700 rounded-full flex items-center justify-center hover:bg-red-600 transition"><Youtube size={16} /></a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-white mb-4">Categorias</h3>
            <ul className="space-y-2 text-sm">
              {['Gorras', 'Ropa', 'Accesorios', 'Lifestyle', 'Novedades', 'Exclusivos'].map(cat => (
                <li key={cat}>
                  <Link to={`/productos?categoria=${cat.toLowerCase()}`} className="hover:text-white hover:underline transition">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="font-semibold text-white mb-4">Ayuda</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/cuenta/pedidos" className="hover:text-white transition">Mis Pedidos</Link></li>
              <li><a href="#" className="hover:text-white transition">Politica de Cambios</a></li>
              <li><a href="#" className="hover:text-white transition">Politica de Privacidad</a></li>
              <li><a href="#" className="hover:text-white transition">Terminos y Condiciones</a></li>
              <li><a href="#" className="hover:text-white transition">Preguntas Frecuentes</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-white mb-4">Contacto</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="shrink-0 mt-0.5 text-red-500" />
                <span>Piura, Peru</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-red-500" />
                <span>+51 917 224 831</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-red-500" />
                <span>contacto@tiendabf.com</span>
              </li>
            </ul>
            <div className="mt-4">
              <p className="text-xs text-slate-500">Pagos seguros con</p>
              <div className="flex gap-2 mt-2">
                <span className="bg-slate-700 text-xs px-2 py-1 rounded text-white">Visa</span>
                <span className="bg-slate-700 text-xs px-2 py-1 rounded text-white">Mastercard</span>
                <span className="bg-slate-700 text-xs px-2 py-1 rounded text-white font-bold text-purple-400">Yape</span>
                <span className="bg-slate-700 text-xs px-2 py-1 rounded text-white">Culqi</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-700 py-4 text-center text-xs text-slate-500">
        <p>2025 TiendaBF. Todos los derechos reservados. | Desarrollado por Bagny Daniel Garcia Manchay</p>
      </div>
    </footer>
  );
}
