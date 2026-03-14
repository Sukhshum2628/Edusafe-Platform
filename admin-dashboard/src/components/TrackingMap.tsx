import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Ensure CSS is imported
import { useEffect } from 'react';

const studentIcon = new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3182ce" width="32px" height="32px"><circle cx="12" cy="12" r="10" stroke="white" stroke-width="2" /></svg>')}`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
  popupAnchor: [0, -12],
});

const selectedIcon = new Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#e53e3e" width="40px" height="40px"><circle cx="12" cy="12" r="10" stroke="white" stroke-width="3" /></svg>')}`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
});

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 18);
    }
  }, [center, map]);
  return null;
}

interface TrackingMapProps {
  locations: any;
  selectedStudentId: string | null;
}

export default function TrackingMap({ locations, selectedStudentId }: TrackingMapProps) {
  const defaultCenter: [number, number] = [20.5937, 78.9629];
  
  const loc = selectedStudentId ? locations[selectedStudentId] : null;
  const center: [number, number] | undefined = loc && typeof loc.latitude === 'number' && typeof loc.longitude === 'number'
    ? [loc.latitude, loc.longitude] 
    : undefined;

  const visibleLocations = selectedStudentId && locations[selectedStudentId]
    ? { [selectedStudentId]: locations[selectedStudentId] }
    : {}; 

  return (
    <MapContainer center={defaultCenter} zoom={5} style={{ height: '100%', width: '100%', borderRadius: '0.75rem' }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      
      {center && <MapController center={center} />}

      {Object.entries(visibleLocations).map(([userId, loc]: [string, any]) => {
         if (!loc || typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') return null;
         return (
        <Marker
          key={userId}
          position={[loc.latitude, loc.longitude]}
          icon={selectedStudentId === userId ? selectedIcon : studentIcon}
        >
          <Popup>
            <div className="text-sm font-bold">{loc.userId || userId}</div>
            <div className="text-xs">
                Lat: {loc.latitude.toFixed(5)}<br/>
                Lng: {loc.longitude.toFixed(5)}<br/>
                Speed: {loc.speed ? `${loc.speed.toFixed(1)} m/s` : 'N/A'}
            </div>
          </Popup>
        </Marker>
      )})}
    </MapContainer>
  );
}