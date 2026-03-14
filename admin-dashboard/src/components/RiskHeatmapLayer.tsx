import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

interface HeatmapPoint {
    lat: number;
    lng: number;
    intensity: number;
}

interface RiskHeatmapLayerProps {
    points: HeatmapPoint[];
}

export default function RiskHeatmapLayer({ points }: RiskHeatmapLayerProps) {
    const map = useMap();
    const heatLayerRef = useRef<any>(null);

    useEffect(() => {
        if (!map) return;

        // Transform points to format expected by leaflet.heat: [lat, lng, intensity]
        // Intensity should be maxed at 1.0 or normalized if needed.
        const heatPoints = points.map(p => [p.lat, p.lng, p.intensity]);

        if (!heatLayerRef.current) {
            // @ts-ignore - leaflet.heat adds the heatLayer method to L
            heatLayerRef.current = L.heatLayer(heatPoints, {
                radius: 25,
                blur: 15,
                maxZoom: 17,
                max: 1.0,
                gradient: {
                    0.4: 'blue',
                    0.6: 'cyan',
                    0.7: 'lime',
                    0.8: 'yellow',
                    1.0: 'red'
                }
            }).addTo(map);
        } else {
            heatLayerRef.current.setLatLngs(heatPoints);
        }

        return () => {
            if (heatLayerRef.current) {
                map.removeLayer(heatLayerRef.current);
                heatLayerRef.current = null;
            }
        };
    }, [map, points]);

    return null;
}
