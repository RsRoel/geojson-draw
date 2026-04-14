import { useRef } from 'react';
import MapView, { type MapViewHandle } from './components/MapView';
import SearchBar from './components/SearchBar';
import ExportButton from './components/ExportButton';
import ImportButton from './components/ImportButton';

function App() {
  const mapRef = useRef<MapViewHandle>(null);
  return (
    <div className="relative w-full h-screen">
      <MapView ref={mapRef} />
      <SearchBar mapRef={mapRef} />
      <ExportButton mapRef={mapRef} />
      <ImportButton mapRef={mapRef} />
    </div>
  );
}

export default App;
