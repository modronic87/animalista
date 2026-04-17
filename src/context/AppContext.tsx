import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Locale, translations } from '../i18n/translations';

export type UserRole = 'reporter' | 'volunteer' | 'admin';

export interface User {
  id: string;
  phone: string;
  displayName: string;
  role: UserRole;
  isActive: boolean;
  lat?: number;
  lng?: number;
}

export type Condition = 'injured' | 'stray' | 'dead' | 'abuse';
export type ReportStatus = 'open' | 'in_progress' | 'resolved' | 'false';

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  lat: number;
  lng: number;
  photoUrl?: string;
  condition: Condition;
  description: string;
  status: ReportStatus;
  claimedBy?: string;
  createdAt: string;
}

export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  city: string;
  isActive: boolean;
  lat: number;
  lng: number;
  rescueCount: number;
  joinedDate: string;
}

export interface Clinic {
  id: string;
  nameEn: string;
  nameAr: string;
  type: 'clinic' | 'hospital' | 'vet' | 'ngo';
  city: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
}

interface AppContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: typeof translations['en'];
  dir: 'ltr' | 'rtl';
  user: User | null;
  setUser: (u: User | null) => void;
  reports: Report[];
  addReport: (r: Omit<Report, 'id' | 'createdAt' | 'status'>) => void;
  volunteers: Volunteer[];
  clinics: Clinic[];
  toggleVolunteerActive: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

// --- Seed Data ---
const SEED_REPORTS: Report[] = [
  { id: 'r1', reporterId: 'u2', reporterName: 'Sara M.', lat: 30.0444, lng: 31.2357, condition: 'injured', description: 'Dog with broken leg near Tahrir Square, can\'t walk.', status: 'open', createdAt: new Date(Date.now() - 3600000).toISOString(), photoUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80' },
  { id: 'r2', reporterId: 'u3', reporterName: 'Ahmed K.', lat: 30.0626, lng: 31.2497, condition: 'stray', description: 'Small kitten wandering alone near Zamalek bridge.', status: 'in_progress', claimedBy: 'u1', createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: 'r3', reporterId: 'u4', reporterName: 'Nour A.', lat: 30.0131, lng: 31.2089, condition: 'injured', description: 'Cat hit by car, breathing but can\'t move. Maadi area.', status: 'resolved', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: 'r4', reporterId: 'u5', reporterName: 'Omar F.', lat: 30.0761, lng: 31.3014, condition: 'stray', description: 'Group of 3 puppies abandoned in Heliopolis.', status: 'open', createdAt: new Date(Date.now() - 1800000).toISOString() },
  { id: 'r5', reporterId: 'u2', reporterName: 'Sara M.', lat: 30.0569, lng: 31.2273, condition: 'abuse', description: 'Saw someone beating a dog in Garden City. Please send help.', status: 'open', createdAt: new Date(Date.now() - 900000).toISOString() },
  { id: 'r6', reporterId: 'u6', reporterName: 'Mona H.', lat: 29.9792, lng: 31.1342, condition: 'stray', description: 'Injured stray near Giza pyramids area.', status: 'open', createdAt: new Date(Date.now() - 5400000).toISOString() },
  { id: 'r7', reporterId: 'u7', reporterName: 'Karim B.', lat: 31.2001, lng: 29.9187, condition: 'injured', description: 'Dog with severe wounds near Stanley Beach, Alexandria.', status: 'in_progress', createdAt: new Date(Date.now() - 10800000).toISOString() },
];

const SEED_VOLUNTEERS: Volunteer[] = [
  { id: 'v1', name: 'Layla Hassan', phone: '+201001234567', city: 'Cairo', isActive: true, lat: 30.0444, lng: 31.2357, rescueCount: 47, joinedDate: '2023-03-15' },
  { id: 'v2', name: 'Mohamed Samir', phone: '+201112345678', city: 'Giza', isActive: true, lat: 30.0131, lng: 31.2089, rescueCount: 32, joinedDate: '2023-06-01' },
  { id: 'v3', name: 'Yasmine Nour', phone: '+201223456789', city: 'Cairo', isActive: false, lat: 30.0626, lng: 31.2497, rescueCount: 18, joinedDate: '2024-01-20' },
  { id: 'v4', name: 'Khaled Farouk', phone: '+201334567890', city: 'Alexandria', isActive: true, lat: 31.2001, lng: 29.9187, rescueCount: 61, joinedDate: '2022-11-05' },
  { id: 'v5', name: 'Rania Ibrahim', phone: '+201445678901', city: 'Cairo', isActive: true, lat: 30.0761, lng: 31.3014, rescueCount: 25, joinedDate: '2023-09-10' },
  { id: 'v6', name: 'Tarek Mostafa', phone: '+201556789012', city: 'Hurghada', isActive: false, lat: 27.2579, lng: 33.8116, rescueCount: 14, joinedDate: '2024-03-22' },
  { id: 'v7', name: 'Dina Sayed', phone: '+201667890123', city: 'Cairo', isActive: true, lat: 30.0569, lng: 31.2273, rescueCount: 39, joinedDate: '2023-01-08' },
];

const SEED_CLINICS: Clinic[] = [
  { id: 'c1', nameEn: 'Cairo Animal Hospital', nameAr: 'مستشفى القاهرة للحيوانات', type: 'hospital', city: 'Cairo', address: '15 Tahrir Square, Downtown Cairo', phone: '+20225796000', lat: 30.0444, lng: 31.2357 },
  { id: 'c2', nameEn: 'ESMA Animal Shelter', nameAr: 'جمعية إسما لرعاية الحيوانات', type: 'ngo', city: 'Cairo', address: 'Maadi, Cairo', phone: '+20225200024', lat: 30.0131, lng: 31.2089 },
  { id: 'c3', nameEn: 'Zamalek Vet Clinic', nameAr: 'عيادة الزمالك البيطرية', type: 'clinic', city: 'Cairo', address: '3 Brazil St, Zamalek', phone: '+20227360000', lat: 30.0626, lng: 31.2197 },
  { id: 'c4', nameEn: 'Alexandria Animal Care', nameAr: 'رعاية الحيوانات الإسكندرية', type: 'clinic', city: 'Alexandria', address: 'Smouha, Alexandria', phone: '+20034500000', lat: 31.2001, lng: 29.9487 },
  { id: 'c5', nameEn: 'SPARE Egypt', nameAr: 'جمعية SPARE مصر', type: 'ngo', city: 'Cairo', address: 'New Cairo', phone: '+20222600000', lat: 30.0292, lng: 31.4741 },
  { id: 'c6', nameEn: 'Pet Care Vet', nameAr: 'عيادة بيت كير', type: 'vet', city: 'Giza', address: 'Mohandessin, Giza', phone: '+20237480000', lat: 30.0569, lng: 31.1973 },
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar');
  const [user, setUser] = useState<User | null>(null);
  const [reports, setReports] = useState<Report[]>(SEED_REPORTS);
  const volunteers = SEED_VOLUNTEERS;
  const clinics = SEED_CLINICS;

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  };

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    document.body.style.fontFamily = locale === 'ar'
      ? "'Cairo', sans-serif"
      : "'Inter', sans-serif";
  }, [locale]);

  const t = translations[locale];
  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr';

  const addReport = (r: Omit<Report, 'id' | 'createdAt' | 'status'>) => {
    const newReport: Report = {
      ...r,
      id: `r${Date.now()}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    setReports(prev => [newReport, ...prev]);
  };

  const toggleVolunteerActive = () => {
    if (user) setUser({ ...user, isActive: !user.isActive });
  };

  return (
    <AppContext.Provider value={{ locale, setLocale, t, dir, user, setUser, reports, addReport, volunteers, clinics, toggleVolunteerActive }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
