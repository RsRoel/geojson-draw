import { useState, useCallback, type RefObject } from 'react';
import type { MapViewHandle } from './MapView';
import { exportGeoJSON, exportKML, exportWKT, exportShapefile } from '../lib/exporters';

interface ExportButtonProps {
  mapRef: RefObject<MapViewHandle | null>;
}

const FORMAT_OPTIONS = [
  { key: 'geojson', label: 'GeoJSON (.geojson)' },
  { key: 'kml', label: 'KML (.kml)' },
  { key: 'wkt', label: 'WKT (.wkt)' },
  { key: 'shapefile', label: 'Shapefile (.zip)' },
] as const;

export default function ExportButton({ mapRef }: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getShapeCount = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map) return 0;
    return map.pm.getGeomanLayers().length;
  }, [mapRef]);

  const handleToggle = useCallback(() => {
    const count = getShapeCount();
    if (count === 0) return;
    setIsOpen((prev) => !prev);
  }, [getShapeCount]);

  const handleExport = useCallback((format: string) => {
    const map = mapRef.current?.getMap();
    if (!map) return;
    switch (format) {
      case 'geojson': exportGeoJSON(map); break;
      case 'kml': exportKML(map); break;
      case 'wkt': exportWKT(map); break;
      case 'shapefile': exportShapefile(map); break;
    }
    setIsOpen(false);
  }, [mapRef]);

  const handleBlur = useCallback(() => {
    setTimeout(() => setIsOpen(false), 200);
  }, []);

  const hasShapes = getShapeCount() > 0;

  return (
    <div className="absolute top-4 right-4 z-[1001]" onBlur={handleBlur}>
      <button
        onClick={handleToggle}
        disabled={!hasShapes}
        title={hasShapes ? 'Export shapes' : 'Draw shapes first'}
        className={`px-4 py-2 rounded-lg shadow-lg bg-white border border-gray-200 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2 ${
          !hasShapes ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-gray-50'
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-4 h-4"
        >
          <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
          <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
        </svg>
        Export
      </button>
      {isOpen && (
        <ul className="absolute top-full right-0 w-48 mt-1 bg-white rounded-lg shadow-lg border border-gray-200">
          {FORMAT_OPTIONS.map((opt) => (
            <li
              key={opt.key}
              onMouseDown={() => handleExport(opt.key)}
              className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700"
            >
              {opt.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
