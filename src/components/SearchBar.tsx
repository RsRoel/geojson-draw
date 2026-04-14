import { useState, useRef, useCallback, type RefObject } from 'react';
import { searchPlaces, type PlaceResult } from '../lib/geocode';
import type { MapViewHandle } from './MapView';

interface SearchBarProps {
  mapRef: RefObject<MapViewHandle | null>;
}

export default function SearchBar({ mapRef }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleInputChange = useCallback((value: string) => {
    setQuery(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (value.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const places = await searchPlaces(value);
        setResults(places);
        setIsOpen(places.length > 0);
      } catch (err) {
        console.error('Geocoding error:', err);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  }, []);

  const handleSelect = useCallback((result: PlaceResult) => {
    setQuery(result.displayName);
    setIsOpen(false);
    setResults([]);
    const map = mapRef.current?.getMap();
    map?.flyTo([result.lat, result.lng], 13);
  }, [mapRef]);

  const handleBlur = useCallback(() => {
    // Delay to allow click on result
    setTimeout(() => setIsOpen(false), 200);
  }, []);

  return (
    <div className="absolute top-4 left-14 z-[1001]">
      <input
        type="text"
        value={query}
        onChange={(e) => handleInputChange(e.target.value)}
        onFocus={() => results.length > 0 && setIsOpen(true)}
        onBlur={handleBlur}
        placeholder="Search for a place..."
        className="w-80 px-4 py-2 rounded-lg shadow-lg bg-white border border-gray-200 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {isLoading && (
        <div className="absolute top-full left-0 w-full mt-1 px-4 py-2 bg-white rounded-lg shadow-lg border border-gray-200 text-sm text-gray-400">
          Searching...
        </div>
      )}
      {isOpen && results.length > 0 && !isLoading && (
        <ul className="absolute top-full left-0 w-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
          {results.map((result, index) => (
            <li
              key={`${result.lat}-${result.lng}-${index}`}
              onMouseDown={() => handleSelect(result)}
              className="px-4 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700"
            >
              {result.displayName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
