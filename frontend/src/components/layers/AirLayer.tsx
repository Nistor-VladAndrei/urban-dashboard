'use client';
import { CircleMarker, LayerGroup, Tooltip } from 'react-leaflet';
import useSWR from 'swr';
import { fetchJSON } from '@/lib/fetcher';

function colorScale(pm25?: number, no2?: number): string {
  const score = Math.max(pm25 ?? 0, (no2 ?? 0) / 2);
  // 0..100 → green→yellow→red
  const t = Math.max(0, Math.min(1, score / 100));
  const r = Math.floor(255 * t);
  const g = Math.floor(255 * (1 - t));
  return `rgb(${r},${g},0)`;
}

export default function AirLayer({ city }: { city: string }) {
  const { data } = useSWR(`/air?city=${encodeURIComponent(city)}`, (url) => fetchJSON<any>(url), { refreshInterval: 60_000 });
  if (!data) return null;
  const feats = data.features || [];
  return (
    <LayerGroup>
      {feats.map((f: any, idx: number) => {
        const [lon, lat] = f.geometry.coordinates;
        const pm25 = f.properties.pm25 ?? f.properties['pm2.5'] ?? f.properties.PM2_5;
        const no2 = f.properties.no2 ?? f.properties.NO2;
        const color = colorScale(pm25, no2);
        return (
          <CircleMarker key={idx} center={[lat, lon]} radius={8} pathOptions={{ color, weight: 1, fillOpacity: 0.7 }}>
            <Tooltip>
              <div><strong>Air station</strong></div>
              {pm25 !== undefined && <div>PM2.5: {pm25}</div>}
              {no2 !== undefined && <div>NO₂: {no2}</div>}
            </Tooltip>
          </CircleMarker>
        );
      })}
    </LayerGroup>
  );
}