import { useRef, useCallback, type RefObject } from 'react';
import L from 'leaflet';
import shp from 'shpjs';
import type { MapViewHandle } from './MapView';

interface ImportButtonProps {
  mapRef: RefObject<MapViewHandle | null>;
}

function addGeoJSONToMap(map: L.Map, geojson: GeoJSON.FeatureCollection | GeoJSON.Feature | GeoJSON.Geometry) {
  // Normalize to FeatureCollection
  let fc: GeoJSON.FeatureCollection;
  if (geojson.type === 'FeatureCollection') {
    fc = geojson as GeoJSON.FeatureCollection;
  } else if (geojson.type === 'Feature') {
    fc = { type: 'FeatureCollection', features: [geojson as GeoJSON.Feature] };
  } else {
    fc = { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: geojson as GeoJSON.Geometry, properties: {} }] };
  }

  const layer = L.geoJSON(fc, {
    style: {
      color: '#3388ff',
      fillColor: '#3388ff',
      fillOpacity: 0.2,
    },
  }).addTo(map);

  // Register each sub-layer with Geoman so it can be edited/deleted
  layer.eachLayer((l) => {
    (l as any).pm?.enable();
    (l as any).pm?.disable();
  });

  // Fit map to imported shapes
  const bounds = layer.getBounds();
  if (bounds.isValid()) {
    map.fitBounds(bounds, { padding: [50, 50] });
  }
}

export default function ImportButton({ mapRef }: ImportButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const map = mapRef.current?.getMap();
    if (!map) return;

    try {
      const ext = file.name.toLowerCase().split('.').pop();

      if (ext === 'geojson' || ext === 'json') {
        const text = await file.text();
        const geojson = JSON.parse(text);
        addGeoJSONToMap(map, geojson);
      } else if (ext === 'zip') {
        const buffer = await file.arrayBuffer();
        const geojson = await shp(buffer);
        if (Array.isArray(geojson)) {
          geojson.forEach((fc) => addGeoJSONToMap(map, fc));
        } else {
          addGeoJSONToMap(map, geojson);
        }
      } else {
        console.warn('Unsupported file type:', ext);
      }
    } catch (err) {
      console.error('Import error:', err);
    }

    // Reset input so the same file can be re-imported
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [mapRef]);

  return (
    <div className="absolute top-16 right-4 z-[1001]">
      <input
        ref={fileInputRef}
        type="file"
        accept=".geojson,.json,.zip"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={handleClick}
        title="Import GeoJSON or Shapefile (.zip)"
        className="px-4 py-2 rounded-lg shadow-lg bg-white border border-gray-200 text-sm text-gray-700 cursor-pointer hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-4 h-4"
        >
          <path d="M9.25 13.25a.75.75 0 001.5 0V4.636l2.955 3.129a.75.75 0 001.09-1.03l-4.25-4.5a.75.75 0 00-1.09 0l-4.25 4.5a.75.75 0 101.09 1.03L9.25 4.636v8.614z" />
          <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
        </svg>
        Import
      </button>
    </div>
  );
}
