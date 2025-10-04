'use client';
import { GeoJSON } from 'react-leaflet';
import useSWR from 'swr';
import { fetchJSON } from '@/lib/fetcher';

export default function VegetationLayer({ city }: { city: string }) {
  const { data } = useSWR(`/vegetation?city=${encodeURIComponent(city)}`, (url) => fetchJSON<any>(url));
  if (!data) return null;
  return (
    <GeoJSON
      data={data as any}
      style={() => ({ color: '#0a8a0a', weight: 1, fillOpacity: 0.25 })}
      onEachFeature={(feature, layer) => {
        const name = (feature.properties as any)?.tags?.name || 'Green area';
        layer.bindTooltip(name);
      }}
    />
  );
}
