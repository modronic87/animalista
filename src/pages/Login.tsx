import { useState } from 'react';
import { useApp, User } from '../context/AppContext';
import { Phone, ArrowLeft, Shield, Zap } from 'lucide-react';

interface LoginProps {
  onNavigate: (page: string) => void;
}

export default function Login({ onNavigate }: LoginProps) {
  const { t, setUser, locale } = useApp();
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendCode = async () => {
    if (!phone.trim() || phone.length < 8) {
      setError(locale === 'ar' ? 'أدخل رقم هاتف صحيح' : 'Enter a valid phone number');
      return;
    }
    setLoading(true);
    setError('');
    // Simulate SMS delay
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    setStep('code');
  };

  const handleVerify = async () => {
    if (!code.trim() || code.length !== 6) {
      setError(locale === 'ar' ? 'أدخل الرمز المكون من 6 أرقام' : 'Enter the 6-digit code');
      return;
    }
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 1200));
    // Demo: any 6-digit code works
    const demoUser: User = {
      id: `u_${Date.now()}`,
      phone,
      displayName: phone.endsWith('1') ? 'Layla H.' : phone.endsWith('2') ? 'Ahmed K.' : 'Rescuer',
      role: 'volunteer',
      isActive: false,
    };
    setUser(demoUser);
    setLoading(false);
    onNavigate('home');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-8 text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Shield size={32} />
            </div>
            <h1 className="text-xl font-bold">{t.auth.title}</h1>
            <p className="text-emerald-100 text-sm mt-1">{t.appName}</p>
          </div>

          <div className="px-8 py-8">
            {/* Demo notice */}
            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
              <Zap size={14} className="text-amber-600 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-700">{t.auth.demoNote}</p>
            </div>

            {step === 'phone' ? (
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    <Phone size={14} className="inline me-1" />
                    {t.auth.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder={t.auth.phonePlaceholder}
                    dir="ltr"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-slate-800 placeholder-slate-400 transition-all"
                    onKeyDown={e => e.key === 'Enter' && handleSendCode()}
                  />
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <button
                  onClick={handleSendCode}
                  disabled={loading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t.auth.sending}
                    </>
                  ) : t.auth.sendCode}
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <button
                  onClick={() => { setStep('phone'); setCode(''); setError(''); }}
                  className="flex items-center gap-1 text-sm text-slate-500 hover:text-emerald-600 transition-colors"
                >
                  <ArrowLeft size={14} />
                  {t.auth.backToPhone}
                </button>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    {t.auth.codeLabel}
                  </label>
                  <p className="text-xs text-slate-400 mb-3">{t.auth.codeHint}</p>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={code}
                    onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder={t.auth.codePlaceholder}
                    dir="ltr"
                    maxLength={6}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-slate-800 placeholder-slate-400 text-center text-2xl tracking-[0.5em] font-mono transition-all"
                    onKeyDown={e => e.key === 'Enter' && handleVerify()}
                  />
                </div>

                {error && <p className="text-sm text-red-600 text-center">{error}</p>}

                {/* Code hint dots */}
                <div className="flex justify-center gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-8 h-1 rounded-full transition-all ${
                        i < code.length ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleVerify}
                  disabled={loading || code.length !== 6}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t.auth.verifying}
                    </>
                  ) : t.auth.verify}
                </button>
              </div>
            )}

            <p className="text-xs text-slate-400 text-center mt-6">
              {locale === 'ar'
                ? 'باستخدام التطبيق، أنت توافق على شروط الاستخدام وسياسة الخصوصية.'
                : 'By continuing, you agree to our Terms of Use and Privacy Policy.'}
            </p>
          </div>
        </div>

        {/* Animals decoration */}
        <p className="text-center text-4xl mt-6 opacity-40">🐕 🐈 🐾</p>
      </div>
    </div>
  );
}
