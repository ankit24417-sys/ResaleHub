import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Line, Polygon, Circle } from 'react-native-svg';
import { MapPin, Shield } from 'lucide-react-native';
import { COLORS } from '@/theme/theme';

interface TerritoryMapMobileProps {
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

function projectPolygon(ring: number[][]) {
  const cleanRing = ring.length >= 3 ? ring : DEFAULT_POLYGON;
  const first = cleanRing[0];
  const last = cleanRing[cleanRing.length - 1];
  const isClosed = cleanRing.length > 3 && first[0] === last[0] && first[1] === last[1];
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

  const scale = 68 / maxExtent;
  const points = offsets
    .map((pt) => `${(160 + pt.x * scale).toFixed(1)},${(95 - pt.y * scale).toFixed(1)}`)
    .join(' ');
  const spanKm = (maxExtent * 2 * 111.32).toFixed(1);

  return {
    points,
    centroidLat,
    centroidLng,
    vertexCount: uniqueVerts.length,
    spanKm,
  };
}

export function TerritoryMapMobile({ region, brandName, coordinates }: TerritoryMapMobileProps) {
  const geometry = useMemo(() => {
    const ring = coordinates?.[0] ?? DEFAULT_POLYGON;
    return projectPolygon(ring);
  }, [coordinates]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Shield size={14} color={COLORS.gold} />
          <Text style={styles.headerTitle}>Protected GeoJSON Territory</Text>
        </View>
        <Text style={styles.spanBadge}>{geometry.spanKm} km span</Text>
      </View>

      <Svg width="100%" height={190} viewBox="0 0 320 190">
        <Rect x={0} y={0} width={320} height={190} fill={COLORS.vault} rx={6} />
        {[40, 80, 120, 160, 200, 240, 280].map((x) => (
          <Line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={190} stroke={COLORS.vaultRule} strokeWidth={0.6} />
        ))}
        {[38, 76, 114, 152].map((y) => (
          <Line key={`hy-${y}`} x1={0} y1={y} x2={320} y2={y} stroke={COLORS.vaultRule} strokeWidth={0.6} />
        ))}
        <Polygon
          points={geometry.points}
          fill="rgba(4, 120, 87, 0.35)"
          stroke={COLORS.emeraldBright}
          strokeWidth={2.5}
        />
        <Circle cx={160} cy={95} r={5} fill={COLORS.gold} />
      </Svg>

      <View style={styles.footer}>
        <View style={styles.locationRow}>
          <MapPin size={13} color={COLORS.emerald} />
          <Text style={styles.locationText}>
            {brandName ? `${brandName} • ` : ''}
            {region}
          </Text>
        </View>
        <Text style={styles.coordText}>
          {geometry.centroidLat.toFixed(4)}°, {geometry.centroidLng.toFixed(4)}° ({geometry.vertexCount} vertices)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.card,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.rule,
    overflow: 'hidden',
  },
  header: {
    backgroundColor: COLORS.vaultSurface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  spanBadge: {
    color: COLORS.gold,
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  footer: {
    padding: 10,
    backgroundColor: COLORS.mist,
    borderTopWidth: 1,
    borderTopColor: COLORS.ruleMuted,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.ink,
  },
  coordText: {
    fontSize: 11,
    color: COLORS.inkMuted,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
});
