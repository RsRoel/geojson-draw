import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@geoman-io/leaflet-geoman-free';
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css';

// Fix Leaflet default marker icon paths (broken by bundlers)
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export interface MapViewHandle {
  getMap: () => L.Map | null;
}

const MapView = forwardRef<MapViewHandle>((_props, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useImperativeHandle(ref, () => ({
    getMap: () => mapInstanceRef.current,
  }), []);

  useEffect(() => {
    if (!containerRef.current || mapInstanceRef.current) return;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: true,
      zoomControl: true,
    }).setView([20, 0], 2);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add drawing toolbar (left side, only polygon/rectangle/circle)
    map.pm.addControls({
      position: 'topleft',
      drawMarker: false,
      drawPolyline: false,
      drawPolygon: true,
      drawRectangle: true,
      drawCircle: true,
      drawCircleMarker: false,
      drawText: false,
      editMode: true,
      dragMode: true,
      cutPolygon: false,
      removalMode: true,
      rotateMode: false,
    });

    // Convert circles to 64-point polygon approximations on creation
    map.on('pm:create', (e) => {
      if (e.shape === 'Circle') {
        const circle = e.layer as L.Circle;
        const center = circle.getLatLng();
        const radius = circle.getRadius(); // meters

        // Generate 64-point polygon approximating the circle
        const points = 64;
        const coords: L.LatLngExpression[] = [];
        for (let i = 0; i < points; i++) {
          const angle = (i / points) * 2 * Math.PI;
          const latOffset = (radius / 111320) * Math.cos(angle);
          const lngOffset = (radius / (111320 * Math.cos(center.lat * Math.PI / 180))) * Math.sin(angle);
          coords.push([center.lat + latOffset, center.lng + lngOffset]);
        }
        coords.push(coords[0]); // Close the polygon

        // Remove the circle and add the polygon approximation
        map.removeLayer(circle);
        const polygon = L.polygon(coords, {
          color: '#3388ff',
          fillColor: '#3388ff',
          fillOpacity: 0.2,
        }).addTo(map);

        // Register with Geoman so it's managed
        (polygon as any).pm.enable();
        (polygon as any).pm.disable();
      }
    });

    // Log shape edits for debug visibility
    map.on('pm:edit', (e) => {
      console.log('Shape edited:', e.shape);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-screen" />;
});

MapView.displayName = 'MapView';

export default MapView;
