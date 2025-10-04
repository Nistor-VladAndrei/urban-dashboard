'use client';
import { CircleMarker, LayerGroup, Tooltip } from 'react-leaflet';
import useSWR from 'swr';
import { fetchJSON } from '@/lib/fetcher';

export default function TempLayer() {
  const { data } = useSWR('/temp?grid=22', (url) => fetchJSON<any>(url), { refreshInterval: 120_000 });
  if (!data) return null;
  const feats = data.features || [];
  const temps = feats.map((f: any) => f.properties.temp);
  const min = Math.min(...temps);
  const max = Math.max(...temps);
  return (
    <LayerGroup>
      {feats.map((f: any, idx: number) => {
        const [lon, lat] = f.geometry.coordinates;
        const t = f.properties.temp as number;
        const norm = (t - min) / Math.max(1e-6, (max - min));
        const radius = 4 + norm * 10; // small→big
        const opacity = 0.4 + norm * 0.4;
        return (
          <CircleMarker key={idx} center={[lat, lon]} radius={radius} pathOptions={{ color: 'black', weight: 0, fillOpacity: opacity }}>
            <Tooltip>Temp: {t.toFixed(1)} °C</Tooltip>
          </CircleMarker>
        );
      })}
    </LayerGroup>
  );
}
