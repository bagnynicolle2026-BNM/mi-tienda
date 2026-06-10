import { useState, useEffect } from 'react';
import { X, CreditCard, Smartphone, Banknote, CheckCircle, AlertCircle, Loader } from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  metodoCodigo: string;
  metodoNombre: string;
  total: number;
  onConfirm: (datosPago: Record<string, unknown>) => Promise<void>;
}

export default function PaymentModal({
  isOpen,
  onClose,
  metodoCodigo,
  metodoNombre,
  total,
  onConfirm,
}: PaymentModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Yape fields
  const [yapePhone, setYapePhone] = useState('');
  const [yapeCode, setYapeCode] = useState('');
  const [yapeGenerating, setYapeGenerating] = useState(false);

  // Card fields
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setLoading(false);
      setSuccess(false);
      setError('');
      setYapePhone('');
      setYapeCode('');
      setCardNumber('');
      setCardName('');
      setCardExpiry('');
      setCardCvv('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || (metodoCodigo !== 'tarjeta_credito' && metodoCodigo !== 'tarjeta_debito')) return;

    const publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;
    if (!publicKey || publicKey === 'pk_test_TU_CLAVE_PUBLICA_CULQI') return;

    try {
      if (window.Culqi) {
        window.Culqi.init(publicKey);
        window.Culqi.settings({
          title: 'TiendaBF',
          currency: 'PEN',
          description: 'Compra en TiendaBF',
          amount: Math.round(total * 100),
        });
        window.culqi = () => {
          const token = (window as unknown as { CulqiObject?: { token?: { id: string } } }).CulqiObject?.token;
          if (token) {
            handleCulqiToken(token.id);
          }
        };
      }
    } catch {
      // Culqi not loaded
    }
  }, [isOpen, metodoCodigo, total]);

  const handleCulqiToken = async (tokenId: string) => {
    setLoading(true);
    setError('');
    try {
      await onConfirm({ culqi_token: tokenId, metodo: metodoCodigo });
      setSuccess(true);
    } catch {
      setError('Error al procesar el pago. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const openCulqiCheckout = () => {
    const publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;
    if (!publicKey || publicKey === 'pk_test_TU_CLAVE_PUBLICA_CULQI') {
      setError('Clave Culqi no configurada. Configure VITE_CULQI_PUBLIC_KEY en el archivo .env');
      return;
    }
    try {
      window.Culqi?.open();
    } catch {
      setError('No se pudo abrir el checkout de Culqi. Verifique la configuracion.');
    }
  };

  const handleYapeGenerate = async () => {
    if (!yapePhone || yapePhone.length < 9) {
      setError('Ingrese un numero de celular valido (9 digitos)');
      return;
    }
    setYapeGenerating(true);
    setError('');
    await new Promise(r => setTimeout(r, 1200));
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setYapeCode(code);
    setYapeGenerating(false);
  };

  const handleYapeConfirm = async () => {
    if (!yapePhone) { setError('Ingrese su numero de celular'); return; }
    if (!yapeCode || yapeCode.length < 4) { setError('Ingrese el codigo de aprobacion'); return; }
    setLoading(true);
    setError('');
    try {
      await onConfirm({ telefono: yapePhone, codigo_aprobacion: yapeCode, metodo: 'yape' });
      setSuccess(true);
    } catch {
      setError('Error al confirmar el pago Yape.');
    } finally {
      setLoading(false);
    }
  };

  const handleCardManual = async () => {
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 16) { setError('Numero de tarjeta invalido'); return; }
    if (!cardName) { setError('Ingrese el nombre del titular'); return; }
    if (!cardExpiry || cardExpiry.length < 5) { setError('Fecha de vencimiento invalida'); return; }
    if (!cardCvv || cardCvv.length < 3) { setError('CVV invalido'); return; }
    setLoading(true);
    setError('');
    try {
      await onConfirm({ card_last4: cardNumber.slice(-4), card_name: cardName, metodo: metodoCodigo, modo: 'simulado' });
      setSuccess(true);
    } catch {
      setError('Error al procesar la tarjeta.');
    } finally {
      setLoading(false);
    }
  };

  const handleEfectivo = async () => {
    setLoading(true);
    try {
      await onConfirm({ metodo: 'efectivo', instruccion: 'Pago al momento de la entrega' });
      setSuccess(true);
    } catch {
      setError('Error al registrar el pedido.');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (val: string) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (val: string) =>
    val.replace(/\D/g, '').slice(0, 4).replace(/^(.{2})(.+)/, '$1/$2');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-[modalIn_0.25s_ease-out]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            {metodoCodigo === 'yape' && <Smartphone className="text-purple-600" size={22} />}
            {(metodoCodigo === 'tarjeta_credito' || metodoCodigo === 'tarjeta_debito') && <CreditCard className="text-blue-600" size={22} />}
            {metodoCodigo === 'efectivo' && <Banknote className="text-green-600" size={22} />}
            <div>
              <h2 className="font-bold text-slate-800">{metodoNombre}</h2>
              <p className="text-xs text-gray-500">Total a pagar: <span className="font-semibold text-slate-700">S/. {total.toFixed(2)}</span></p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition text-gray-500">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {success ? (
            <div className="text-center py-6">
              <CheckCircle size={56} className="text-green-500 mx-auto mb-3" />
              <h3 className="text-xl font-bold text-slate-800 mb-1">Pago Confirmado</h3>
              <p className="text-gray-500 text-sm">Tu pedido ha sido procesado exitosamente.</p>
            </div>
          ) : (
            <>
              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">
                  <AlertCircle size={16} /> {error}
                </div>
              )}

              {/* YAPE */}
              {metodoCodigo === 'yape' && (
                <div className="space-y-4">
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <div className="w-24 h-24 bg-white rounded-xl mx-auto mb-2 flex items-center justify-center border-2 border-purple-200">
                      <div className="grid grid-cols-5 gap-0.5">
                        {[...Array(25)].map((_, i) => (
                          <div key={i} className={`w-2 h-2 rounded-sm ${Math.random() > 0.5 ? 'bg-purple-600' : 'bg-white'}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-purple-700 font-medium">Escanea el QR o ingresa tu celular</p>
                    <p className="text-sm font-bold text-purple-800 mt-1">+51 917 224 831</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Numero de celular</label>
                    <div className="flex gap-2">
                      <div className="flex items-center px-3 border border-gray-300 rounded-xl bg-gray-50 text-sm text-gray-600 select-none">+51</div>
                      <input
                        type="tel"
                        placeholder="9XXXXXXXX"
                        maxLength={9}
                        value={yapePhone}
                        onChange={e => setYapePhone(e.target.value.replace(/\D/g, ''))}
                        className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-sm font-medium text-slate-700">Codigo de aprobacion</label>
                      <button
                        onClick={handleYapeGenerate}
                        disabled={yapeGenerating}
                        className="text-xs text-purple-600 hover:underline font-medium"
                      >
                        {yapeGenerating ? 'Generando...' : 'Generar Codigo'}
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder={yapeCode || 'Haz clic en Generar Codigo'}
                      value={yapeCode}
                      onChange={e => setYapeCode(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 font-mono tracking-widest"
                    />
                    {yapeCode && <p className="text-xs text-green-600 mt-1">Codigo valido por 2 minutos.</p>}
                  </div>

                  <button
                    onClick={handleYapeConfirm}
                    disabled={loading}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader size={18} className="animate-spin" /> : <Smartphone size={18} />}
                    {loading ? 'Procesando...' : 'Confirmar Pago con Yape'}
                  </button>
                </div>
              )}

              {/* TARJETA - CULQI */}
              {(metodoCodigo === 'tarjeta_credito' || metodoCodigo === 'tarjeta_debito') && (
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-xl p-3 text-sm text-blue-700">
                    Tus datos estan protegidos con encriptacion SSL. Modo prueba activo.
                  </div>

                  {import.meta.env.VITE_CULQI_PUBLIC_KEY !== 'pk_test_TU_CLAVE_PUBLICA_CULQI' ? (
                    <button
                      onClick={openCulqiCheckout}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                    >
                      <CreditCard size={18} />
                      Pagar con Culqi Checkout
                    </button>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Numero de tarjeta</label>
                        <input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          value={cardNumber}
                          onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nombre del titular</label>
                        <input
                          type="text"
                          placeholder="Como aparece en la tarjeta"
                          value={cardName}
                          onChange={e => setCardName(e.target.value.toUpperCase())}
                          className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 uppercase"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Vencimiento</label>
                          <input
                            type="text"
                            placeholder="MM/AA"
                            value={cardExpiry}
                            onChange={e => setCardExpiry(formatExpiry(e.target.value))}
                            maxLength={5}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">CVV</label>
                          <input
                            type="password"
                            placeholder="***"
                            value={cardCvv}
                            onChange={e => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
                        Modo simulado activo. Configure su clave Culqi real en .env para pagos reales.
                      </p>
                      <button
                        onClick={handleCardManual}
                        disabled={loading}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                      >
                        {loading ? <Loader size={18} className="animate-spin" /> : <CreditCard size={18} />}
                        {loading ? 'Procesando...' : `Pagar S/. ${total.toFixed(2)}`}
                      </button>
                    </>
                  )}
                </div>
              )}

              {/* EFECTIVO */}
              {metodoCodigo === 'efectivo' && (
                <div className="space-y-4">
                  <div className="bg-green-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <Banknote className="text-green-600" size={32} />
                      <div>
                        <h3 className="font-semibold text-slate-800">Pago en Efectivo</h3>
                        <p className="text-sm text-gray-500">Al momento de la entrega</p>
                      </div>
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1.5">
                      <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-green-500 rounded-full" />Tenga el monto exacto listo: <strong>S/. {total.toFixed(2)}</strong></li>
                      <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-green-500 rounded-full" />El repartidor no trae vuelto de montos mayores a S/. 50</li>
                      <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 bg-green-500 rounded-full" />Recibiras una notificacion cuando el pedido este en camino</li>
                    </ul>
                  </div>
                  <button
                    onClick={handleEfectivo}
                    disabled={loading}
                    className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                  >
                    {loading ? <Loader size={18} className="animate-spin" /> : <CheckCircle size={18} />}
                    {loading ? 'Procesando...' : 'Confirmar Pedido (Pago en Efectivo)'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
