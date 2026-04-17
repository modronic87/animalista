import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Phone, MapPin, Award, ToggleLeft, ToggleRight, Star } from 'lucide-react';

interface VolunteersProps {
  onNavigate: (page: string) => void;
}

export default function Volunteers({ onNavigate }: VolunteersProps) {
  const { t, volunteers, clinics, user, toggleVolunteerActive, locale } = useApp();
  const [tab, setTab] = useState<'volunteers' | 'clinics'>('volunteers');
  const [search, setSearch] = useState('');

  const filteredVolunteers = volunteers.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    v.city.toLowerCase().includes(search.toLowerCase())
  );

  const filteredClinics = clinics.filter(c =>
    c.nameEn.toLowerCase().includes(search.toLowerCase()) ||
    c.nameAr.includes(search) ||
    c.city.toLowerCase().includes(search.toLowerCase())
  );

  const typeColors: Record<string, string> = {
    clinic: 'bg-blue-100 text-blue-700',
    hospital: 'bg-red-100 text-red-700',
    vet: 'bg-teal-100 text-teal-700',
    ngo: 'bg-purple-100 text-purple-700',
  };

  const typeLabels: Record<string, { en: string; ar: string }> = {
    clinic: { en: 'Clinic', ar: 'عيادة' },
    hospital: { en: 'Hospital', ar: 'مستشفى' },
    vet: { en: 'Vet', ar: 'طبيب بيطري' },
    ngo: { en: 'NGO', ar: 'منظمة' },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 py-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-800">{t.volunteers.title}</h1>
          <p className="text-slate-500 text-sm mt-1">{t.volunteers.subtitle}</p>

          {/* Active toggle for volunteers */}
          {user && (
            <button
              onClick={toggleVolunteerActive}
              className={`mt-4 flex items-center gap-3 px-5 py-3 rounded-2xl border-2 transition-all font-semibold text-sm ${
                user.isActive
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {user.isActive ? (
                <ToggleRight size={24} className="text-emerald-600" />
              ) : (
                <ToggleLeft size={24} className="text-slate-400" />
              )}
              {user.isActive ? t.volunteers.toggleActive : t.volunteers.toggleInactive}
            </button>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t.volunteers.searchPlaceholder}
            className="w-full ps-9 pe-4 py-3 bg-white rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-sm text-slate-800 placeholder-slate-400 shadow-sm"
          />
        </div>

        {/* Tabs */}
        <div className="flex bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <button
            onClick={() => setTab('volunteers')}
            className={`flex-1 py-3 text-sm font-semibold transition-all ${
              tab === 'volunteers' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            🤝 {t.volunteers.tabVolunteers} ({filteredVolunteers.length})
          </button>
          <button
            onClick={() => setTab('clinics')}
            className={`flex-1 py-3 text-sm font-semibold transition-all ${
              tab === 'clinics' ? 'bg-emerald-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            🏥 {t.volunteers.tabClinics} ({filteredClinics.length})
          </button>
        </div>

        {/* Volunteers List */}
        {tab === 'volunteers' && (
          <div className="space-y-3">
            {filteredVolunteers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <div className="text-4xl mb-2">🔍</div>
                <p>{t.volunteers.noVolunteers}</p>
              </div>
            ) : (
              filteredVolunteers.map(vol => (
                <div
                  key={vol.id}
                  className={`bg-white rounded-2xl border shadow-sm p-4 transition-all hover:shadow-md ${
                    vol.isActive ? 'border-emerald-200' : 'border-slate-100'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0 ${
                      vol.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {vol.name.charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-800">{vol.name}</h3>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          vol.isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {vol.isActive ? '🟢 ' + t.volunteers.activeNow : '⚫ ' + t.volunteers.offline}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={11} />
                          {vol.city}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Award size={11} />
                          {vol.rescueCount} {locale === 'ar' ? 'عملية إنقاذ' : 'rescues'}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Star size={10} />
                          {locale === 'ar' ? `منذ ${new Date(vol.joinedDate).getFullYear()}` : `Since ${new Date(vol.joinedDate).getFullYear()}`}
                        </span>
                      </div>
                    </div>

                    <a
                      href={`tel:${vol.phone}`}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all shrink-0 ${
                        vol.isActive
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      }`}
                    >
                      <Phone size={13} />
                      {t.volunteers.callBtn}
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Clinics List */}
        {tab === 'clinics' && (
          <div className="space-y-3">
            {filteredClinics.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <div className="text-4xl mb-2">🔍</div>
                <p>{t.volunteers.noClinics}</p>
              </div>
            ) : (
              filteredClinics.map(clinic => (
                <div
                  key={clinic.id}
                  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 hover:shadow-md transition-all"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-2xl shrink-0">
                      {clinic.type === 'hospital' ? '🏥' : clinic.type === 'vet' ? '👨‍⚕️' : clinic.type === 'ngo' ? '🤝' : '🩺'}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold text-slate-800">
                          {locale === 'ar' ? clinic.nameAr : clinic.nameEn}
                        </h3>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${typeColors[clinic.type]}`}>
                          {typeLabels[clinic.type][locale]}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin size={11} />
                          {clinic.city}
                        </span>
                        <span className="text-xs text-slate-400">{clinic.address}</span>
                      </div>
                    </div>

                    <a
                      href={`tel:${clinic.phone}`}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all shrink-0"
                    >
                      <Phone size={13} />
                      {t.volunteers.callBtn}
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Join Banner */}
        {!user && (
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white text-center">
            <h3 className="font-bold text-lg mb-2">{t.volunteers.joinBanner}</h3>
            <p className="text-emerald-100 text-sm mb-4">
              {locale === 'ar'
                ? 'سجل الدخول لإضافة نفسك كمتطوع وتلقي تنبيهات البلاغات القريبة منك.'
                : 'Login to register as a volunteer and receive alerts for nearby reports.'}
            </p>
            <button
              onClick={() => onNavigate('login')}
              className="bg-white text-emerald-700 font-bold px-6 py-2.5 rounded-xl hover:bg-emerald-50 transition-all"
            >
              {t.volunteers.joinBtn}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
