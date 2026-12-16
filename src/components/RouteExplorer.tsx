import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  BedDouble,
  CheckCircle2,
  Coffee,
  Compass,
  Download,
  Flag,
  Fuel,
  Gauge,
  Layers,
  Lock,
  MapPin,
  Mountain,
  Navigation,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROYAL_ENFIELD_MODELS } from '../data/models';
import { RouteWaypoint, TouringRoute, WaypointType } from '../types';
import {
  exportRouteToGpx,
  getWaypointProgressMap,
  interpolateAlongPath,
  interpolateElevation,
} from '../utils/geo';

type MapTileMode = 'dark' | 'topo' | 'street' | 'vector';

const WAYPOINT_META: Record<
  WaypointType,
  { label: string; shortLabel: string; color: string; bgClass: string; badgeText: string }
> = {
  start: {
    label: 'จุดเริ่มต้น',
    shortLabel: 'START',
    color: '#DA291C',
    bgClass: 'bg-[#DA291C]/20 text-red-300 border-[#DA291C]/50',
    badgeText: 'S',
  },
  rest_stop: {
    label: 'จุดพักรถ',
    shortLabel: 'จุดพักรถ',
    color: '#F59E0B',
    bgClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    badgeText: 'P',
  },
  cafe: {
    label: 'คาเฟ่ไบค์เกอร์',
    shortLabel: 'คาเฟ่',
    color: '#C9A45C',
    bgClass: 'bg-[#C9A45C]/20 text-[#e8ca85] border-[#C9A45C]/50',
    badgeText: 'C',
  },
  viewpoint: {
    label: 'จุดชมวิว',
    shortLabel: 'จุดชมวิว',
    color: '#A855F7',
    bgClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    badgeText: 'V',
  },
  fuel: {
    label: 'ปั๊มน้ำมัน',
    shortLabel: 'ปั๊มน้ำมัน',
    color: '#38BDF8',
    bgClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    badgeText: 'F',
  },
  accommodation: {
    label: 'ที่พักระหว่างทาง',
    shortLabel: 'ที่พัก',
    color: '#10B981',
    bgClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    badgeText: 'H',
  },
  finish: {
    label: 'จุดหมายปลายทาง',
    shortLabel: 'FINISH',
    color: '#EF4444',
    bgClass: 'bg-red-500/20 text-red-200 border-red-500/50',
    badgeText: '★',
  },
};

const TILE_CONFIG: Record<
  Exclude<MapTileMode, 'vector'>,
  { url: string; attribution: string; label: string; className?: string }
> = {
  // OpenStreetMap tiles darkened with CSS (see .tiles-dark), because CARTO's dark tiles now need an API key.
  dark: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap',
    label: 'Dark Expedition',
    className: 'tiles-dark',
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap &copy; OpenTopoMap',
    label: 'Topo ภูเขา',
  },
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap',
    label: 'Street Map',
  },
};

function createMotorcycleDivIcon(bearingDeg: number): L.DivIcon {
  // SVG motorcycle oriented upward (North = 0 deg) so rotating by bearingDeg aligns nose with travel direction
  const html = `
    <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
      <div class="moto-beacon-ring"></div>
      <div class="re-moto-rotator" style="transform:rotate(${bearingDeg.toFixed(1)}deg);transition:transform 70ms linear;width:36px;height:36px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 8px rgba(218,41,28,0.85));">
        <svg viewBox="0 0 40 40" width="36" height="36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <!-- Headlight Beam -->
          <path d="M16 9L11 0H29L24 9H16Z" fill="url(#reBeam)" opacity="0.7"/>
          <!-- Front Wheel -->
          <rect x="18" y="6" width="4" height="8" rx="2" fill="#111111" stroke="#FFFFFF" stroke-width="1.2"/>
          <!-- Handlebar -->
          <path d="M11 14H29" stroke="#E5E7EB" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="11" cy="14" r="1.4" fill="#DA291C"/>
          <circle cx="29" cy="14" r="1.4" fill="#DA291C"/>
          <!-- Royal Enfield Teardrop Tank -->
          <ellipse cx="20" cy="19" rx="4.6" ry="5.5" fill="#DA291C" stroke="#FFFFFF" stroke-width="1.2"/>
          <path d="M20 14.5V23.5" stroke="#C9A45C" stroke-width="1.1"/>
          <!-- Rider Helmet -->
          <circle cx="20" cy="22.5" r="4.2" fill="#18181B" stroke="#C9A45C" stroke-width="1.4"/>
          <path d="M17.2 20.5C18.5 19.3 21.5 19.3 22.8 20.5" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/>
          <!-- Panniers / Touring Bags -->
          <rect x="12.5" y="25" width="3.5" height="7" rx="1" fill="#27272A" stroke="#C9A45C" stroke-width="0.9"/>
          <rect x="24" y="25" width="3.5" height="7" rx="1" fill="#27272A" stroke="#C9A45C" stroke-width="0.9"/>
          <!-- Rear Wheel -->
          <rect x="18" y="27" width="4" height="8" rx="2" fill="#111111" stroke="#FFFFFF" stroke-width="1.2"/>
          <defs>
            <linearGradient id="reBeam" x1="20" y1="9" x2="20" y2="0" gradientUnits="userSpaceOnUse">
              <stop stop-color="#FDE68A" stop-opacity="0.9"/>
              <stop offset="1" stop-color="#FDE68A" stop-opacity="0"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  `;
  return L.divIcon({
    html,
    className: 're-moto-marker',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
}

function createWaypointDivIcon(wp: RouteWaypoint, isActive: boolean): L.DivIcon {
  const meta = WAYPOINT_META[wp.type];
  const size = isActive ? 32 : 24;
  const html = `
    <div style="
      width:${size}px;height:${size}px;border-radius:9999px;
      background:${isActive ? meta.color : '#141414'};
      border:2px solid ${meta.color};
      color:${isActive ? '#000000' : '#FFFFFF'};
      font-weight:800;font-size:${isActive ? '12px' : '10px'};
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 0 ${isActive ? '18px' : '8px'} ${meta.color}88;
      font-family:Montserrat,sans-serif;
      transition:all 150ms ease;
    ">${meta.badgeText}</div>
  `;
  return L.divIcon({
    html,
    className: 're-wp-marker',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

const WaypointIconGlyph: React.FC<{ type: WaypointType; className?: string }> = ({
  type,
  className = 'w-4 h-4',
}) => {
  switch (type) {
    case 'start':
      return <Flag className={className} />;
    case 'finish':
      return <Flag className={className} />;
    case 'cafe':
      return <Coffee className={className} />;
    case 'rest_stop':
      return <Compass className={className} />;
    case 'viewpoint':
      return <Mountain className={className} />;
    case 'fuel':
      return <Fuel className={className} />;
    case 'accommodation':
      return <BedDouble className={className} />;
  }
};

/** Offline-safe Tactical Vector SVG Map that renders exact GPS path & animated motorcycle */
const TacticalVectorMap: React.FC<{
  route: TouringRoute;
  progress: number;
  activeWaypointId: string | null;
  onSelectWaypoint: (wp: RouteWaypoint) => void;
}> = ({ route, progress, activeWaypointId, onSelectWaypoint }) => {
  const interp = useMemo(() => interpolateAlongPath(route.path, progress), [route.path, progress]);

  const bounds = useMemo(() => {
    const lats = [...route.path.map((p) => p[0]), ...route.waypoints.map((w) => w.lat)];
    const lngs = [...route.path.map((p) => p[1]), ...route.waypoints.map((w) => w.lng)];
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const padLat = Math.max(0.03, (maxLat - minLat) * 0.16);
    const padLng = Math.max(0.03, (maxLng - minLng) * 0.16);
    return {
      minLat: minLat - padLat,
      maxLat: maxLat + padLat,
      minLng: minLng - padLng,
      maxLng: maxLng + padLng,
    };
  }, [route]);

  const W = 800;
  const H = 480;
  const project = (lat: number, lng: number) => {
    const x = ((lng - bounds.minLng) / Math.max(0.0001, bounds.maxLng - bounds.minLng)) * (W - 80) + 40;
    const y = (1 - (lat - bounds.minLat) / Math.max(0.0001, bounds.maxLat - bounds.minLat)) * (H - 80) + 40;
    return { x, y };
  };

  const fullPoints = route.path.map(([lat, lng]) => {
    const p = project(lat, lng);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  });

  const traveledPoints = interp.traveledPath.map(([lat, lng]) => {
    const p = project(lat, lng);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  });

  const bikePos = project(interp.lat, interp.lng);

  return (
    <div className="relative w-full h-full bg-[#0b0d10] overflow-hidden select-none">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <pattern id="reGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1b1f26" strokeWidth="1" />
          </pattern>
          <filter id="redGlow">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={W} height={H} fill="url(#reGrid)" />

        {/* Stylized Topographic Contour Rings */}
        <g opacity="0.22" stroke="#C9A45C" fill="none" strokeWidth="1">
          <ellipse cx="230" cy="180" rx="180" ry="95" />
          <ellipse cx="230" cy="180" rx="125" ry="62" />
          <ellipse cx="590" cy="310" rx="200" ry="110" />
          <ellipse cx="590" cy="310" rx="135" ry="70" />
          <ellipse cx="440" cy="130" rx="140" ry="60" />
        </g>

        {/* Full Remaining Route */}
        <polyline
          points={fullPoints.join(' ')}
          fill="none"
          stroke="#52525B"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points={fullPoints.join(' ')}
          fill="none"
          stroke="#C9A45C"
          strokeWidth="2"
          strokeDasharray="7 7"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />

        {/* Traveled Route Glow */}
        {traveledPoints.length > 1 && (
          <polyline
            points={traveledPoints.join(' ')}
            fill="none"
            stroke="#DA291C"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#redGlow)"
          />
        )}

        {/* Waypoints */}
        {route.waypoints.map((wp) => {
          const pos = project(wp.lat, wp.lng);
          const meta = WAYPOINT_META[wp.type];
          const isActive = wp.id === activeWaypointId;
          return (
            <g
              key={wp.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              onClick={() => onSelectWaypoint(wp)}
              style={{ cursor: 'pointer' }}
            >
              <circle
                r={isActive ? 14 : 10}
                fill={isActive ? meta.color : '#141414'}
                stroke={meta.color}
                strokeWidth="2.5"
              />
              <text
                textAnchor="middle"
                dy="4"
                fill={isActive ? '#000' : '#FFF'}
                fontSize="10"
                fontWeight="800"
                fontFamily="Montserrat, sans-serif"
              >
                {meta.badgeText}
              </text>
              <g transform="translate(0, -20)">
                <rect
                  x="-64"
                  y="-14"
                  width="128"
                  height="18"
                  rx="2"
                  fill="rgba(11,11,11,0.88)"
                  stroke={isActive ? meta.color : '#2c2c2c'}
                  strokeWidth="1"
                />
                <text
                  textAnchor="middle"
                  y="-2"
                  fill="#F4F4F5"
                  fontSize="9.5"
                  fontFamily="Noto Sans Thai, sans-serif"
                >
                  {wp.name.length > 20 ? `${wp.name.slice(0, 19)}…` : wp.name}
                </text>
              </g>
            </g>
          );
        })}

        {/* Animated Motorcycle Marker */}
        <g transform={`translate(${bikePos.x}, ${bikePos.y})`}>
          <circle r="20" fill="#DA291C" opacity="0.22">
            <animate attributeName="r" values="12;26;12" dur="1.7s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.45;0.05;0.45" dur="1.7s" repeatCount="indefinite" />
          </circle>
          <g transform={`rotate(${interp.bearing})`}>
            <polygon points="-5,-10 -12,-28 12,-28 5,-10" fill="#FDE68A" opacity="0.32" />
            <rect x="-2.5" y="-14" width="5" height="9" rx="2" fill="#111" stroke="#fff" strokeWidth="1.2" />
            <line x1="-10" y1="-5" x2="10" y2="-5" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="0" cy="0" rx="5" ry="6.5" fill="#DA291C" stroke="#fff" strokeWidth="1.2" />
            <circle cx="0" cy="4" r="4.5" fill="#18181B" stroke="#C9A45C" strokeWidth="1.4" />
            <rect x="-2.5" y="9" width="5" height="9" rx="2" fill="#111" stroke="#fff" strokeWidth="1.2" />
          </g>
        </g>
      </svg>

      <div className="absolute bottom-2 left-3 text-[10px] font-display uppercase tracking-wider text-zinc-400 bg-black/75 px-2 py-1 rounded-sm border border-[#2a2a2a]">
        Tactical Vector Mode • Offline-Safe GPS Projection ({route.code})
      </div>
    </div>
  );
};

export const RouteExplorer: React.FC = () => {
  const {
    routes,
    selectedRouteId,
    setSelectedRouteId,
    currentRole,
    requireMember,
    addWaypointToRoute,
    toggleVerifyWaypoint,
    deleteWaypoint,
    pushToast,
  } = useApp();

  const route = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? routes[0],
    [routes, selectedRouteId]
  );

  // Simulation State
  const [progress, setProgress] = useState<number>(0); // 0..1
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(2);
  const [tileMode, setTileMode] = useState<MapTileMode>('dark');
  const [followCamera, setFollowCamera] = useState<boolean>(false);
  const [autoPauseAtStops, setAutoPauseAtStops] = useState<boolean>(true);
  const [selectedBikeId, setSelectedBikeId] = useState<string>(ROYAL_ENFIELD_MODELS[0].id);

  // Selected / Arrived Waypoint
  const [activeWaypointId, setActiveWaypointId] = useState<string | null>(route.waypoints[0]?.id ?? null);
  const [arrivedBannerWp, setArrivedBannerWp] = useState<RouteWaypoint | null>(null);
  const [waypointFilter, setWaypointFilter] = useState<'all' | 'rest' | 'accommodation' | 'viewpoint' | 'fuel'>('all');

  // Add Waypoint Modal State
  const [showAddWpModal, setShowAddWpModal] = useState<boolean>(false);
  const [newWpName, setNewWpName] = useState('');
  const [newWpType, setNewWpType] = useState<WaypointType>('cafe');
  const [newWpKm, setNewWpKm] = useState<number>(Math.round(route.distanceKm / 2));
  const [newWpElev, setNewWpElev] = useState<number>(850);
  const [newWpDesc, setNewWpDesc] = useState('');
  const [newWpPrice, setNewWpPrice] = useState('80 – 150 บาท');
  const [newWpAmenities, setNewWpAmenities] = useState('ที่จอดมอเตอร์ไซค์พื้นเรียบ, ห้องน้ำสะอาด, กาแฟสด');

  const selectedBike = useMemo(
    () => ROYAL_ENFIELD_MODELS.find((m) => m.id === selectedBikeId) ?? ROYAL_ENFIELD_MODELS[0],
    [selectedBikeId]
  );

  const wpProgressMap = useMemo(() => getWaypointProgressMap(route), [route]);
  const lastPassedWpIdxRef = useRef<number>(0);
  const progressRef = useRef<number>(0);

  const updateProgress = (val: number) => {
    progressRef.current = val;
    setProgress(val);
  };

  // Reset simulation smoothly when route changes
  useEffect(() => {
    updateProgress(0);
    setIsPlaying(true);
    setArrivedBannerWp(null);
    setActiveWaypointId(route.waypoints[0]?.id ?? null);
    lastPassedWpIdxRef.current = 0;
    setNewWpKm(Math.round(route.distanceKm / 2));
  }, [route.id]);

  // Animation loop for smooth 60fps motorcycle riding along waypoints (StrictMode-pure)
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let prevTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.08, (now - prevTime) / 1000);
      prevTime = now;

      // Full route takes ~28 seconds at 1x speed
      const prev = progressRef.current;
      const next = prev + (dt / 28) * speedMultiplier;

      // Detect crossing waypoints
      const sortedWps = route.waypoints;
      for (let i = 1; i < sortedWps.length; i++) {
        const wp = sortedWps[i];
        const wpProg = wpProgressMap[wp.id] ?? 0;
        if (prev < wpProg && next >= wpProg && i > lastPassedWpIdxRef.current) {
          lastPassedWpIdxRef.current = i;
          setActiveWaypointId(wp.id);
          setArrivedBannerWp(wp);
          if (autoPauseAtStops && wp.type !== 'finish') {
            updateProgress(wpProg);
            setIsPlaying(false);
            return;
          }
        }
      }

      if (next >= 1) {
        updateProgress(1);
        setIsPlaying(false);
        const finishWp = sortedWps[sortedWps.length - 1];
        if (finishWp) {
          setActiveWaypointId(finishWp.id);
          setArrivedBannerWp(finishWp);
        }
        return;
      }

      updateProgress(next);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speedMultiplier, route, wpProgressMap, autoPauseAtStops]);

  // Live interpolated telemetry
  const currentInterp = useMemo(() => interpolateAlongPath(route.path, progress), [route.path, progress]);
  const currentKm = Number((progress * route.distanceKm).toFixed(1));
  const remainingKm = Number(Math.max(0, route.distanceKm - currentKm).toFixed(1));
  const currentElevation = useMemo(
    () => interpolateElevation(route.waypoints, currentKm),
    [route.waypoints, currentKm]
  );

  // Realistic simulated cruising speed based on elevation slope & active state
  const simulatedSpeedKmh = useMemo(() => {
    if (!isPlaying) return 0;
    const base = route.difficulty === 'มือใหม่ขี่สบาย' ? 76 : route.difficulty === 'ปานกลาง' ? 62 : 52;
    const wave = Math.round(Math.sin(progress * Math.PI * 10) * 11);
    return Math.max(28, base + wave);
  }, [isPlaying, progress, route.difficulty]);

  // Dynamic Fuel calculation with automatic refill at fuel waypoints!
  const fuelTelemetry = useMemo(() => {
    const maxRangeKm = selectedBike.tankCapacityL * selectedBike.avgKmPerLiter;
    const passedFuelWps = route.waypoints.filter(
      (w) => (w.type === 'fuel' || w.type === 'start') && w.kmFromStart <= currentKm
    );
    const lastRefuelKm = passedFuelWps.length > 0 ? passedFuelWps[passedFuelWps.length - 1].kmFromStart : 0;
    const kmSinceFuel = Math.max(0, currentKm - lastRefuelKm);
    const pct = Math.max(5, Math.min(100, Math.round((1 - kmSinceFuel / maxRangeKm) * 100)));
    const estRangeLeftKm = Math.max(0, Math.round(maxRangeKm - kmSinceFuel));
    return { pct, estRangeLeftKm, maxRangeKm: Math.round(maxRangeKm), lowFuel: pct <= 25 };
  }, [selectedBike, route.waypoints, currentKm]);

  // Next upcoming waypoint
  const nextWaypoint = useMemo(() => {
    return route.waypoints.find((w) => w.kmFromStart > currentKm + 0.5) ?? route.waypoints[route.waypoints.length - 1];
  }, [route.waypoints, currentKm]);

  // Jump motorcycle to a specific waypoint
  const jumpToWaypoint = (wp: RouteWaypoint) => {
    const wpIdx = route.waypoints.findIndex((w) => w.id === wp.id);
    const wpProg = wpProgressMap[wp.id] ?? 0;
    lastPassedWpIdxRef.current = Math.max(0, wpIdx);
    updateProgress(wpProg);
    setActiveWaypointId(wp.id);
    setArrivedBannerWp(wp);
    setIsPlaying(false);
  };

  // --- Leaflet Map Integration ---
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const baseLineRef = useRef<L.Polyline | null>(null);
  const traveledLineRef = useRef<L.Polyline | null>(null);
  const bikeMarkerRef = useRef<L.Marker | null>(null);
  const wpLayerGroupRef = useRef<L.LayerGroup | null>(null);

  const destroyLeafletMap = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    tileLayerRef.current = null;
    baseLineRef.current = null;
    traveledLineRef.current = null;
    bikeMarkerRef.current = null;
    wpLayerGroupRef.current = null;
  };

  // Initialize Leaflet Map once when in non-vector mode + ResizeObserver for smooth responsive scaling
  useEffect(() => {
    if (tileMode === 'vector') {
      destroyLeafletMap();
      return;
    }

    const container = mapContainerRef.current;
    if (!container) return;

    if (!mapInstanceRef.current) {
      const map = L.map(container, {
        zoomControl: true,
        scrollWheelZoom: true,
        attributionControl: true,
      });
      mapInstanceRef.current = map;
      wpLayerGroupRef.current = L.layerGroup().addTo(map);
    }

    const map = mapInstanceRef.current;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    const cfg = TILE_CONFIG[tileMode];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      className: cfg.className,
      maxZoom: 18,
    }).addTo(map);

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
    };
  }, [tileMode]);

  // Cleanup Leaflet on unmount
  useEffect(() => {
    return () => {
      destroyLeafletMap();
    };
  }, []);

  // Draw route polylines & waypoints whenever route or activeWaypoint changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || tileMode === 'vector') return;

    if (baseLineRef.current) map.removeLayer(baseLineRef.current);
    if (traveledLineRef.current) map.removeLayer(traveledLineRef.current);

    baseLineRef.current = L.polyline(route.path, {
      color: '#C9A45C',
      weight: 4,
      opacity: 0.72,
      dashArray: '8 8',
    }).addTo(map);

    traveledLineRef.current = L.polyline(currentInterp.traveledPath, {
      color: '#DA291C',
      weight: 5,
      opacity: 0.96,
    }).addTo(map);

    const bounds = L.latLngBounds(route.path);
    map.fitBounds(bounds, { padding: [42, 42] });

    // Create / reset bike marker
    if (bikeMarkerRef.current) {
      map.removeLayer(bikeMarkerRef.current);
      bikeMarkerRef.current = null;
    }
    bikeMarkerRef.current = L.marker([currentInterp.lat, currentInterp.lng], {
      icon: createMotorcycleDivIcon(currentInterp.bearing),
      zIndexOffset: 1000,
    }).addTo(map);
  }, [route.id, route.path, tileMode]);

  // Render Waypoint Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = wpLayerGroupRef.current;
    if (!map || !group || tileMode === 'vector') return;

    group.clearLayers();
    route.waypoints.forEach((wp) => {
      const isActive = wp.id === activeWaypointId;
      const marker = L.marker([wp.lat, wp.lng], {
        icon: createWaypointDivIcon(wp, isActive),
        zIndexOffset: isActive ? 500 : 100,
      });
      marker.on('click', () => {
        jumpToWaypoint(wp);
      });
      marker.bindTooltip(
        `<div style="font-family:'Noto Sans Thai',sans-serif;font-size:11px;font-weight:600;">${wp.name} (${wp.kmFromStart} กม.)</div>`,
        { direction: 'top', offset: [0, -12] }
      );
      marker.addTo(group);
    });
  }, [route.waypoints, activeWaypointId, tileMode]);

  // Update Bike Marker position + Red Traveled Polyline on every frame!
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || tileMode === 'vector') return;

    if (bikeMarkerRef.current) {
      bikeMarkerRef.current.setLatLng([currentInterp.lat, currentInterp.lng]);
      const el = bikeMarkerRef.current.getElement();
      const rot = el?.querySelector<HTMLElement>('.re-moto-rotator');
      if (rot) {
        rot.style.transform = `rotate(${currentInterp.bearing.toFixed(1)}deg)`;
      }
    }
    if (traveledLineRef.current) {
      traveledLineRef.current.setLatLngs(currentInterp.traveledPath);
    }
    if (followCamera && isPlaying) {
      map.panTo([currentInterp.lat, currentInterp.lng], { animate: true, duration: 0.25 });
    }
  }, [currentInterp, followCamera, isPlaying, tileMode]);

  const filteredWaypoints = useMemo(() => {
    return route.waypoints.filter((wp) => {
      if (waypointFilter === 'all') return true;
      if (waypointFilter === 'rest') return wp.type === 'rest_stop' || wp.type === 'cafe';
      return wp.type === waypointFilter;
    });
  }, [route.waypoints, waypointFilter]);

  const handleOpenAddWaypoint = () => {
    if (!requireMember('เพิ่มจุดพักรถ/ที่พักใหม่บนแผนที่')) return;
    setShowAddWpModal(true);
  };

  const handleCreateWaypoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWpName.trim()) return;
    const clampedKm = Math.max(1, Math.min(route.distanceKm - 1, Number(newWpKm) || 10));
    const ratio = clampedKm / Math.max(1, route.distanceKm);
    const pos = interpolateAlongPath(route.path, ratio);
    const ok = addWaypointToRoute(route.id, {
      name: newWpName.trim(),
      type: newWpType,
      lat: pos.lat,
      lng: pos.lng,
      elevationM: Number(newWpElev) || 600,
      kmFromStart: clampedKm,
      description: newWpDesc.trim() || 'จุดแวะพักแนะนำโดยสมาชิกคอมมูนิตี้ #เด็กเลี้ยงแพะ',
      highlights: ['จุดพักแนะนำโดยไบค์เกอร์จริง', 'เส้นทางวิวสวย'],
      bikerAmenities: newWpAmenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      openHours: '07:00 – 18:00 น.',
      priceRange: newWpPrice.trim() || '60 – 150 บาท',
      rating: 4.8,
    });
    if (ok) {
      setShowAddWpModal(false);
      setNewWpName('');
      setNewWpDesc('');
    }
  };

  // Elevation SVG profile points
  const elevationSvg = useMemo(() => {
    const wps = [...route.waypoints].sort((a, b) => a.kmFromStart - b.kmFromStart);
    const maxEle = Math.max(1000, ...wps.map((w) => w.elevationM)) * 1.08;
    const minEle = Math.max(0, Math.min(...wps.map((w) => w.elevationM)) - 120);
    const spanEle = Math.max(200, maxEle - minEle);
    const pts = wps.map((w) => {
      const x = (w.kmFromStart / Math.max(1, route.distanceKm)) * 100;
      const y = 92 - ((w.elevationM - minEle) / spanEle) * 76;
      return { x, y, wp: w };
    });
    const lineD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    const areaD = `${lineD} L 100 100 L 0 100 Z`;
    const bikeX = progress * 100;
    const bikeY = 92 - ((currentElevation - minEle) / spanEle) * 76;
    return { pts, lineD, areaD, bikeX, bikeY };
  }, [route, progress, currentElevation]);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-7 space-y-5">
      {/* Header Title Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-display uppercase tracking-widest text-[#DA291C] font-bold">
            <Navigation className="w-3.5 h-3.5" />
            <span>INTERACTIVE WAYPOINT RIDE SIMULATOR</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            เส้นทางแนะนำ แหล่งพักรถ & ที่พักระหว่างทาง
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            จำลองมอเตอร์ไซค์ Royal Enfield วิ่งจริงตามจุด Waypoint พร้อมเช็กความสูง ระยะน้ำมัน และจุดจอดปลอดภัย
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportRouteToGpx(route);
              pushToast(`ดาวน์โหลดไฟล์ ${route.code}.gpx สำเร็จ! นำเข้า Tripper / Garmin ได้ทันที`, 'success');
            }}
            className="px-3 py-2 text-xs font-semibold rounded-sm bg-[#181818] hover:bg-[#242424] border border-[#303030] text-zinc-200 flex items-center gap-1.5 transition"
          >
            <Download className="w-3.5 h-3.5 text-[#C9A45C]" />
            Export .GPX
          </button>
          <button
            type="button"
            onClick={handleOpenAddWaypoint}
            className="re-btn-primary px-3.5 py-2 text-xs rounded-sm flex items-center gap-1.5"
          >
            {currentRole === 'guest' ? <Lock className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            เพิ่มจุดพักรถ / ที่พัก
          </button>
        </div>
      </div>

      {/* Horizontal Route Picker Cards */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
        {routes.map((r) => {
          const selected = r.id === route.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRouteId(r.id)}
              className={`shrink-0 w-[250px] sm:w-[270px] text-left p-3 rounded-sm border transition ${
                selected
                  ? 'bg-[#1C1414] border-[#DA291C] shadow-[0_0_20px_rgba(218,41,28,0.2)]'
                  : 'bg-[#141414] border-[#282828] hover:border-zinc-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-display uppercase tracking-wider">
                <span className={selected ? 'text-[#ff6b61] font-bold' : 'text-zinc-400'}>{r.region}</span>
                <span className="px-1.5 py-0.5 rounded-xs bg-black/60 text-[#C9A45C] border border-[#2c2c2c]">
                  {r.distanceKm} กม.
                </span>
              </div>
              <div className="font-semibold text-sm text-white mt-1.5 line-clamp-1">{r.name}</div>
              <div className="flex items-center gap-3 text-[11px] text-zinc-400 mt-1.5 font-mono-num">
                <span>{r.curvesCount} โค้ง</span>
                <span>•</span>
                <span>สูงสุด {r.maxElevationM} ม.</span>
                <span>•</span>
                <span>{r.waypoints.length} จุด</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Road Alert Strip if present */}
      {route.roadAlert && (
        <div className="flex items-start gap-2.5 bg-amber-950/35 border border-amber-600/40 rounded-sm px-3.5 py-2.5 text-xs sm:text-sm text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-300">แจ้งเตือนสภาพเส้นทาง: </strong>
            {route.roadAlert}
          </div>
        </div>
      )}

      {/* Main Split-Screen Map Studio (Desktop: 8 cols map + 4 cols Telemetry & Waypoint Timeline) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Interactive Map Canvas + Playback Deck */}
        <div className="lg:col-span-8 bg-[#141414] border border-[#2B2B2B] rounded-sm overflow-hidden shadow-2xl">
          {/* Map Top Bar: Tile Layer Switcher + Bike Selector */}
          <div className="px-3 sm:px-4 py-2.5 bg-black/85 border-b border-[#262626] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Layers className="w-3.5 h-3.5 text-zinc-400 mr-0.5" />
              {(['dark', 'topo', 'street', 'vector'] as MapTileMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setTileMode(mode)}
                  className={`px-2 py-1 text-[11px] font-medium rounded-xs border transition ${
                    tileMode === mode
                      ? 'bg-[#DA291C] text-white border-[#DA291C]'
                      : 'bg-[#181818] text-zinc-400 border-[#2c2c2c] hover:text-white'
                  }`}
                >
                  {mode === 'vector' ? 'Vector (Offline)' : TILE_CONFIG[mode].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-400 hidden sm:inline">รถที่ใช้วิ่ง:</span>
              <select
                value={selectedBikeId}
                onChange={(e) => setSelectedBikeId(e.target.value)}
                className="bg-[#181818] border border-[#323232] rounded-xs px-2 py-1 text-xs text-white focus:border-[#DA291C] outline-none"
                aria-label="เลือกรุ่นรถจำลองการวิ่ง"
              >
                {ROYAL_ENFIELD_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.tankCapacityL}L)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Map Area */}
          <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[490px] bg-[#0c0d0f]">
            {tileMode === 'vector' ? (
              <TacticalVectorMap
                route={route}
                progress={progress}
                activeWaypointId={activeWaypointId}
                onSelectWaypoint={jumpToWaypoint}
              />
            ) : (
              <div ref={mapContainerRef} className="w-full h-full z-10" />
            )}

            {/* Floating Royal Enfield Tripper-Style Mini Telemetry Overlay (Top-Right) */}
            <div className="pointer-events-none absolute top-3 right-3 z-[400] flex flex-col gap-1.5 items-end">
              <div className="pointer-events-auto bg-black/85 backdrop-blur-md border border-[#2f2f2f] rounded-sm px-3 py-2 shadow-xl min-w-[148px]">
                <div className="flex items-center justify-between gap-2 text-[10px] font-display uppercase tracking-wider text-zinc-400">
                  <span className="flex items-center gap-1 text-[#ff6b61] font-bold">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isPlaying ? 'bg-[#DA291C] animate-pulse' : 'bg-amber-400'
                      }`}
                    />
                    {isPlaying ? 'RIDING' : progress >= 1 ? 'ARRIVED' : 'PIT-STOP'}
                  </span>
                  <span>{Math.round(progress * 100)}%</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-1.5 font-mono-num">
                  <div>
                    <div className="text-lg font-black font-display text-white leading-none">
                      {simulatedSpeedKmh}
                    </div>
                    <div className="text-[10px] text-zinc-400">กม./ชม.</div>
                  </div>
                  <div>
                    <div className="text-lg font-black font-display text-[#C9A45C] leading-none">
                      {currentElevation}
                    </div>
                    <div className="text-[10px] text-zinc-400">เมตร (ASL)</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Arrived Waypoint Interactive Pop-up Card (Bottom Overlay on Map) */}
            {arrivedBannerWp && (
              <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md z-[450] bg-[#121212]/95 backdrop-blur-md border border-[#DA291C]/70 rounded-sm p-3 shadow-2xl">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-xs border ${
                        WAYPOINT_META[arrivedBannerWp.type].bgClass
                      }`}
                    >
                      {WAYPOINT_META[arrivedBannerWp.type].label}
                    </span>
                    <span className="text-[11px] text-zinc-400 font-mono-num">
                      กม. {arrivedBannerWp.kmFromStart} • สูง {arrivedBannerWp.elevationM} ม.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setArrivedBannerWp(null)}
                    className="text-zinc-400 hover:text-white"
                    aria-label="ปิดป้ายจุดแวะ"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="font-bold text-sm text-white mt-1.5">{arrivedBannerWp.name}</h3>
                <p className="text-xs text-zinc-300 mt-1 line-clamp-2">{arrivedBannerWp.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {arrivedBannerWp.bikerAmenities.slice(0, 3).map((a) => (
                    <span
                      key={a}
                      className="text-[10px] px-1.5 py-0.5 rounded-xs bg-[#1e1e1e] text-zinc-200 border border-[#303030]"
                    >
                      ✓ {a}
                    </span>
                  ))}
                </div>
                {progress < 1 && !isPlaying && (
                  <button
                    type="button"
                    onClick={() => {
                      setArrivedBannerWp(null);
                      setIsPlaying(true);
                    }}
                    className="mt-2.5 w-full re-btn-primary py-1.5 rounded-xs text-xs flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    ขี่ต่อไปยังจุดถัดไป (Resume Ride)
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Playback Controls + Elevation Scrubber Deck */}
          <div className="p-3 sm:p-4 bg-[#111111] border-t border-[#262626] space-y-3">
            {/* Control Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (progress >= 1) {
                      updateProgress(0);
                      lastPassedWpIdxRef.current = 0;
                      setArrivedBannerWp(null);
                      setIsPlaying(true);
                    } else {
                      if (!isPlaying) setArrivedBannerWp(null);
                      setIsPlaying((p) => !p);
                    }
                  }}
                  className="re-btn-primary px-4 py-2 rounded-sm text-xs sm:text-sm flex items-center gap-1.5"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      พักรถ (Pause)
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      {progress >= 1 ? 'วิ่งใหม่อีกรอบ' : 'เริ่มขี่ตาม Waypoint'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    updateProgress(0);
                    lastPassedWpIdxRef.current = 0;
                    setArrivedBannerWp(null);
                    setActiveWaypointId(route.waypoints[0]?.id ?? null);
                    setIsPlaying(true);
                  }}
                  className="p-2 rounded-sm bg-[#1c1c1c] hover:bg-[#2a2a2a] border border-[#303030] text-zinc-300 transition"
                  title="เริ่มจากจุดสตาร์ทใหม่"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Speed Multiplier */}
                <div className="flex items-center bg-[#181818] border border-[#2c2c2c] rounded-sm p-0.5">
                  {[1, 2, 4, 8].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSpeedMultiplier(spd)}
                      className={`px-2 py-1 text-[11px] font-display font-bold rounded-xs transition ${
                        speedMultiplier === spd
                          ? 'bg-[#DA291C] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Behavior Toggles */}
              <div className="flex items-center gap-3 text-xs text-zinc-300">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={autoPauseAtStops}
                    onChange={(e) => setAutoPauseAtStops(e.target.checked)}
                    className="accent-[#DA291C]"
                  />
                  <span>แวะโชว์เมื่อถึงจุดพัก</span>
                </label>
                {tileMode !== 'vector' && (
                  <label className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={followCamera}
                      onChange={(e) => setFollowCamera(e.target.checked)}
                      className="accent-[#DA291C]"
                    />
                    <span>กล้องตามรถ</span>
                  </label>
                )}
              </div>
            </div>

            {/* Interactive Elevation Profile + Slider Scrubber */}
            <div className="bg-[#0B0B0B] border border-[#242424] rounded-sm p-2.5">
              <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1 font-mono-num">
                <span>โปรไฟล์ความสูงเส้นทาง (คลิกหรือเลื่อนเพื่อย้ายรถ)</span>
                <span className="text-zinc-200">
                  วิ่งแล้ว <strong className="text-[#ff6b61]">{currentKm} กม.</strong> / เหลือ {remainingKm} กม.
                </span>
              </div>

              <div className="relative h-16 w-full">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                  <defs>
                    <linearGradient id="elevFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#DA291C" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#DA291C" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <path d={elevationSvg.areaD} fill="url(#elevFill)" />
                  <path d={elevationSvg.lineD} fill="none" stroke="#C9A45C" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
                  {elevationSvg.pts.map((pt) => (
                    <circle
                      key={pt.wp.id}
                      cx={pt.x}
                      cy={pt.y}
                      r="1.8"
                      fill={pt.wp.id === activeWaypointId ? '#DA291C' : '#ffffff'}
                    />
                  ))}
                  {/* Live bike dot on mountain slope */}
                  <line
                    x1={elevationSvg.bikeX}
                    y1="0"
                    x2={elevationSvg.bikeX}
                    y2="100"
                    stroke="#DA291C"
                    strokeWidth="0.8"
                    strokeDasharray="2 2"
                  />
                  <circle cx={elevationSvg.bikeX} cy={elevationSvg.bikeY} r="3.4" fill="#DA291C" stroke="#FFF" strokeWidth="1" />
                </svg>
                <input
                  type="range"
                  min={0}
                  max={1000}
                  value={Math.round(progress * 1000)}
                  onChange={(e) => {
                    const val = Number(e.target.value) / 1000;
                    updateProgress(val);
                    setIsPlaying(false);
                    setArrivedBannerWp(null);
                    const idx = route.waypoints.reduce(
                      (best, w, i) => (w.kmFromStart <= val * route.distanceKm ? i : best),
                      0
                    );
                    lastPassedWpIdxRef.current = idx;
                    setActiveWaypointId(route.waypoints[idx]?.id ?? null);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                  aria-label="เลื่อนตำแหน่งมอเตอร์ไซค์บนเส้นทาง"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Tripper Telemetry Card + Interactive Waypoint Timeline */}
        <div className="lg:col-span-4 space-y-4">
          {/* Fuel & Bike Telemetry Panel */}
          <div className="bg-[#141414] border border-[#2B2B2B] rounded-sm p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-[#DA291C]" />
                <h2 className="font-bold text-sm text-white uppercase font-display tracking-wide">
                  TRIPPER TELEMETRY
                </h2>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-xs bg-[#1E1E1E] text-[#C9A45C] border border-[#323232]">
                {selectedBike.name}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center font-mono-num">
              <div className="bg-[#0D0D0D] border border-[#242424] rounded-xs p-2">
                <div className="text-[10px] text-zinc-400">ระยะทางรวม</div>
                <div className="text-base font-bold text-white mt-0.5">{route.distanceKm} กม.</div>
              </div>
              <div className="bg-[#0D0D0D] border border-[#242424] rounded-xs p-2">
                <div className="text-[10px] text-zinc-400">จำนวนโค้ง</div>
                <div className="text-base font-bold text-[#ff6b61] mt-0.5">{route.curvesCount}</div>
              </div>
              <div className="bg-[#0D0D0D] border border-[#242424] rounded-xs p-2">
                <div className="text-[10px] text-zinc-400">สูงสุด</div>
                <div className="text-base font-bold text-[#C9A45C] mt-0.5">{route.maxElevationM} ม.</div>
              </div>
            </div>

            {/* Fuel Estimator Bar */}
            <div className="bg-[#0D0D0D] border border-[#242424] rounded-xs p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-zinc-300">
                  <Fuel className={`w-3.5 h-3.5 ${fuelTelemetry.lowFuel ? 'text-[#DA291C]' : 'text-sky-400'}`} />
                  น้ำมันคงเหลือ (ถัง {selectedBike.tankCapacityL}L)
                </span>
                <span className={`font-mono-num font-bold ${fuelTelemetry.lowFuel ? 'text-[#ff6b61]' : 'text-white'}`}>
                  {fuelTelemetry.pct}% (~{fuelTelemetry.estRangeLeftKm} กม.)
                </span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    fuelTelemetry.lowFuel ? 'bg-[#DA291C]' : 'bg-gradient-to-r from-[#C9A45C] to-emerald-400'
                  }`}
                  style={{ width: `${fuelTelemetry.pct}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-400 flex justify-between">
                <span>คำนวณเฉลี่ย {selectedBike.avgKmPerLiter} กม./ลิตร</span>
                <span>จุดหมายถัดไป: {nextWaypoint?.name.slice(0, 18)}…</span>
              </div>
            </div>

            <div className="text-xs text-zinc-300 space-y-1 pt-1 border-t border-[#242424]">
              <div>
                <span className="text-zinc-500">พื้นผิวถนน:</span> {route.surfaceType}
              </div>
              <div>
                <span className="text-zinc-500">ช่วงเวลาสวยสุด:</span> {route.bestSeason}
              </div>
            </div>
          </div>

          {/* Clickable Waypoint Timeline */}
          <div className="bg-[#141414] border border-[#2B2B2B] rounded-sm overflow-hidden">
            <div className="px-4 py-3 bg-black/70 border-b border-[#262626] flex items-center justify-between">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#DA291C]" />
                ลำดับจุด Waypoint ({route.waypoints.length} จุด)
              </h3>
              <span className="text-[10px] text-zinc-400">คลิกเพื่อวาร์ปรถไปจุดนั้น</span>
            </div>

            <div className="divide-y divide-[#222222] max-h-[340px] overflow-y-auto">
              {route.waypoints.map((wp, idx) => {
                const isActive = wp.id === activeWaypointId;
                const passed = currentKm >= wp.kmFromStart;
                const meta = WAYPOINT_META[wp.type];
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => jumpToWaypoint(wp)}
                    className={`w-full text-left px-3.5 py-2.5 flex items-start gap-3 transition ${
                      isActive ? 'bg-[#221515]' : 'hover:bg-[#1b1b1b]'
                    }`}
                  >
                    <div className="flex flex-col items-center pt-0.5 shrink-0">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-display font-bold border"
                        style={{
                          backgroundColor: isActive ? meta.color : passed ? `${meta.color}33` : '#111',
                          borderColor: meta.color,
                          color: isActive ? '#000' : '#fff',
                        }}
                      >
                        {idx + 1}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-xs border ${meta.bgClass}`}>
                          {meta.shortLabel}
                        </span>
                        <span className="text-[11px] font-mono-num text-zinc-400">
                          กม. {wp.kmFromStart} • {wp.elevationM} ม.
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-white mt-1 line-clamp-1">
                        {wp.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                        {wp.openHours} {wp.priceRange ? `• ${wp.priceRange}` : ''}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Curated Pit-Stops & Accommodations Section (แหล่งพักรถ & ที่พักระหว่างทาง) */}
      <div className="pt-2 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">
              แหล่งพักรถ คาเฟ่ & ที่พักระหว่างทางบนเส้น {route.code}
            </h2>
            <p className="text-xs text-zinc-400">
              คัดสรรเฉพาะจุดที่เหมาะกับรถมอเตอร์ไซค์ Royal Enfield (มีลานจอดปลอดภัย วิวสวย พร้อมสิ่งอำนวยความสะดวก)
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'ทั้งหมด' },
              { id: 'rest', label: 'จุดพักรถ & คาเฟ่' },
              { id: 'accommodation', label: 'ที่พักระหว่างทาง' },
              { id: 'viewpoint', label: 'จุดชมวิว' },
              { id: 'fuel', label: 'ปั๊มน้ำมัน' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setWaypointFilter(tab.id as typeof waypointFilter)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap border transition ${
                  waypointFilter === tab.id
                    ? 'bg-[#DA291C] text-white border-[#DA291C]'
                    : 'bg-[#141414] text-zinc-300 border-[#2C2C2C] hover:border-zinc-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWaypoints.map((wp) => {
            const meta = WAYPOINT_META[wp.type];
            const isActive = wp.id === activeWaypointId;
            return (
              <div
                key={wp.id}
                className={`bg-[#141414] border rounded-sm p-4 flex flex-col justify-between transition ${
                  isActive ? 'border-[#DA291C] shadow-[0_0_24px_rgba(218,41,28,0.16)]' : 'border-[#292929] hover:border-zinc-600'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-xs border ${meta.bgClass}`}>
                      <WaypointIconGlyph type={wp.type} className="w-3 h-3" />
                      {meta.label}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      {wp.verifiedByAdmin && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-[#C9A45C]" title="รับรองโดย Admin #เด็กเลี้ยงแพะ">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </span>
                      )}
                      <span className="inline-flex items-center gap-0.5 text-amber-400 font-semibold font-mono-num">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {wp.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-white mt-2.5 leading-snug">{wp.name}</h3>
                  <div className="text-[11px] text-zinc-400 mt-1 font-mono-num">
                    กม.ที่ {wp.kmFromStart} • สูง {wp.elevationM} ม. {wp.priceRange ? `• ${wp.priceRange}` : ''}
                  </div>
                  <p className="text-xs text-zinc-300 mt-2 leading-relaxed">{wp.description}</p>

                  {/* Biker Amenities Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {wp.bikerAmenities.map((item) => (
                      <span
                        key={item}
                        className="text-[10px] px-2 py-0.5 rounded-xs bg-[#1C1C1C] text-zinc-200 border border-[#2E2E2E]"
                      >
                        • {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#242424] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      jumpToWaypoint(wp);
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    className="flex-1 py-1.5 px-3 text-xs font-semibold rounded-xs bg-[#1E1E1E] hover:bg-[#DA291C] text-white border border-[#333333] hover:border-[#DA291C] transition flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    พามอเตอร์ไซค์มาจุดนี้
                  </button>

                  {currentRole === 'admin' && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleVerifyWaypoint(route.id, wp.id)}
                        className="p-1.5 rounded-xs bg-[#1a1812] border border-[#C9A45C]/40 text-[#C9A45C] hover:bg-[#C9A45C]/20"
                        title="สลับป้ายรับรองโดย Admin"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </button>
                      {wp.type !== 'start' && wp.type !== 'finish' && (
                        <button
                          type="button"
                          onClick={() => deleteWaypoint(route.id, wp.id)}
                          className="p-1.5 rounded-xs bg-[#241414] border border-red-800/50 text-red-400 hover:bg-red-900/40"
                          title="ลบ Waypoint นี้"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal: Add Custom Waypoint (Members & Admin) */}
      {showAddWpModal && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-md bg-[#141414] border border-[#2F2F2F] rounded-sm overflow-hidden shadow-2xl">
            <div className="px-5 py-4 bg-black/70 border-b border-[#262626] flex items-center justify-between">
              <h3 className="font-bold text-base text-white">เพิ่มจุดพักรถ / ที่พักใหม่บนเส้นทาง</h3>
              <button
                type="button"
                onClick={() => setShowAddWpModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateWaypoint} className="p-5 space-y-3">
              <div>
                <label className="block text-xs text-zinc-300 mb-1">ชื่อสถานที่ / ร้านกาแฟ / ที่พัก *</label>
                <input
                  type="text"
                  required
                  value={newWpName}
                  onChange={(e) => setNewWpName(e.target.value)}
                  placeholder="เช่น คาเฟ่หมอกภูคา / บ้านพักริมธาร"
                  className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">ประเภทจุดแวะ</label>
                  <select
                    value={newWpType}
                    onChange={(e) => setNewWpType(e.target.value as WaypointType)}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  >
                    <option value="cafe">คาเฟ่ไบค์เกอร์</option>
                    <option value="rest_stop">จุดพักรถ</option>
                    <option value="accommodation">ที่พักระหว่างทาง</option>
                    <option value="viewpoint">จุดชมวิว</option>
                    <option value="fuel">ปั๊มน้ำมัน</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">
                    อยู่ช่วง กม. ที่ (1–{route.distanceKm - 1})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={route.distanceKm - 1}
                    value={newWpKm}
                    onChange={(e) => setNewWpKm(Number(e.target.value))}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">ความสูงประมาณ (ม.)</label>
                  <input
                    type="number"
                    value={newWpElev}
                    onChange={(e) => setNewWpElev(Number(e.target.value))}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-300 mb-1">ช่วงราคา</label>
                  <input
                    type="text"
                    value={newWpPrice}
                    onChange={(e) => setNewWpPrice(e.target.value)}
                    className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-sm text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">รายละเอียด & คำแนะนำสำหรับไบค์เกอร์</label>
                <textarea
                  rows={2}
                  value={newWpDesc}
                  onChange={(e) => setNewWpDesc(e.target.value)}
                  placeholder="บอกจุดเด่น ที่จอดรถ หรือเมนูแนะนำ..."
                  className="w-full bg-[#0C0C0C] border border-[#323232] focus:border-[#DA291C] rounded-xs px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-300 mb-1">สิ่งอำนวยความสะดวก (คั่นด้วยจุลภาค)</label>
                <input
                  type="text"
                  value={newWpAmenities}
                  onChange={(e) => setNewWpAmenities(e.target.value)}
                  className="w-full bg-[#0C0C0C] border border-[#323232] rounded-xs px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <button type="submit" className="w-full re-btn-primary py-2.5 rounded-sm text-sm">
                บันทึก Waypoint ลงบนแผนที่
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
