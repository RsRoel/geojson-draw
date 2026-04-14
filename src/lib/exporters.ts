import type L from 'leaflet';
import tokml from 'tokml';
import { stringify } from 'wellknown';
import * as shpwrite from '@mapbox/shp-write';

function collectGeoJSON(map: L.Map): GeoJSON.FeatureCollection {
  const layers = map.pm.getGeomanLayers();
  const features = layers.map((layer) => {
    return (layer as L.Polygon).toGeoJSON() as GeoJSON.Feature;
  });
  return { type: 'FeatureCollection', features };
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportGeoJSON(map: L.Map): void {
  const fc = collectGeoJSON(map);
  const json = JSON.stringify(fc, null, 2);
  const blob = new Blob([json], { type: 'application/geo+json' });
  triggerDownload(blob, 'shapes.geojson');
}

export function exportKML(map: L.Map): void {
  const fc = collectGeoJSON(map);
  const kml = tokml(fc);
  const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
  triggerDownload(blob, 'shapes.kml');
}

export function exportWKT(map: L.Map): void {
  const fc = collectGeoJSON(map);
  const wktLines = fc.features.map((feature) => stringify(feature.geometry as any));
  const text = wktLines.join('\n');
  const blob = new Blob([text], { type: 'text/plain' });
  triggerDownload(blob, 'shapes.wkt');
}

export async function exportShapefile(map: L.Map): Promise<void> {
  const fc = collectGeoJSON(map);
  const zipBlob = await shpwrite.zip<'blob'>(fc, {
    outputType: 'blob',
    compression: 'DEFLATE',
    types: {
      polygon: 'polygons',
    },
  });
  triggerDownload(zipBlob, 'shapes.zip');
}
