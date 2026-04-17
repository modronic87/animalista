import { useState, useRef } from 'react';
import { useApp, Condition } from '../context/AppContext';
import { Camera, MapPin, CheckCircle, AlertTriangle, Loader } from 'lucide-react';

interface ReportProps {
  onNavigate: (page: string) => void;
}

export default function Report({ onNavigate }: ReportProps) {
  const { t, user, addReport, locale } = useApp();
  const [condition, setCondition] = useState<Condition | null>(null);
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const conditions: { id: Condition; emoji: string; color: string; activeColor: string }[] = [
    { id: 'injured', emoji: '🤕', color: 'border-slate-200 text-slate-600', activeColor: 'border-red-400 bg-red-50 text-red-700' },
    { id: 'stray', emoji: '🐾', color: 'border-slate-200 text-slate-600', activeColor: 'border-yellow-400 bg-yellow-50 text-yellow-700' },
    { id: 'dead', emoji: '💔', color: 'border-slate-200 text-slate-600', activeColor: 'border-slate-500 bg-slate-100 text-slate-700' },
    { id: 'abuse', emoji: '⚠️', color: 'border-slate-200 text-slate-600', activeColor: 'border-purple-400 bg-purple-50 text-purple-700' },
  ];

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setPhotoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocLoading(false);
      },
      () => {
        // Demo fallback: use Cairo center
        setLocation({ lat: 30.0444, lng: 31.2357 });
        setLocLoading(false);
      }
    );
  };

  const handleSubmit = async () => {
    if (!user) { setError(t.report.loginRequired); return; }
    if (!condition) { setError(t.report.conditionRequired); return; }
    if (!location) { setError(t.report.locationRequired); return; }
    setError('');
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    addReport({
      reporterId: user.id,
      reporterName: user.displayName,
      lat: location.lat,
      lng: location.lng,
      photoUrl: photoPreview || undefined,
      condition,
      description,
    });
    setSubmitting(false);
    setSuccess(true);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-4">🔐</div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            {locale === 'ar' ? 'تسجيل الدخول مطلوب' : 'Login Required'}
          </h2>
          <p className="text-slate-500 mb-6">{t.report.loginRequired}</p>
          <button
            onClick={() => onNavigate('login')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition-all"
          >
            {t.nav.login}
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={48} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">
            {locale === 'ar' ? 'تم الإرسال! 🎉' : 'Submitted! 🎉'}
          </h2>
          <p className="text-slate-500 mb-8">{t.report.success}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onNavigate('map')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition-all"
            >
              {t.home.mapBtn}
            </button>
            <button
              onClick={() => { setSuccess(false); setCondition(null); setDescription(''); setPhotoPreview(null); setLocation(null); }}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-xl transition-all"
            >
              {locale === 'ar' ? 'إرسال بلاغ آخر' : 'Report Another'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-800">{t.report.title}</h1>
          <p className="text-slate-500 mt-1">{t.report.subtitle}</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Condition */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4">
            {t.report.condition} <span className="text-red-500">*</span>
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {conditions.map(c => (
              <button
                key={c.id}
                onClick={() => setCondition(c.id)}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all font-semibold text-sm ${
                  condition === c.id ? c.activeColor : c.color + ' hover:border-slate-300'
                }`}
              >
                <span className="text-2xl">{c.emoji}</span>
                {t.report[c.id]}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4">{t.report.description}</h2>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder={t.report.descriptionPlaceholder}
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-slate-800 placeholder-slate-400 resize-none transition-all"
          />
          <div className="text-xs text-slate-400 text-end mt-1">{description.length}/500</div>
        </div>

        {/* Photo */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-4">{t.report.photo}</h2>
          <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
          {photoPreview ? (
            <div className="relative">
              <img src={photoPreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
              <button
                onClick={() => { setPhotoPreview(null); if (fileRef.current) fileRef.current.value = ''; }}
                className="absolute top-2 end-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-all"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full h-32 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:border-emerald-400 hover:text-emerald-600 transition-all"
            >
              <Camera size={28} />
              <span className="text-sm">{t.report.photoHint}</span>
            </button>
          )}
        </div>

        {/* Location */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="font-bold text-slate-800 mb-1">
            {t.report.location} <span className="text-red-500">*</span>
          </h2>
          <p className="text-sm text-slate-500 mb-4">{t.report.locationHint}</p>
          {location ? (
            <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <CheckCircle size={18} className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-emerald-700">{t.report.locationFound}</p>
                <p className="text-xs text-emerald-600 font-mono">{location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p>
              </div>
            </div>
          ) : (
            <button
              onClick={handleGetLocation}
              disabled={locLoading}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-semibold px-5 py-3 rounded-xl transition-all"
            >
              {locLoading ? <Loader size={16} className="animate-spin" /> : <MapPin size={16} />}
              {locLoading ? '...' : t.report.getLocation}
            </button>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-4">
            <AlertTriangle size={16} className="text-red-600 shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-lg shadow-lg hover:shadow-emerald-200"
        >
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              {t.report.submitting}
            </>
          ) : (
            <>🆘 {t.report.submit}</>
          )}
        </button>
      </div>
    </div>
  );
}
