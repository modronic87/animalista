import { useApp } from '../context/AppContext';
import { AlertCircle, MapPin, Users, TrendingUp, ChevronRight } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const { t, locale, reports, volunteers } = useApp();

  const stats = [
    { value: reports.length + 124, label: t.home.stats.reports, color: 'text-red-600', bg: 'bg-red-50', icon: '📋' },
    { value: volunteers.filter(v => v.isActive).length + 89, label: t.home.stats.volunteers, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '🤝' },
    { value: 24, label: t.home.stats.clinics, color: 'text-blue-600', bg: 'bg-blue-50', icon: '🏥' },
    { value: reports.filter(r => r.status === 'resolved').length + 203, label: t.home.stats.resolved, color: 'text-purple-600', bg: 'bg-purple-50', icon: '✅' },
  ];

  const steps = [
    { icon: '📸', title: t.home.step1Title, desc: t.home.step1Desc, color: 'from-orange-400 to-red-500' },
    { icon: '🔔', title: t.home.step2Title, desc: t.home.step2Desc, color: 'from-emerald-400 to-teal-500' },
    { icon: '🏥', title: t.home.step3Title, desc: t.home.step3Desc, color: 'from-blue-400 to-indigo-500' },
  ];

  const recentReports = reports.filter(r => r.status === 'open').slice(0, 3);

  const conditionColors: Record<string, string> = {
    injured: 'bg-red-100 text-red-700',
    stray: 'bg-yellow-100 text-yellow-700',
    dead: 'bg-slate-100 text-slate-700',
    abuse: 'bg-purple-100 text-purple-700',
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    if (locale === 'ar') {
      if (mins < 60) return `منذ ${mins} دقيقة`;
      if (hours < 24) return `منذ ${hours} ساعة`;
      return `منذ ${Math.floor(hours / 24)} يوم`;
    }
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-8 left-8 text-9xl">🐕</div>
          <div className="absolute bottom-8 right-8 text-9xl">🐈</div>
          <div className="absolute top-1/2 left-1/3 text-7xl">🐾</div>
        </div>
        <div className="relative max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            🇪🇬 <span>{t.appName}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
            {t.home.hero}
          </h1>
          <p className="text-lg text-emerald-100 mb-8 max-w-2xl mx-auto leading-relaxed">
            {t.home.heroSub}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onNavigate('report')}
              className="flex items-center justify-center gap-2 bg-white text-emerald-700 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              {t.home.reportBtn}
            </button>
            <button
              onClick={() => onNavigate('map')}
              className="flex items-center justify-center gap-2 bg-white/20 backdrop-blur text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/30 transition-all border border-white/30"
            >
              {t.home.mapBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <div key={i} className={`${stat.bg} rounded-2xl p-4 text-center`}>
                <div className="text-3xl mb-1">{stat.icon}</div>
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.value.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent open reports */}
      <section className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <AlertCircle size={20} className="text-red-500" />
            {locale === 'ar' ? 'أحدث البلاغات المفتوحة' : 'Recent Open Reports'}
          </h2>
          <button
            onClick={() => onNavigate('map')}
            className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
          >
            {t.common.viewAll}
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentReports.map(report => (
            <div key={report.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
              {report.photoUrl ? (
                <div className="h-36 overflow-hidden">
                  <img src={report.photoUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                </div>
              ) : (
                <div className="h-36 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-4xl">
                  {report.condition === 'injured' ? '🤕' : report.condition === 'stray' ? '🐾' : report.condition === 'abuse' ? '⚠️' : '💔'}
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${conditionColors[report.condition]}`}>
                    {t.conditions[report.condition]}
                  </span>
                  <span className="text-xs text-slate-400 ms-auto">{timeAgo(report.createdAt)}</span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2">{report.description}</p>
                <div className="flex items-center gap-1 mt-2 text-xs text-slate-400">
                  <MapPin size={11} />
                  <span>{report.reporterName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-slate-50 py-14">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-slate-800 text-center mb-10">{t.home.howItWorks}</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 start-full w-full h-0.5 bg-gradient-to-r from-slate-200 to-transparent z-0" />
                )}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center relative z-10">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg`}>
                    {step.icon}
                  </div>
                  <div className="text-xs font-bold text-slate-400 mb-1">
                    {locale === 'ar' ? `الخطوة ${i + 1}` : `Step ${i + 1}`}
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-8 text-white text-center shadow-xl">
          <Users size={40} className="mx-auto mb-4 opacity-90" />
          <h2 className="text-2xl font-bold mb-3">{t.volunteers.joinBanner}</h2>
          <p className="text-emerald-100 mb-6 max-w-md mx-auto">
            {locale === 'ar'
              ? 'انضم إلى شبكة المتطوعين وساعد الحيوانات المحتاجة في مدينتك.'
              : 'Join our volunteer network and help animals in need across your city.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onNavigate('volunteers')}
              className="bg-white text-emerald-700 font-bold px-6 py-3 rounded-xl hover:bg-emerald-50 transition-all"
            >
              {t.volunteers.joinBtn}
            </button>
            <button
              onClick={() => onNavigate('map')}
              className="bg-white/20 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/30 transition-all border border-white/30"
            >
              <TrendingUp size={16} className="inline me-2" />
              {t.home.mapBtn}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
