import { useEffect, useRef, useState } from 'react';
import { useApp, Report, ReportStatus } from '../context/AppContext';
import { Filter, X, MapPin } from 'lucide-react';

interface MapViewProps {
  onNavigate?: (page: string) => void;
}

const STATUS_COLORS: Record<ReportStatus, string> = {
  open: '#ef4444',
  in_progress: '#f59e0b',
  resolved: '#22c55e',
  false: '#94a3b8',
};

const CONDITION_EMOJI: Record<string, string> = {
  injured: '🤕',
  stray: '🐾',
  dead: '💔',
  abuse: '⚠️',
};

export default function MapView({ onNavigate: _onNavigate }: MapViewProps) {
  const { t, reports, user, locale } = useApp();
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<unknown>(null);
  const [filter, setFilter] = useState<'all' | ReportStatus>('all');
  const [selected, setSelected] = useState<Report | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);

  const filtered = filter === 'all' ? reports : reports.filter(r => r.status === filter);

  useEffect(() => {
    let map: unknown;
    const init = async () => {
      try {
        const maplibre = await import('maplibre-gl');
        const MapLibre = maplibre.default;

        if (!mapContainer.current || mapRef.current) return;

        map = new MapLibre.Map({
          container: mapContainer.current,
          style: {
            version: 8,
            sources: {
              osm: {
                type: 'raster',
                tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
                tileSize: 256,
                attribution: '© OpenStreetMap contributors',
              },
            },
            layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
          },
          center: [31.2357, 30.0444],
          zoom: 10,
        });

        (map as { on: (e: string, cb: () => void) => void }).on('load', () => {
          setMapLoaded(true);
        });

        mapRef.current = map;
      } catch {
        setMapError(true);
      }
    };
    init();

    return () => {
      if (mapRef.current) {
        try {
          (mapRef.current as { remove: () => void }).remove();
        } catch (_) { /* ignore */ }
        mapRef.current = null;
      }
    };
  }, []);

  // Add markers when map is loaded or reports/filter change
  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return;
    const maplibreModule = import('maplibre-gl');
    maplibreModule.then(ml => {
      const MapLibre = ml.default;

      // Remove existing markers
      document.querySelectorAll('.rescue-marker').forEach(el => el.remove());

      filtered.forEach(report => {
        const el = document.createElement('div');
        el.className = 'rescue-marker';
        el.style.cssText = `
          width: 36px; height: 36px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          background: ${STATUS_COLORS[report.status]};
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
        `;

        const inner = document.createElement('div');
        inner.style.cssText = 'transform: rotate(45deg); line-height: 1;';
        inner.textContent = CONDITION_EMOJI[report.condition];
        el.appendChild(inner);

        el.addEventListener('click', () => setSelected(report));

        new MapLibre.Marker({ element: el })
          .setLngLat([report.lng, report.lat])
          .addTo(mapRef.current as Parameters<typeof MapLibre.Marker.prototype.addTo>[0]);
      });
    });
  }, [mapLoaded, filtered]);

  const filters: { id: 'all' | ReportStatus; label: string }[] = [
    { id: 'all', label: t.map.filterAll },
    { id: 'open', label: t.map.filterOpen },
    { id: 'in_progress', label: t.map.filterInProgress },
    { id: 'resolved', label: t.map.filterResolved },
  ];

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    if (locale === 'ar') {
      if (mins < 60) return `منذ ${mins} دقيقة`;
      return `منذ ${hours} ساعة`;
    }
    if (mins < 60) return `${mins}m ago`;
    return `${hours}h ago`;
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-100 px-4 py-3 flex items-center gap-3 flex-wrap shadow-sm z-10">
        <div>
          <h1 className="font-bold text-slate-800 text-sm">{t.map.title}</h1>
          <p className="text-xs text-slate-500">{filtered.length} {locale === 'ar' ? 'بلاغ' : 'reports'}</p>
        </div>
        <div className="flex gap-2 ms-auto flex-wrap">
          <Filter size={14} className="text-slate-400 mt-1.5" />
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                filter === f.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {f.label}
              {f.id !== 'all' && (
                <span className="ms-1 opacity-70">
                  ({reports.filter(r => f.id === 'all' || r.status === f.id).length})
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {mapError ? (
          <div className="absolute inset-0 bg-slate-100 flex flex-col items-center justify-center gap-4">
            <div className="text-5xl">🗺️</div>
            <p className="text-slate-600 font-medium">
              {locale === 'ar' ? 'تعذر تحميل الخريطة' : 'Map failed to load'}
            </p>
            {/* Fallback report list */}
            <div className="max-w-md w-full px-4 max-h-64 overflow-y-auto space-y-2">
              {filtered.map(r => (
                <button
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className="w-full text-start bg-white rounded-xl p-3 shadow-sm border border-slate-100 hover:border-emerald-300 transition-all"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{CONDITION_EMOJI[r.condition]}</span>
                    <div>
                      <span className="text-xs font-semibold text-slate-700">{t.conditions[r.condition]}</span>
                      <p className="text-xs text-slate-400 line-clamp-1">{r.description}</p>
                    </div>
                    <div
                      className="ms-auto w-2 h-2 rounded-full"
                      style={{ background: STATUS_COLORS[r.status] }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div ref={mapContainer} className="absolute inset-0" />
            {!mapLoaded && (
              <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">{t.map.loading}</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Legend */}
        <div className="absolute bottom-4 start-4 bg-white/95 backdrop-blur rounded-xl p-3 shadow-lg border border-slate-100 z-10">
          <p className="text-xs font-bold text-slate-600 mb-2">{t.map.legend}</p>
          {(['open', 'in_progress', 'resolved'] as ReportStatus[]).map(s => (
            <div key={s} className="flex items-center gap-2 text-xs text-slate-600 mb-1">
              <div className="w-3 h-3 rounded-full" style={{ background: STATUS_COLORS[s] }} />
              {t.status[s]}
            </div>
          ))}
        </div>

        {/* Selected report popup */}
        {selected && (
          <div className="absolute bottom-4 end-4 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-20">
            {selected.photoUrl && (
              <img src={selected.photoUrl} alt="" className="w-full h-28 object-cover" />
            )}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{CONDITION_EMOJI[selected.condition]}</span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{t.conditions[selected.condition]}</p>
                    <p className="text-xs text-slate-400">{timeAgo(selected.createdAt)}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-xs text-slate-600 mb-3 line-clamp-2">{selected.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[selected.status] }} />
                  <span className="text-xs font-medium text-slate-600">{t.status[selected.status]}</span>
                </div>
                {selected.status === 'open' && user && (
                  <button className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-all">
                    {t.map.popupClaim}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-slate-400">
                <MapPin size={10} />
                <span className="font-mono">{selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
