'use client';
import { MapContainer, TileLayer, LayersControl, ScaleControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import AirLayer from './layers/AirLayer';
import TempLayer from './layers/TempLayer';
import VegetationLayer from './layers/VegetationLayer';

export default function MapView() {
  const center: [number, number] = [44.437, 26.097]; // Bucharest
  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }} preferCanvas>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LayersControl position="topright">
          <LayersControl.Overlay checked name="Air quality (PM2.5/NO2)">
            <AirLayer city="Bucharest" />
          </LayersControl.Overlay>
          <LayersControl.Overlay checked name="Temperature (grid)">
            <TempLayer />
          </LayersControl.Overlay>
          <LayersControl.Overlay name="Vegetation (parks/forests)">
            <VegetationLayer city="Bucharest" />
          </LayersControl.Overlay>
        </LayersControl>
        <ScaleControl position="bottomleft" />
      </MapContainer>
      <div style={{ position: 'absolute', left: 12, bottom: 12, padding: 8, background: 'white', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
        <strong>Legend</strong>
        <div>Air: green (good) → red (bad)</div>
        <div>Temp: small (cool) → big (hot)</div>
        <div>Vegetation: semi‑transparent green polygons</div>
      </div>
    </div>
  );
}
