'use client';

import React, { useMemo } from 'react';
import { MapPin, Shield, Layers } from 'lucide-react';

interface TerritoryMapProps {
  region: string;
  brandName?: string;
  coordinates?: number[][][];
  embedded?: boolean;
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

  const scale = 74 / maxExtent;
  const svgPoints = offsets
    .map((pt) => `${(200 + pt.x * scale).toFixed(1)},${(120 - pt.y * scale).toFixed(1)}`)
    .join(' ');

  const spanKm = (maxExtent * 2 * 111.32).toFixed(1);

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
  embedded = false,
}: TerritoryMapProps) => {
  const projected = useMemo(() => {
    const outerRing =
      coordinates?.[0] && coordinates[0].length >= 3
        ? coordinates[0]
        : DEFAULT_POLYGON;
    return projectPolygonToSvg(outerRing);
  }, [coordinates]);

  const formattedLat = `${Math.abs(projected.centroidLat).toFixed(4)}° ${
    projected.centroidLat >= 0 ? 'N' : 'S'
  }`;
  const formattedLng = `${Math.abs(projected.centroidLng).toFixed(4)}° ${
    projected.centroidLng >= 0 ? 'E' : 'W'
  }`;

  return (
    <div
      className={
        embedded
          ? 'pt-4 border-t border-folio-ruleMuted space-y-4'
          : 'bg-folio-sheet rounded-md p-5 sm:p-6 border border-folio-rule shadow-sm space-y-4'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-folio-ruleMuted gap-2">
        <h3 className="font-display font-bold text-base sm:text-lg text-folio-ink uppercase tracking-tight">
          GeoJSON Spatial Boundary
        </h3>
        <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-bold uppercase tracking-wider bg-folio-clearanceSoft text-folio-clearance border border-folio-clearance/25">
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span>{brandName} Protected Rights</span>
        </span>
      </div>

      {/* Institutional Deep-Navy Spatial Territory Viewport */}
      <div className="relative min-h-[17rem] sm:min-h-[19rem] w-full rounded-sm overflow-hidden bg-folio-vault border border-folio-vaultRule flex flex-col justify-between gap-3 p-4 sm:p-5">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E2F5955_1px,transparent_1px),linear-gradient(to_bottom,#1E2F5955_1px,transparent_1px)] bg-[size:2rem_2rem] pointer-events-none" />

        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 400 240"
          preserveAspectRatio="xMidYMid meet"
        >
          <circle
            cx="200"
            cy="120"
            r="92"
            fill="none"
            stroke="#34D399"
            strokeOpacity="0.22"
            strokeWidth="1"
            strokeDasharray="4,4"
          />
          <polygon
            points={projected.svgPoints}
            fill="#0B6850"
            fillOpacity="0.28"
            stroke="#34D399"
            strokeWidth="2"
            strokeDasharray="6,4"
          />
          <circle cx="200" cy="120" r="6" fill="#FBBF24" />
          <circle cx="200" cy="120" r="12" fill="none" stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>

        {/* Top Coordinates Summary */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="bg-folio-vaultSurface/95 px-3 py-2 rounded-sm border border-folio-vaultRule text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-folio-vaultMuted block">
              Market Corridor
            </span>
            <p className="font-bold text-white flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-folio-clearanceInk shrink-0" />
              <span>{region}</span>
            </p>
          </div>

          <div className="bg-folio-vaultSurface/95 px-3 py-2 rounded-sm border border-folio-vaultRule sm:text-right text-xs tabular-nums">
            <span className="text-[11px] font-bold uppercase tracking-wider text-folio-vaultMuted block">
              Boundary Specification
            </span>
            <p className="font-bold text-folio-clearanceInk flex items-center gap-1.5 sm:justify-end mt-0.5">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>GeoJSON 2dsphere ({projected.vertexCount} pts)</span>
            </p>
          </div>
        </div>

        <div className="relative z-10 text-center pointer-events-none">
          <span className="inline-block bg-folio-vault/95 px-3 py-1.5 rounded-sm border border-folio-goldInk/55 text-xs font-semibold text-folio-goldInk tabular-nums">
            Protected Non-Compete Buffer (~{projected.spanKm} km span)
          </span>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-mono text-folio-vaultMuted pt-2 border-t border-folio-vaultRule gap-1.5 tabular-nums">
          <span>
            Centroid: {formattedLat}, {formattedLng}
          </span>
          <span className="text-folio-clearanceInk font-semibold">
            Exclusive Operating Territory Protected
          </span>
        </div>
      </div>

      <p className="text-xs text-folio-inkSoft leading-relaxed max-w-[70ch]">
        The franchisor covenants that no other franchise unit, corporate outlet, or ghost kitchen delivery hub will be licensed within this demarcated boundary for the duration of the 10-year franchise term.
      </p>
    </div>
  );
};
