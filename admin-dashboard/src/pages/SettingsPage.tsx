import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Rectangle, useMapEvents, Marker, Circle } from 'react-leaflet';
import type { LatLngBoundsExpression } from 'leaflet';
import L from 'leaflet';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Save, Map as MapIcon, Navigation } from 'lucide-react';

// Custom Blue Icon for User
const UserIcon = L.divIcon({
  className: "user-location-marker",
  html: `<div style="background-color: #3b82f6; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

// Helper component to handle map clicks
const MapEvents = ({ onMapClick }: { onMapClick: (latlng: any) => void }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
};

// Geolocation Component (External Overlay)
function GeolocationControl({ map, onUserLocationFound }: { map: L.Map, onUserLocationFound: (pos: any) => void }) {
  const [status, setStatus] = useState("idle"); 
  const [accuracy, setAccuracy] = useState<number | null>(null);

  const handleLocate = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    setStatus("searching");
    setAccuracy(null);

    const success = (pos: any) => {
      const { latitude, longitude, accuracy: acc } = pos.coords;
      const latlng = { lat: latitude, lng: longitude };
      
      onUserLocationFound(latlng);
      map.flyTo(latlng, 18);
      setAccuracy(Math.round(acc));
      setStatus("locked");
    };

    const error = (err: any) => {
      setStatus("error");
      console.error("Location Error:", err);
      alert("Could not determine location.");
    };

    navigator.geolocation.getCurrentPosition(success, error, {
      enableHighAccuracy: true,
      timeout: 5000, 
      maximumAge: 0
    });
  };

  return (
    <div className="absolute bottom-5 right-2 z-[1000] flex flex-col items-end gap-2">
      {status !== "idle" && accuracy && (
        <div className={`bg-white px-3 py-1 rounded shadow text-xs font-bold text-blue-600 mr-2 border border-gray-200`}>
            ±{accuracy}m
        </div>
      )}

      <button 
        onClick={(e) => { e.preventDefault(); handleLocate(); }}
        className="bg-white p-2 rounded shadow hover:bg-gray-100 flex items-center justify-center w-10 h-10 mr-2 border border-gray-300"
        title="Find My Location"
      >
        {status === "searching" ? (
          <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full" />
        ) : (
          <Navigation size={20} className={status === "locked" ? "text-blue-600" : "text-gray-700"} />
        )}
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [bounds, setBounds] = useState<LatLngBoundsExpression | null>(null);
  const [tempPoints, setTempPoints] = useState<any[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [map, setMap] = useState<L.Map | null>(null);
  const [userPos, setUserPos] = useState<any>(null);

  // 1. Initial fetch from Firestore (singleton 'campus' doc in 'settings' collection)
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'campus'), (document) => {
      if (document.exists()) {
        const data = document.data();
        if (data.campusBounds) {
          const { northEast, southWest } = data.campusBounds;
          setBounds([
            [southWest.lat, southWest.lng],
            [northEast.lat, northEast.lng]
          ]);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleMapClick = (latlng: any) => {
    if (!isDrawing) return;

    const newPoints = [...tempPoints, latlng];
    setTempPoints(newPoints);

    if (newPoints.length === 2) {
      setBounds([
        [newPoints[0].lat, newPoints[0].lng],
        [newPoints[1].lat, newPoints[1].lng]
      ]);
      setTempPoints([]);
      setIsDrawing(false);
    }
  };

  const startDrawing = () => {
    setBounds(null);
    setTempPoints([]);
    setIsDrawing(true);
    setMessage({ type: 'success', text: 'Click top-left corner, then bottom-right corner of your campus.' });
  };

  const saveSettings = async () => {
    if (!bounds) return;
    setLoading(true);
    try {
      const b = bounds as any;
      const lats = [b[0][0], b[1][0]];
      const lngs = [b[0][1], b[1][1]];
      
      const payload = {
        campusBounds: {
          southWest: { lat: Math.min(...lats), lng: Math.min(...lngs) },
          northEast: { lat: Math.max(...lats), lng: Math.max(...lngs) }
        },
        updatedAt: serverTimestamp()
      };

      await setDoc(doc(db, 'settings', 'campus'), payload);
      setMessage({ type: 'success', text: 'Campus boundary saved successfully!' });
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to save settings.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold text-gray-800">Campus Settings</h1>
        <p className="text-gray-600 mt-2">Define your campus boundary to restrict drill and broadcast maps.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold flex items-center">
            <MapIcon className="mr-2 text-blue-600" />
            Campus Boundary
          </h2>
          <div className="space-x-4 flex items-center">
            {isDrawing ? (
               <span className="text-blue-600 font-medium animate-pulse text-sm">Click map to set points ({tempPoints.length}/2)...</span>
            ) : (
              <button 
                onClick={startDrawing}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
              >
                {bounds ? 'Redraw Boundary' : 'Draw Boundary'}
              </button>
            )}
            
            <button 
              onClick={saveSettings}
              disabled={!bounds || loading}
              className={`px-4 py-2 rounded-lg flex items-center text-sm font-medium ${
                !bounds || loading 
                ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Save size={18} className="mr-2" />
              {loading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </div>

        {message && (
          <div className={`p-4 mb-4 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <div className="h-[500px] w-full rounded-xl overflow-hidden border border-gray-200 z-0 relative">
          <MapContainer 
            center={[20.5937, 78.9629]} // India center
            zoom={5} 
            maxZoom={19}
            style={{ height: '100%', width: '100%' }}
            ref={setMap}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            <MapEvents onMapClick={handleMapClick} />
            
            {userPos && (
              <>
                <Marker position={userPos} icon={UserIcon} />
                <Circle center={userPos} radius={30} pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }} />
              </>
            )}

            {bounds && <Rectangle bounds={bounds} pathOptions={{ color: 'blue', weight: 2, fillOpacity: 0.1 }} />}
            
            {tempPoints.map((pt, i) => (
               <Rectangle key={i} bounds={[[pt.lat, pt.lng], [pt.lat + 0.0001, pt.lng + 0.0001]] as LatLngBoundsExpression} pathOptions={{ color: 'red' }} />
            ))}
          </MapContainer>

          {map && <GeolocationControl map={map} onUserLocationFound={setUserPos} />}
        </div>
        <p className="text-xs text-gray-400 mt-3 italic">
          * This boundary will be used to center maps and filter geographically relevant alerts on the mobile app.
        </p>
      </div>
    </div>
  );
}
