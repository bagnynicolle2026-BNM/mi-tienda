import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Truck, Store, CreditCard, Smartphone, Banknote, ChevronRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { MetodoPago } from '../types';
import PaymentModal from '../components/PaymentModal';

const STEPS = ['Carrito', 'Entrega', 'Pago', 'Confirmacion'];

const metodoIcons: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  yape: Smartphone,
  tarjeta_credito: CreditCard,
  tarjeta_debito: CreditCard,
  efectivo: Banknote,
};

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [metodosPago, setMetodosPago] = useState<MetodoPago[]>([]);
  const [selectedMetodo, setSelectedMetodo] = useState<MetodoPago | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [direccion, setDireccion] = useState('');
  const [metodoEntrega, setMetodoEntrega] = useState('Retiro en tienda (Gratis)');
  const [costoEnvio, setCostoEnvio] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [terms, setTerms] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [pedidoId, setPedidoId] = useState<string | null>(null);

  const envioOpciones = [
    { label: 'Retiro en tienda (Gratis)', costo: 0 },
    { label: 'Envio a domicilio - Express (S/. 15)', costo: 15 },
    { label: 'Envio a domicilio - Normal (S/. 8)', costo: 8 },
  ];

  const descuento = 0;
  const total = subtotal - descuento + costoEnvio;

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (items.length === 0) { navigate('/carrito'); return; }
    if (profile?.direccion) setDireccion(profile.direccion);
    supabase.from('metodos_pago').select('*').eq('activo', true).then(({ data }) => {
      setMetodosPago(data || []);
    });
  }, [user, items, navigate, profile]);

  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!direccion.trim()) errs.direccion = 'La direccion es requerida';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!selectedMetodo) errs.metodo = 'Selecciona un metodo de pago';
    if (!terms) errs.terms = 'Debes aceptar los terminos y condiciones';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) {
      setPaymentModalOpen(true);
    }
  };

  const handlePaymentConfirm = async (datosPago: Record<string, unknown>) => {
    if (!user || !selectedMetodo) throw new Error('Datos incompletos');
    setProcesando(true);

    const { data: estadoPendiente } = await supabase
      .from('estados_pedido')
      .select('id')
      .eq('nombre', 'Confirmado')
      .maybeSingle();

    if (!estadoPendiente) throw new Error('Estado no encontrado');

    const { data: pedido, error: pedidoError } = await supabase
      .from('pedidos')
      .insert({
        usuario_id: user.id,
        total,
        metodo_pago_id: selectedMetodo.id,
        estado_pedido_id: estadoPendiente.id,
        direccion_entrega: direccion,
        metodo_entrega: metodoEntrega,
        costo_envio: costoEnvio,
        descuento,
        datos_pago: datosPago,
      })
      .select('id')
      .single();

    if (pedidoError || !pedido) throw new Error('Error al crear el pedido');

    const detalles = items.map(item => ({
      pedido_id: pedido.id,
      producto_id: item.producto_id,
      cantidad: item.cantidad,
      precio_unitario: item.productos?.precio - (item.productos?.precio * (item.productos?.descuento || 0) / 100),
    }));

    const { error: detalleError } = await supabase.from('detalle_pedido').insert(detalles);
    if (detalleError) throw new Error('Error al guardar detalles');

    await clearCart();
    setPedidoId(pedido.id);
    setProcesando(false);
    setPaymentModalOpen(false);
    setStep(3);
  };

  if (step === 3 || pedidoId) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-gray-100 p-10 shadow-lg">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 mb-2">Gracias por tu Compra!</h1>
          <p className="text-gray-500 mb-1">Tu pedido ha sido procesado con exito.</p>
          {pedidoId && (
            <p className="text-sm font-medium text-slate-600 mb-6">
              Numero de pedido: <span className="text-red-600 font-bold">#{pedidoId.slice(0, 8).toUpperCase()}</span>
            </p>
          )}
          <div className="bg-gray-50 rounded-2xl p-4 mb-6 text-left">
            <h3 className="font-semibold text-slate-800 mb-3 text-sm">Resumen del pedido</h3>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal:</span>
                <span>S/. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Descuento:</span>
                <span className="text-green-600">-S/. {descuento.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Envio:</span>
                <span>{costoEnvio === 0 ? 'Gratis' : `S/. ${costoEnvio.toFixed(2)}`}</span>
              </div>
              <hr className="border-gray-200" />
              <div className="flex justify-between font-bold">
                <span>Total:</span>
                <span>S/. {total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Link to="/cuenta/pedidos" className="flex-1 py-3 border border-gray-200 text-slate-700 font-semibold rounded-xl hover:bg-gray-50 transition text-sm">
              Ver Mis Pedidos
            </Link>
            <Link to="/productos" className="flex-1 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition text-sm">
              Seguir Comprando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Steps indicator */}
      <div className="flex items-center justify-center mb-8">
        {STEPS.slice(1).map((s, i) => {
          const stepNum = i + 1;
          const isActive = step === stepNum;
          const isDone = step > stepNum;
          return (
            <div key={s} className="flex items-center">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition ${
                isDone ? 'text-green-600' : isActive ? 'text-red-600 bg-red-50' : 'text-gray-400'
              }`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  isDone ? 'bg-green-500 text-white' : isActive ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {isDone ? '✓' : stepNum}
                </div>
                {s}
              </div>
              {i < STEPS.length - 2 && <ChevronRight size={16} className="text-gray-300 mx-1" />}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-4">
          {step === 1 && (
            <>
              {/* Delivery address */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Truck size={18} className="text-red-600" /> Direccion de Entrega
                </h2>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Direccion completa <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder="Ej: Av. Las Camelias 123, Urb. San Isidro, Lima"
                    value={direccion}
                    onChange={e => { setDireccion(e.target.value); setErrors(prev => ({ ...prev, direccion: '' })); }}
                    className={`w-full border ${errors.direccion ? 'border-red-400' : 'border-gray-200'} rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500`}
                  />
                  {errors.direccion && <p className="text-xs text-red-500 mt-1">{errors.direccion}</p>}
                </div>
              </div>

              {/* Delivery method */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h2 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Store size={18} className="text-red-600" /> Metodo de Entrega
                </h2>
                <div className="space-y-2">
                  {envioOpciones.map(op => (
                    <label key={op.label} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${metodoEntrega === op.label ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <input
                        type="radio"
                        name="entrega"
                        checked={metodoEntrega === op.label}
                        onChange={() => { setMetodoEntrega(op.label); setCostoEnvio(op.costo); }}
                        className="text-red-600"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-slate-700">{op.label}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h2 className="font-bold text-slate-800 mb-1 flex items-center gap-2">
                <CreditCard size={18} className="text-red-600" /> Selecciona tu Metodo de Pago
              </h2>
              <p className="text-xs text-gray-400 mb-4">Al hacer clic en "Ir a Pagar" se abrira el formulario de pago</p>

              {errors.metodo && (
                <p className="text-xs text-red-500 mb-3 bg-red-50 p-2 rounded-lg">{errors.metodo}</p>
              )}

              <div className="space-y-2 mb-6">
                {metodosPago.map(metodo => {
                  const Icon = metodoIcons[metodo.codigo] || CreditCard;
                  const isSelected = selectedMetodo?.id === metodo.id;
                  return (
                    <button
                      key={metodo.id}
                      onClick={() => { setSelectedMetodo(metodo); setErrors(prev => ({ ...prev, metodo: '' })); }}
                      className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition text-left ${
                        isSelected ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        metodo.codigo === 'yape' ? 'bg-purple-100' :
                        metodo.codigo === 'efectivo' ? 'bg-green-100' : 'bg-blue-100'
                      }`}>
                        <Icon size={20} className={
                          metodo.codigo === 'yape' ? 'text-purple-600' :
                          metodo.codigo === 'efectivo' ? 'text-green-600' : 'text-blue-600'
                        } />
                      </div>
                      <div className="flex-1">
                        <span className="font-medium text-slate-800 text-sm">{metodo.nombre}</span>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {metodo.codigo === 'yape' ? 'Pago rapido con QR o celular' :
                           metodo.codigo === 'efectivo' ? 'Paga al recibir tu pedido' :
                           'Pago seguro con Culqi'}
                        </p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${isSelected ? 'border-red-500 bg-red-500' : 'border-gray-300'}`}>
                        {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <label className={`flex items-start gap-2 cursor-pointer ${errors.terms ? 'text-red-600' : 'text-gray-600'}`}>
                <input type="checkbox" checked={terms} onChange={e => { setTerms(e.target.checked); setErrors(prev => ({ ...prev, terms: '' })); }} className="mt-0.5" />
                <span className="text-xs">Acepto los <a href="#" className="text-red-600 hover:underline">terminos y condiciones</a> y la <a href="#" className="text-red-600 hover:underline">politica de privacidad</a>.</span>
              </label>
              {errors.terms && <p className="text-xs text-red-500 mt-1">{errors.terms}</p>}
            </div>
          )}
        </div>

        {/* Order summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
            <h3 className="font-bold text-slate-800 mb-3">Resumen del Pedido</h3>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {items.map(item => (
                <div key={item.id} className="flex gap-2 items-center">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                    {item.productos?.imagen && <img src={item.productos.imagen} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-700 font-medium truncate">{item.productos?.nombre}</p>
                    <p className="text-xs text-gray-400">x{item.cantidad}</p>
                  </div>
                  <span className="text-xs font-semibold text-slate-800 shrink-0">
                    S/. {((item.productos?.precio || 0) * (1 - (item.productos?.descuento || 0) / 100) * item.cantidad).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <hr className="border-gray-100 mb-3" />
            <div className="space-y-1.5 text-sm mb-4">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal Productos</span>
                <span>S/. {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Descuento</span>
                <span className="text-green-600">-S/. {descuento.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Costo de Envio</span>
                <span>{costoEnvio === 0 ? <span className="text-green-600 font-medium">Gratis</span> : `S/. ${costoEnvio.toFixed(2)}`}</span>
              </div>
              <hr className="border-gray-100" />
              <div className="flex justify-between font-bold text-slate-900 text-base">
                <span>Total Final</span>
                <span>S/. {total.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2">
              {step === 2 && (
                <button
                  onClick={() => setStep(1)}
                  className="w-full py-2.5 border border-gray-200 text-gray-700 text-sm font-medium rounded-xl hover:bg-gray-50 transition flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={14} /> Volver
                </button>
              )}
              <button
                onClick={handleNextStep}
                disabled={procesando}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2 active:scale-[0.98]"
              >
                {step === 1 ? (
                  <>Ir a Pagar <ChevronRight size={16} /></>
                ) : (
                  <>Pagar S/. {total.toFixed(2)} <CreditCard size={16} /></>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {selectedMetodo && (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          metodoCodigo={selectedMetodo.codigo}
          metodoNombre={selectedMetodo.nombre}
          total={total}
          onConfirm={handlePaymentConfirm}
        />
      )}
    </div>
  );
}
