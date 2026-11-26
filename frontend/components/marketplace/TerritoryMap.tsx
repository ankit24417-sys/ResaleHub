'use client';

import React, { useMemo } from 'react';
import { MapPin, Shield, Layers } from 'lucide-react';

interface TerritoryMapProps {
  region: string;
  brandName?: string;
  coordinates?: number[][][];
}

const DEFAULT_POLYGON: number[][] = [
  [-105.02, 39.73],
  [-104.95, 39.73],
  [-104.95, 39.78],
  [-105.02, 39.78],
  [-105.02, 39.73],
];

function projectPolygonToSvg(ring: number[][]) {
  const cleanRing = ring.length >= 3 ? ring : DEFAULT_POLYGON;
  const first = cleanRing[0];
  const last = cleanRing[cleanRing.length - 1];
  const isClosed =
    cleanRing.length > 3 && first[0] === last[0] && first[1] === last[1];
  const uniqueVerts = isClosed ? cleanRing.slice(0, -1) : cleanRing;

  let sumLng = 0;
  let sumLat = 0;
  for (const [lng, lat] of uniqueVerts) {
    sumLng += lng;
    sumLat += lat;
  }
  const centroidLng = sumLng / uniqueVerts.length;
  const centroidLat = sumLat / uniqueVerts.length;

  const cosLat = Math.max(0.2, Math.cos((centroidLat * Math.PI) / 180));
  const offsets = uniqueVerts.map(([lng, lat]) => ({
    x: (lng - centroidLng) * cosLat,
    y: lat - centroidLat,
  }));

  let maxExtent = 0.001;
  for (const pt of offsets) {
    maxExtent = Math.max(maxExtent, Math.abs(pt.x), Math.abs(pt.y));
  }

  // Fit inside SVG viewBox 400x240 centered at (200, 120)
  const scale = 74 / maxExtent;
  const svgPoints = offsets
    .map((pt) => `${(200 + pt.x * scale).toFixed(1)},${(120 - pt.y * scale).toFixed(1)}`)
    .join(' ');

  const spanKm = ((maxExtent * 2 * 111.32)).toFixed(1);

  return {
    svgPoints,
    centroidLat,
    centroidLng,
    vertexCount: cleanRing.length,
    spanKm,
  };
}

export const TerritoryMap = ({
  region,
  brandName = 'Confidential Franchise',
  coordinates,
}: TerritoryMapProps) => {
  const projected = useMemo(() => {
    const outerRing = coordinates?.[0] && coordinates[0].length >= 3
      ? coordinates[0]
      : DEFAULT_POLYGON;
    return projectPolygonToSvg(outerRing);
  }, [coordinates]);

  const formattedLat = `${Math.abs(projected.centroidLat).toFixed(4)}° ${projected.centroidLat >= 0 ? 'N' : 'S'}`;
  const formattedLng = `${Math.abs(projected.centroidLng).toFixed(4)}° ${projected.centroidLng >= 0 ? 'E' : 'W'}`;

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
        <div>
          <h3 className="font-black text-lg sm:text-xl text-slate-900 uppercase tracking-tight">
            GEOJSON SPATIAL BOUNDARY
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Shield className="w-3 h-3 shrink-0" />
            {brandName} Protected Rights
          </span>
        </div>
      </div>

      {/* Styled Spatial Territory Map Container */}
      <div className="relative min-h-[18rem] sm:min-h-[20rem] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner flex flex-col justify-between gap-3 p-4 sm:p-6">
        {/* Subtle Map Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#3341551a_1px,transparent_1px),linear-gradient(to_bottom,#3341551a_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />

        {/* Dynamic GeoJSON SVG Polygon Overlay */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 400 240"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="territoryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <circle
            cx="200"
            cy="120"
            r="92"
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.25"
            strokeWidth="1.2"
            strokeDasharray="4,4"
          />
          <polygon
            points={projected.svgPoints}
            fill="url(#territoryGrad)"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeDasharray="6,4"
          />
          <circle cx="200" cy="120" r="7" fill="#10b981" />
          <circle cx="200" cy="120" r="16" fill="#10b981" fillOpacity="0.25" className="animate-ping" />
        </svg>

        {/* Top Info Overlay */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="bg-slate-900/90 backdrop-blur-md px-3 sm:px-3.5 py-2 rounded-xl border border-slate-800 text-xs">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
              Market Corridor
            </span>
            <p className="font-bold text-white flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              {region}
            </p>
          </div>

          <div className="bg-slate-900/90 backdrop-blur-md px-3 sm:px-3.5 py-2 rounded-xl border border-slate-800 sm:text-right text-xs">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 block">
              Boundary Type
            </span>
            <p className="font-bold text-emerald-400 flex items-center gap-1 sm:justify-end mt-0.5">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              GeoJSON 2dsphere ({projected.vertexCount} pts)
            </p>
          </div>
        </div>

        {/* Center Target Indicator */}
        <div className="relative z-10 text-center pointer-events-none">
          <div className="inline-block bg-slate-950/90 backdrop-blur-md px-3 sm:px-4 py-1.5 rounded-full border border-emerald-500/40 shadow-lg text-[10px] sm:text-[11px] font-bold text-slate-200">
            Store Location & Protected Non-Compete Buffer (~{projected.spanKm} km span)
          </div>
        </div>

        {/* Bottom Coordinates Strip */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-800/80 gap-2">
          <span>Centroid: {formattedLat}, {formattedLng}</span>
          <span className="text-emerald-400 font-bold">100% Exclusivity Guaranteed by Franchisor</span>
        </div>
      </div>

      <p className="text-xs text-slate-500 leading-relaxed font-normal">
        The franchisor covenants that no other franchise unit, corporate outlet, or ghost kitchen delivery hub will be licensed within this demarcated boundary for the duration of the 10-year franchise term.
      </p>
    </div>
  );
};
