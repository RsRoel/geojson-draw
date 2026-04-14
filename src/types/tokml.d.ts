declare module 'tokml' {
  function tokml(geojson: GeoJSON.GeoJsonObject, options?: {
    documentName?: string;
    documentDescription?: string;
    name?: string;
    description?: string;
    simplestyle?: boolean;
    timestamp?: string;
  }): string;
  export default tokml;
}
