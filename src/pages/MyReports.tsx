import { useApp, ReportStatus } from '../context/AppContext';
import { MapPin, Clock, ChevronRight } from 'lucide-react';

interface MyReportsProps {
  onNavigate: (page: string) => void;
}

const STATUS_COLORS: Record<ReportStatus, string> = {
  open: 'bg-red-100 text-red-700 border-red-200',
  in_progress: 'bg-amber-100 text-amber-700 border-amber-200',
  resolved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  false: 'bg-slate-100 text-slate-600 border-slate-200',
};

const CONDITION_EMOJI: Record<string, string> = {
  injured: '🤕',
  stray: '🐾',
  dead: '💔',
  abuse: '⚠️',
};

export default function MyReports({ onNavigate }: MyReportsProps) {
  const { t, user, reports, locale } = useApp();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">🔐</div>
          <p className="text-slate-500 mb-4">{t.common.loginToAccess}</p>
          <button onClick={() => onNavigate('login')} className="bg-emerald-600 text-white font-bold px-6 py-3 rounded-xl">
            {t.nav.login}
          </button>
        </div>
      </div>
    );
  }

  const myReports = reports.filter(r => r.reporterId === user.id);

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (locale === 'ar') {
      if (mins < 60) return `منذ ${mins} دقيقة`;
      if (hours < 24) return `منذ ${hours} ساعة`;
      return `منذ ${days} يوم`;
    }
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-800">{t.nav.myReports}</h1>
          <p className="text-slate-500 text-sm mt-1">
            {myReports.length} {locale === 'ar' ? 'بلاغ' : 'reports submitted'}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {myReports.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-lg font-semibold text-slate-600 mb-2">
              {locale === 'ar' ? 'لا توجد بلاغات بعد' : 'No reports yet'}
            </h3>
            <p className="text-slate-400 mb-6">
              {locale === 'ar' ? 'أبلغ عن حيوان محتاج للمساعدة!' : 'Report an animal that needs help!'}
            </p>
            <button
              onClick={() => onNavigate('report')}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition-all"
            >
              🆘 {t.report.title}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {myReports.map(report => (
              <div key={report.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                <div className="flex">
                  {report.photoUrl ? (
                    <img src={report.photoUrl} alt="" className="w-24 h-24 object-cover shrink-0" />
                  ) : (
                    <div className="w-24 h-24 bg-slate-100 flex items-center justify-center text-3xl shrink-0">
                      {CONDITION_EMOJI[report.condition]}
                    </div>
                  )}
                  <div className="flex-1 p-4 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{CONDITION_EMOJI[report.condition]}</span>
                        <span className="font-semibold text-slate-800 text-sm">{t.conditions[report.condition]}</span>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${STATUS_COLORS[report.status]} shrink-0`}>
                        {t.status[report.status]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-2 mb-2">{report.description || '—'}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {timeAgo(report.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin size={10} />
                        {report.lat.toFixed(3)}, {report.lng.toFixed(3)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={() => onNavigate('report')}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-dashed border-emerald-300 text-emerald-600 font-semibold hover:border-emerald-400 hover:bg-emerald-50 transition-all"
            >
              🆘 {locale === 'ar' ? 'إضافة بلاغ جديد' : 'Add New Report'}
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
