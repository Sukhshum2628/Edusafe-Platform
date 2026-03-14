import { useState, useMemo, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Popup, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon } from 'leaflet';
import { AlertTriangle, ShieldCheck, Flame, CloudLightning, Activity } from 'lucide-react';
import { useFirebase } from '../contexts/FirebaseContext';
import { fetchAllDisasters } from '../services/disasterService';
import type { DisasterEvent, DisasterType } from '../services/disasterService';

const zoneTypeColors: Record<string, string> = {
  muster_point: 'green',
  danger_zone: 'orange',
  safe_zone: 'blue',
};

const defaultPosition: [number, number] = [20.5937, 78.9629];

export default function DashboardMap() {
  const { zones: fbZones } = useFirebase();
  const [disasters, setDisasters] = useState<DisasterEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [filters, setFilters] = useState<Record<DisasterType, boolean>>({
    earthquake: true,
    wildfire: true,
    weather: true,
    other: true,
  });

  // Fetch disasters on mount
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await fetchAllDisasters();
        if (mounted) {
          setDisasters(data);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to load disasters:", err);
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  // Memoized Icons (Safe Creation)
  const icons = useMemo(() => {
    const createIcon = (color: string) => {
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32px" height="32px">
          <path d="M12 1.5l10.5 19.5h-21z" stroke="white" stroke-width="1.5" />
          <path d="M11 10h2v6h-2z" fill="white" />
          <path d="M11 17h2v2h-2z" fill="white"/>
        </svg>
      `.trim();
      return new Icon({
        iconUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });
    };

    return {
      earthquake: createIcon('#ef4444'), // Red
      wildfire: createIcon('#f97316'),   // Orange
      weather: createIcon('#3b82f6'),    // Blue
      other: createIcon('#eab308'),      // Yellow
    };
  }, []);

  const toggleFilter = (type: DisasterType) => {
    setFilters(prev => ({ ...prev, [type]: !prev[type] }));
  };

  const filteredDisasters = disasters.filter(d => filters[d.type]);

  return (
    <div className="h-[600px] w-full rounded-xl shadow-lg overflow-hidden relative border border-gray-200 bg-gray-50">
      {loading && (
        <div className="absolute inset-0 bg-white/50 backdrop-blur-sm flex items-center justify-center z-[1000]">
          <div className="text-lg font-semibold text-gray-700 animate-pulse">Loading Live Data...</div>
        </div>
      )}

      {/* Filter Controls */}
      <div className="absolute top-4 right-4 z-[999] bg-white p-3 rounded-lg shadow-md flex flex-col gap-2 max-w-[200px]">
        <h4 className="text-xs font-bold uppercase text-gray-500 mb-1">Live Filters</h4>
        <FilterButton label="Earthquakes" color="bg-red-500" active={filters.earthquake} onClick={() => toggleFilter('earthquake')} icon={<Activity size={14} />} />
        <FilterButton label="Wildfires" color="bg-orange-500" active={filters.wildfire} onClick={() => toggleFilter('wildfire')} icon={<Flame size={14} />} />
        <FilterButton label="Weather" color="bg-blue-500" active={filters.weather} onClick={() => toggleFilter('weather')} icon={<CloudLightning size={14} />} />
        <FilterButton label="Other" color="bg-yellow-500" active={filters.other} onClick={() => toggleFilter('other')} icon={<AlertTriangle size={14} />} />
      </div>

      <MapContainer
        center={defaultPosition}
        zoom={4}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Zones from Firebase */}
        {fbZones?.map((zone: any) => (
          <Circle
            key={`zone-${zone.id}`}
            center={[zone.coordinates?.lat || 0, zone.coordinates?.lng || 0]}
            pathOptions={{
              color: zoneTypeColors[zone.type] || 'gray',
              fillColor: zoneTypeColors[zone.type] || 'gray',
              fillOpacity: 0.2
            }}
            radius={zone.radius || 100}
          >
            <Popup>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span className="font-bold text-sm">{zone.name}</span>
              </div>
              <div className="text-xs text-gray-600 mt-1 capitalize">
                {zone.type?.replace('_', ' ') || 'Zone'} • {zone.radius || 100}m radius
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Live Disasters */}
        {filteredDisasters.map((disaster: DisasterEvent) => (
          <Marker
            key={`disaster-${disaster.source}-${disaster.id}`}
            position={[disaster.location.lat, disaster.location.lng]}
            icon={icons[disaster.type]}
          >
            <Popup>
              <div className="min-w-[200px]">
                <div className="flex items-center gap-2 mb-2 border-b pb-1">
                  {disaster.type === 'earthquake' && <Activity size={16} className="text-red-500" />}
                  {disaster.type === 'wildfire' && <Flame size={16} className="text-orange-500" />}
                  {disaster.type === 'weather' && <CloudLightning size={16} className="text-blue-500" />}
                  {disaster.type === 'other' && <AlertTriangle size={16} className="text-yellow-500" />}
                  <span className="font-bold text-sm">{disaster.source} Event</span>
                </div>
                <h3 className="font-semibold text-gray-800 text-sm mb-1">{disaster.title}</h3>
                <div className="text-xs text-gray-600 space-y-1">
                  <p><strong>Severity:</strong> {disaster.severity}</p>
                  <p><strong>Time:</strong> {new Date(disaster.timestamp).toLocaleString()}</p>
                  {disaster.url && (
                    <a href={disaster.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline mt-1 block">
                      View Source &rarr;
                    </a>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Disclaimer */}
      <div className="absolute bottom-1 right-1 z-[999] bg-white/80 px-2 py-1 rounded text-[10px] text-gray-500 pointer-events-none">
        Data for educational/simulation purposes only. Not for official emergency use.
      </div>
    </div>
  );
}

function FilterButton({ label, color, active, onClick, icon }: { label: string, color: string, active: boolean, onClick: () => void, icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-all ${active ? 'bg-gray-100 text-gray-800 border border-gray-300 shadow-sm' : 'bg-white text-gray-400 border border-transparent hover:bg-gray-50'
        }`}
    >
      <span className={`w-2 h-2 rounded-full ${active ? color : 'bg-gray-300'}`} />
      {icon}
      <span>{label}</span>
    </button>
  );
}