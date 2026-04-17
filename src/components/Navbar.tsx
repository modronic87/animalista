import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Menu, X, MapPin, AlertCircle, Users, Home, LogIn, LogOut, FileText } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { t, locale, setLocale, user, setUser, dir } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'report', label: t.nav.report, icon: AlertCircle },
    { id: 'map', label: t.nav.map, icon: MapPin },
    { id: 'volunteers', label: t.nav.volunteers, icon: Users },
  ];

  if (user) {
    navItems.push({ id: 'myreports', label: t.nav.myReports, icon: FileText });
  }

  const go = (page: string) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    setUser(null);
    go('home');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <button
          onClick={() => go('home')}
          className="flex items-center gap-2 font-bold text-lg text-emerald-700 shrink-0"
        >
          <span className="text-2xl">🐾</span>
          <span className="hidden sm:block">{locale === 'ar' ? 'إنقاذ الحيوانات' : 'Egypt Rescue'}</span>
        </button>

        {/* Desktop Nav */}
        <div className={`hidden md:flex items-center gap-1 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          {navItems.map(item => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:text-emerald-700 hover:bg-slate-50'
                }`}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right side controls */}
        <div className={`flex items-center gap-2 shrink-0 ${dir === 'rtl' ? 'flex-row-reverse' : ''}`}>
          {/* Language toggle */}
          <button
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:border-emerald-400 hover:text-emerald-700 transition-all"
          >
            {locale === 'ar' ? 'EN' : 'عربي'}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${user.isActive ? 'bg-green-500' : 'bg-slate-400'}`} />
                <span className="text-xs font-medium text-emerald-800">{user.displayName}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all"
              >
                <LogOut size={14} />
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <button
              onClick={() => go('login')}
              className="hidden md:flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-all"
            >
              <LogIn size={14} />
              {t.nav.login}
            </button>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-all"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => { setLocale(locale === 'ar' ? 'en' : 'ar'); setMenuOpen(false); }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600"
            >
              {locale === 'ar' ? 'EN' : 'عربي'}
            </button>
            {user ? (
              <button onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-red-600 px-3 py-1.5">
                <LogOut size={14} />
                {t.nav.logout}
              </button>
            ) : (
              <button
                onClick={() => go('login')}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium"
              >
                <LogIn size={14} />
                {t.nav.login}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
