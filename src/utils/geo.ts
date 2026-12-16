import { RouteWaypoint, TouringRoute } from '../types';

/** Haversine distance between two lat/lng coordinates in km */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Bearing in degrees (0 = North, 90 = East, 180 = South, 270 = West) */
export function computeBearing(a: [number, number], b: [number, number]): number {
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

export interface InterpolatedPosition {
  lat: number;
  lng: number;
  bearing: number;
  progress: number; // 0..1
  segmentIndex: number;
  traveledPath: [number, number][];
}

/** Smoothly interpolate position along a polyline path given progress in [0, 1] */
export function interpolateAlongPath(path: [number, number][], rawProgress: number): InterpolatedPosition {
  const progress = Math.max(0, Math.min(1, rawProgress));
  if (path.length === 0) {
    return { lat: 18.78, lng: 98.98, bearing: 90, progress: 0, segmentIndex: 0, traveledPath: [] };
  }
  if (path.length === 1) {
    return { lat: path[0][0], lng: path[0][1], bearing: 90, progress, segmentIndex: 0, traveledPath: [path[0]] };
  }

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const len = haversineKm(path[i], path[i + 1]);
    segLengths.push(len);
    total += len;
  }

  if (total === 0) {
    return { lat: path[0][0], lng: path[0][1], bearing: 90, progress, segmentIndex: 0, traveledPath: [path[0]] };
  }

  const targetDist = total * progress;
  let acc = 0;

  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (acc + segLen >= targetDist || i === segLengths.length - 1) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, (targetDist - acc) / segLen)) : 0;
      const p1 = path[i];
      const p2 = path[i + 1];
      const lat = p1[0] + (p2[0] - p1[0]) * localT;
      const lng = p1[1] + (p2[1] - p1[1]) * localT;
      const bearing = computeBearing(p1, p2);
      const traveledPath = [...path.slice(0, i + 1), [lat, lng] as [number, number]];
      return { lat, lng, bearing, progress, segmentIndex: i, traveledPath };
    }
    acc += segLen;
  }

  const last = path[path.length - 1];
  const prev = path[path.length - 2];
  return {
    lat: last[0],
    lng: last[1],
    bearing: computeBearing(prev, last),
    progress: 1,
    segmentIndex: path.length - 2,
    traveledPath: [...path],
  };
}

/** Find progress [0..1] along a route corresponding to each waypoint */
export function getWaypointProgressMap(route: TouringRoute): Record<string, number> {
  const result: Record<string, number> = {};
  const maxKm = Math.max(1, route.distanceKm);
  route.waypoints.forEach((wp) => {
    result[wp.id] = Math.max(0, Math.min(1, wp.kmFromStart / maxKm));
  });
  return result;
}

/** Interpolate elevation based on route waypoints & current km */
export function interpolateElevation(waypoints: RouteWaypoint[], currentKm: number): number {
  if (waypoints.length === 0) return 0;
  const sorted = [...waypoints].sort((a, b) => a.kmFromStart - b.kmFromStart);
  if (currentKm <= sorted[0].kmFromStart) return sorted[0].elevationM;
  if (currentKm >= sorted[sorted.length - 1].kmFromStart) {
    return sorted[sorted.length - 1].elevationM;
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (currentKm >= a.kmFromStart && currentKm <= b.kmFromStart) {
      const span = Math.max(0.01, b.kmFromStart - a.kmFromStart);
      const t = (currentKm - a.kmFromStart) / span;
      return Math.round(a.elevationM + (b.elevationM - a.elevationM) * t);
    }
  }
  return sorted[0].elevationM;
}

/** Generate downloadable GPX XML for Royal Enfield Tripper / Garmin / OsmAnd */
export function exportRouteToGpx(route: TouringRoute): void {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const wptsXml = route.waypoints
    .map(
      (w) => `  <wpt lat="${w.lat.toFixed(6)}" lon="${w.lng.toFixed(6)}">
    <ele>${w.elevationM}</ele>
    <name>${esc(w.name)}</name>
    <desc>${esc(w.description)}</desc>
    <type>${esc(w.type)}</type>
  </wpt>`
    )
    .join('\n');

  const trkptsXml = route.path
    .map(([lat, lng]) => `      <trkpt lat="${lat.toFixed(6)}" lon="${lng.toFixed(6)}"></trkpt>`)
    .join('\n');

  const gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="GOATHERDER #เด็กเลี้ยงแพะ Royal Enfield Thailand Community" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${esc(route.name)}</name>
    <desc>${esc(route.summary)}</desc>
  </metadata>
${wptsXml}
  <trk>
    <name>${esc(route.name)}</name>
    <trkseg>
${trkptsXml}
    </trkseg>
  </trk>
</gpx>`;

  const blob = new Blob([gpx], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${route.code.toLowerCase()}-goatherder.gpx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
