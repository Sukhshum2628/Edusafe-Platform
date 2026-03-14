import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents, Circle, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { Crosshair, Search, Navigation } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

// Fix Leaflet's default icon issue
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Blue Icon for User
const UserIcon = L.divIcon({
  className: "user-location-marker",
  html: `<div style="background-color: #3b82f6; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.3);"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <>
      <Marker position={position} icon={DefaultIcon}>
        <Popup>Muster Point</Popup>
      </Marker>
      <Circle center={position} radius={50} pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.2 }} />
    </>
  );
}

// Search Component (External Overlay)
function SearchControl({ map }) {
  const [query, setQuery] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        map.flyTo([lat, lon], 16);
      } else {
        alert("Location not found.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="absolute top-3 left-14 z-[1000]">
      <form onSubmit={handleSearch} className="flex bg-white rounded-md shadow-md overflow-hidden border border-gray-300">
        <input 
          type="text" 
          placeholder="Search place..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="px-3 py-2 outline-none text-sm w-48 text-gray-700"
        />
        <button type="submit" className="bg-gray-100 px-3 hover:bg-gray-200 border-l border-gray-300 flex items-center justify-center">
          <Search size={16} color="#555" />
        </button>
      </form>
    </div>
  );
}

// Geolocation Component (External Overlay)
function GeolocationControl({ map, onUserLocationFound }) {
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

      if (acc <= 20) {
        setStatus("locked");
      } else if (acc <= 100) {
        setStatus("weak");
      } else {
        setStatus("poor");
      }
    };

    const errorHigh = (err: any) => {
      console.warn("High Accuracy GPS failed, trying Low Accuracy...", err);
      // Fallback to Low Accuracy (Browser/OS based)
      navigator.geolocation.getCurrentPosition(success, errorLow, {
        enableHighAccuracy: false, 
        timeout: 10000,
        maximumAge: 0
      });
    };

    const errorLow = (err: any) => {
      setStatus("error");
      console.error("Location Error:", err);
      let msg = "Location Failed.";
      if (err.code === 1) msg = "Permission Denied. Please allow location access.";
      if (err.code === 2) msg = "Position Unavailable. Ensure Wi-Fi is on.";
      if (err.code === 3) msg = "Timeout. Could not determine location.";
      alert(msg);
    };

    // 1. Try High Accuracy First
    navigator.geolocation.getCurrentPosition(success, errorHigh, {
      enableHighAccuracy: true,
      timeout: 5000, 
      maximumAge: 0
    });
  };

  const getStatusColor = () => {
    if (status === "searching") return "text-blue-600";
    if (status === "locked") return "text-green-600";
    if (status === "weak") return "text-yellow-600";
    if (status === "poor") return "text-red-600";
    return "text-gray-600";
  };

  const getStatusText = () => {
    if (status === "idle") return "";
    if (status === "searching") return "Locating...";
    if (status === "error") return "Error";
    return `±${accuracy}m ${accuracy !== null && accuracy <= 30 ? '(GPS)' : '(Approx)'}`;
  };

  return (
    <div className="absolute bottom-5 right-2 z-[1000] flex flex-col items-end gap-2">
      {status !== "idle" && (
        <div className={`bg-white px-3 py-1 rounded shadow text-xs font-bold ${getStatusColor()} mr-2`}>
            {getStatusText()}
        </div>
      )}

      <button 
        onClick={(e) => { e.preventDefault(); handleLocate(); }}
        className="bg-white p-2 rounded shadow hover:bg-gray-100 flex items-center justify-center w-10 h-10 mr-2 border border-gray-300"
        title="Force High-Accuracy GPS"
      >
        {status === "searching" ? (
          <div className="animate-spin h-4 w-4 border-2 border-brand-main border-t-transparent rounded-full" />
        ) : (
          <Navigation size={20} className={status === "locked" ? "text-green-600" : "text-gray-700"} />
        )}
      </button>
    </div>
  );
}

// Fix Modal Rendering Issues
function MapInvalidator() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 250); 
  }, [map]);
  return null;
}

export default function LocationPicker({ onLocationSelect, initialPosition }) {
  const { token } = useAuth();
  const [position, setPosition] = useState(initialPosition || null);
  const [userPos, setUserPos] = useState(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [mapConfig, setMapConfig] = useState<{
     center: any;
     zoom: number;
     maxBounds: L.LatLngBounds | null;
  }>({
     center: initialPosition || [28.6139, 77.2090],
     zoom: 13,
     maxBounds: null
  });

  useEffect(() => {
    const fetchBounds = async () => {
       try {
         const res = await axios.get('http://localhost:5000/api/admin/campus-settings', {
           headers: { Authorization: `Bearer ${token}` }
         });
         if (res.data.campusBounds) {
           const { northEast, southWest } = res.data.campusBounds;
           const bounds = L.latLngBounds(
             [southWest.lat, southWest.lng],
             [northEast.lat, northEast.lng]
           );
           setMapConfig({
             center: bounds.getCenter(),
             zoom: 17, // Zoom in closer if bounds exist
             maxBounds: bounds
           });
         }
       } catch (err) {
         console.error("Failed to load map bounds", err);
       }
    };
    fetchBounds();
  }, [token]);

  useEffect(() => {
    if (position) {
      onLocationSelect({ lat: position.lat, lng: position.lng });
    }
  }, [position]);

  return (
    <div className="h-full w-full relative">
      <MapContainer 
        key={mapConfig.maxBounds ? 'bounded' : 'unbounded'} // Force re-render if bounds change
        center={mapConfig.center} 
        zoom={mapConfig.zoom} 
        maxBounds={mapConfig.maxBounds || undefined}
        minZoom={mapConfig.maxBounds ? 15 : 2}
        style={{ height: '100%', width: '100%' }}
        ref={setMap}
      >
        {/* Switch to CartoDB Voyager for a cleaner, glitch-free look */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <MapInvalidator />
        
        {userPos && (
          <>
            <Marker position={userPos} icon={UserIcon}>
                <Popup>You are here</Popup>
            </Marker>
            <Circle center={userPos} radius={30} pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.15, weight: 1 }} />
          </>
        )}
        
        <LocationMarker position={position} setPosition={setPosition} />
      </MapContainer>

      {/* Overlay Controls - Safely outside the MapContainer context */}
      {map && <SearchControl map={map} />}
      {map && <GeolocationControl map={map} onUserLocationFound={setUserPos} />}
    </div>
  );
}
