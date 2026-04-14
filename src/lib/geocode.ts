export interface PlaceResult {
  name: string;
  displayName: string;
  lat: number;
  lng: number;
}

export async function searchPlaces(query: string): Promise<PlaceResult[]> {
  if (!query || query.length < 2) return [];
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = await res.json();
  return data.features.map((f: Record<string, unknown>) => {
    const props = f.properties as Record<string, string>;
    const geom = f.geometry as { coordinates: [number, number] };
    return {
      name: props.name || query,
      displayName: [
        props.name,
        props.city,
        props.state,
        props.country,
      ].filter(Boolean).join(', '),
      lat: geom.coordinates[1],
      lng: geom.coordinates[0],
    };
  });
}
