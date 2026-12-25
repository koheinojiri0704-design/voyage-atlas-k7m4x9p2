import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  geoAzimuthalEqualArea,
  geoGraticule10,
  geoMercator,
  geoNaturalEarth1,
  geoPath,
} from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { Dices, Maximize2, Minus, Plus } from 'lucide-react';
import worldGeoRaw from '../data/geo/world.geo.json';
import japanGeoRaw from '../data/geo/japan.geo.json';
import europeGeoRaw from '../data/geo/europe.geo.json';
import londonBoroughsRaw from '../data/geo/london-boroughs.geo.json';
import londonZonesRaw from '../data/geo/london-zones.geo.json';
import { LONDON_PARKS, RIVER_THAMES_COORDS } from '../data/londonGeography';
import { LONDON_LANDMARKS } from '../data/londonLandmarks';
import { JAPAN_PREFECTURE_BY_ID } from '../data/japanPrefectures';
import { EUROPE_CITIES } from '../data/europeCities';
import { WORLD_COUNTRY_BY_ID } from '../data/worldCountries';
import {
  ConquestStatus,
  IconKey,
  LondonCategory,
  MapMode,
  PlaceRecord,
  ProfileSettings,
} from '../data/types';
import { BoroughStat, getConquestStatus } from '../lib/stats';
import { AdvisoryLevel, getTravelAdvisory } from '../lib/advisories';
import { PlaceGlyphSvg, resolveDestinationIcon } from './PlaceIllustration';

const LOGICAL_W = 1000;
const LOGICAL_H = 680;

const worldGeo = worldGeoRaw as unknown as FeatureCollection<
  Geometry,
  { id: string; name: string; centroid: [number, number] }
>;
const japanGeo = japanGeoRaw as unknown as FeatureCollection<
  Geometry,
  { id: string; name: string; centroid: [number, number] }
>;
const europeGeo = europeGeoRaw as unknown as FeatureCollection<
  Geometry,
  { id: string; nutsCount: number; centroid: [number, number] }
>;
const londonGeo = londonBoroughsRaw as unknown as FeatureCollection<
  Geometry,
  { name: string; centroid: [number, number] }
>;
const londonZonesGeo = londonZonesRaw as unknown as FeatureCollection<
  Geometry,
  { id: string; name: string; centroid: [number, number] }
>;

const EXTRA_WORLD_CALLOUTS: Array<{ id: string; coords: [number, number] }> = [
  { id: '702', coords: [103.82, 1.35] },  // Singapore
  { id: '462', coords: [73.22, 3.2] },    // Maldives
  { id: '470', coords: [14.51, 35.9] },   // Malta
  { id: '442', coords: [6.13, 49.61] },   // Luxembourg
  { id: '196', coords: [33.43, 35.12] },  // Cyprus
  { id: '096', coords: [114.72, 4.53] },  // Brunei
  { id: 'cn-hk-macau', coords: [114.17, 22.32] },
  { id: 'kr-jeju', coords: [126.5, 33.4] },
  { id: 'id-bali', coords: [115.2, -8.4] },
  { id: 'us-DC', coords: [-77.04, 38.9] },
  { id: 'us-RI', coords: [-71.5, 41.7] },
  { id: 'us-DE', coords: [-75.5, 39.0] },
];

const EXTRA_CALLOUT_SET = new Set(EXTRA_WORLD_CALLOUTS.map((c) => c.id));

const PRIORITY_JAPAN = new Set([
  'jp-hokkaido',
  'jp-miyagi',
  'jp-tokyo',
  'jp-aichi',
  'jp-ishikawa',
  'jp-kyoto',
  'jp-osaka',
  'jp-hiroshima',
  'jp-fukuoka',
  'jp-okinawa',
]);

const PRIORITY_EUROPE = new Set([
  'eu-london',
  'eu-edinburgh',
  'eu-liverpool',
  'eu-dublin',
  'eu-paris',
  'eu-saint-malo',
  'eu-nice',
  'eu-monte-carlo',
  'eu-corsica',
  'eu-amsterdam',
  'eu-utrecht',
  'eu-brussels',
  'eu-madrid',
  'eu-barcelona',
  'eu-san-sebastian',
  'eu-seville',
  'eu-lisbon',
  'eu-rome',
  'eu-florence',
  'eu-venice',
  'eu-naples',
  'eu-amalfi',
  'eu-sicily',
  'eu-berlin',
  'eu-munich',
  'eu-neuschwanstein',
  'eu-baden-baden',
  'eu-zurich',
  'eu-vienna',
  'eu-hallstatt',
  'eu-prague',
  'eu-budapest',
  'eu-krakow',
  'eu-warsaw',
  'eu-dubrovnik',
  'eu-plitvice',
  'eu-athens',
  'eu-santorini',
  'eu-copenhagen',
  'eu-stockholm',
  'eu-oslo',
  'eu-bergen',
  'eu-lofoten',
  'eu-helsinki',
  'eu-reykjavik',
  'eu-istanbul',
  'eu-cappadocia',
  'eu-sarajevo',
  'eu-kyiv',
  'eu-tbilisi',
  'eu-marrakech',
  'eu-tunis',
  'eu-tripoli',
  'eu-cairo',
  'eu-petra',
  'eu-damascus',
  'eu-isfahan',
  'eu-samarkand',
  'eu-almaty',
]);

const PRIORITY_LONDON = new Set([
  'ldn-big-ben',
  'ldn-tower-bridge',
  'ldn-british-museum',
  'ldn-buckingham',
  'ldn-borough-market',
  'ldn-portobello',
  'ldn-shoreditch',
  'ldn-canary-wharf',
  'ldn-greenwich',
  'ldn-hyde-park',
  'ldn-hampstead',
  'ldn-kew-gardens',
  'ldn-richmond-park',
  'ldn-hampton-court',
  'ldn-wembley',
  'ldn-wimbledon',
]);

const PRIORITY_WORLD = new Set([
  // East & Southeast Asia sub-regions (Japan 47 detail lives on Japan tab)
  '392',
  'kr-seoul', 'tw-north',
  'cn-beijing', 'cn-shanghai', 'cn-hk-macau', 'cn-sichuan',
  'vn-north', 'vn-central', 'vn-south',
  'th-bangkok', 'th-south', 'id-bali', 'my-kl', 'ph-cebu', '702',
  // South Asia & Oceania sub-regions
  'in-delhi', 'in-rajasthan', 'in-south',
  'au-nsw', 'au-vic', 'au-qld', 'au-nt', 'au-wa', 'nz-south', 'nz-north',
  // Europe whole nations (detail on Europe tab)
  '826', '250', '380', '724', '276', '792', '352', '578', '300',
  // Americas, Africa & Russia sub-regions
  'ca-bc', 'ca-rockies', 'ca-ontario', 'ca-quebec',
  'mx-cdmx', 'mx-cancun', 'br-rio', 'br-iguazu', 'ar-buenosaires', 'ar-patagonia',
  'pe-cusco', 'cl-patagonia', 'eg-cairo', 'eg-luxor', 'ma-south',
  'za-capetown', 'za-kruger', '404', '784', 'ru-west',
  'us-NY', 'us-CA', 'us-HI', 'us-FL', 'us-TX', 'us-AZ', 'us-AK', 'us-WA', 'us-IL',
]);

export interface FlyTarget {
  lng: number;
  lat: number;
  zoom?: number;
  preserveZoom?: boolean;
  onlyPanIfCovered?: boolean;
  nonce: number;
}

interface InteractiveMapProps {
  mode: MapMode;
  londonCategory: 'all' | LondonCategory;
  records: Record<string, PlaceRecord>;
  profile: ProfileSettings;
  boroughStats: Record<string, BoroughStat>;
  selectedId: string | null;
  flyTarget: FlyTarget | null;
  onSelectPlace: (id: string) => void;
  onGacha: () => void;
}

interface MarkerCandidate {
  id: string;
  lx: number;
  ly: number;
  label: string;
  icon: IconKey;
  priority: number;
  status: ConquestStatus;
  advisoryLevel?: AdvisoryLevel;
  kaoriFlag: boolean;
  meFlag: boolean;
  isSelected: boolean;
  isHovered: boolean;
  isCallout: boolean;
}

function statusFill(
  status: ConquestStatus,
  hasFlag: boolean,
  isMutualFlag: boolean,
  advisoryLevel?: AdvisoryLevel
): string {
  if (status === 'both') return '#7C3AED';
  if (status === 'kaori') return '#E1495E';
  if (status === 'me') return '#2B7AE8';
  if (isMutualFlag) return '#F9E7B2';
  if (hasFlag) return '#FBF2DA';
  if (advisoryLevel === 'high') return '#ECE3D5';
  if (advisoryLevel === 'caution') return '#F3EBDD';
  return '#F7F4EC';
}

function statusStroke(
  status: ConquestStatus,
  hasFlag: boolean,
  advisoryLevel?: AdvisoryLevel
): string {
  if (status === 'both') return '#F5EFFF';
  if (status === 'kaori') return '#FFF5F6';
  if (status === 'me') return '#F2F8FF';
  if (hasFlag) return '#D97706';
  if (advisoryLevel === 'high') return '#C48B5C';
  if (advisoryLevel === 'caution') return '#CCA570';
  return '#CFC7B8';
}

function getMedallionColors(status: ConquestStatus) {
  if (status === 'both') {
    return { bg: '#7C3AED', border: '#FFFFFF', stroke: '#FFFFFF', accent: '#FDE047' };
  }
  if (status === 'kaori') {
    return { bg: '#E1495E', border: '#FFFFFF', stroke: '#FFFFFF', accent: '#FECDD3' };
  }
  if (status === 'me') {
    return { bg: '#2B7AE8', border: '#FFFFFF', stroke: '#FFFFFF', accent: '#BFDBFE' };
  }
  return { bg: '#FFFDF8', border: '#8E8677', stroke: '#1E242B', accent: '#D97706' };
}

function getMaxScale(mode: MapMode): number {
  if (mode === 'japan') return 18;
  if (mode === 'europe') return 65;
  return 90; // london & world (resolves Trafalgar<->National Gallery 1.32px & US DC<->MD 1.23px on 390px mobile)
}

const ScreenFlagGlyph: React.FC<{
  x: number;
  y: number;
  kaoriFlag?: boolean;
  meFlag?: boolean;
}> = ({ x, y, kaoriFlag, meFlag }) => {
  if (!kaoriFlag && !meFlag) return null;
  const mutual = Boolean(kaoriFlag && meFlag);
  const fill = mutual ? '#F59E0B' : kaoriFlag ? '#E1495E' : '#2B7AE8';
  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none" aria-hidden="true">
      <line x1="0" y1="2" x2="0" y2="-13" stroke="#1E242B" strokeWidth="1.7" strokeLinecap="round" />
      <path
        d="M 0 -13 L 10.5 -9.2 L 0 -5.4 Z"
        fill={fill}
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {mutual && <circle cx="3.8" cy="-9.2" r="1.2" fill="#FFFBEB" />}
    </g>
  );
};

const ScreenAdvisoryGlyph: React.FC<{
  x: number;
  y: number;
  level: AdvisoryLevel;
}> = ({ x, y, level }) => {
  const fill = level === 'high' ? '#C2410C' : '#D97706';
  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none" aria-hidden="true">
      <path
        d="M 0 -5.6 L 5.2 3.8 L -5.2 3.8 Z"
        fill={fill}
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="0" y1="-2.3" x2="0" y2="0.6" stroke="#FFFFFF" strokeWidth="1.25" strokeLinecap="round" />
      <circle cx="0" cy="2.15" r="0.68" fill="#FFFFFF" />
    </g>
  );
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  mode,
  londonCategory,
  records,
  profile,
  boroughStats: _boroughStats,
  selectedId,
  flyTarget,
  onSelectPlace,
  onGacha,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const geoGroupRef = useRef<SVGGElement | null>(null);
  const overlayGroupRef = useRef<SVGGElement | null>(null);

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [vpSize, setVpSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1000,
    h: typeof window !== 'undefined' ? window.innerHeight : 680,
  }));
  const vpSizeRef = useRef(vpSize);
  vpSizeRef.current = vpSize;

  const modeRef = useRef<MapMode>(mode);
  modeRef.current = mode;

  const camRef = useRef({ tx: 0, ty: 0, scale: 1 });
  const lastSettledScaleRef = useRef(1);
  const [settledCam, setSettledCam] = useState({ tx: 0, ty: 0, scale: 1 });
  const commitSettledCam = useCallback((cam: { tx: number; ty: number; scale: number }) => {
    lastSettledScaleRef.current = cam.scale;
    setSettledCam(cam);
  }, []);
  const wheelSyncTimerRef = useRef<number | null>(null);
  const tweenRafRef = useRef<number | null>(null);
  const pendingRenderRafRef = useRef<number | null>(null);

  const gestureRef = useRef<{
    mode: 'none' | 'pan' | 'pinch';
    lastX: number;
    lastY: number;
    moved: number;
    lastDist: number;
    lastMidX: number;
    lastMidY: number;
  }>({
    mode: 'none',
    lastX: 0,
    lastY: 0,
    moved: 0,
    lastDist: 0,
    lastMidX: 0,
    lastMidY: 0,
  });

  // Measure viewport dimensions accurately for 1:1 Retina SVG rendering
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setVpSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build projection & precomputed paths per map mode in logical 1000x680 coordinates
  const mapGeometry = useMemo(() => {
    if (mode === 'london') {
      const proj = geoMercator().fitExtent(
        [
          [46, 62],
          [LOGICAL_W - 46, LOGICAL_H - 46],
        ],
        londonZonesGeo
      );
      const pathGen = geoPath(proj);
      const boroughs = londonGeo.features.map((f) => ({
        name: f.properties.name,
        d: pathGen(f) || '',
        centroid: proj(f.properties.centroid) || [0, 0],
      }));
      const landmarkById = Object.fromEntries(LONDON_LANDMARKS.map((lm) => [lm.id, lm]));
      const zones = londonZonesGeo.features.map((f) => ({
        id: f.properties.id,
        category: landmarkById[f.properties.id]?.category,
        d: pathGen(f) || '',
      }));
      const thamesLine: Feature = {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: RIVER_THAMES_COORDS },
      };
      const thamesPath = pathGen(thamesLine) || '';
      const parks = LONDON_PARKS.map((p) => {
        const poly: Feature = {
          type: 'Feature',
          properties: { nameJa: p.nameJa },
          geometry: { type: 'Polygon', coordinates: [[...p.rings, p.rings[0]]] },
        };
        return { id: p.id, d: pathGen(poly) || '' };
      });
      const landmarks = LONDON_LANDMARKS.map((lm) => ({
        ...lm,
        xy: proj(lm.coords) || [0, 0],
      }));
      return { kind: 'london' as const, proj, boroughs, zones, thamesPath, parks, landmarks };
    }

    if (mode === 'japan') {
      const proj = geoMercator().fitExtent(
        [
          [32, 66],
          [LOGICAL_W - 32, LOGICAL_H - 36],
        ],
        japanGeo
      );
      const pathGen = geoPath(proj);
      const graticulePath = pathGen(geoGraticule10()) || '';
      const prefectures = japanGeo.features.map((f) => ({
        id: f.properties.id,
        name: f.properties.name,
        d: pathGen(f) || '',
        centroidXY: proj(f.properties.centroid) || [0, 0],
      }));
      const insetLine: Feature = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: [
            [128.2, 36.8],
            [134.8, 36.8],
            [134.8, 41.3],
          ],
        },
      };
      const insetDividerPath = pathGen(insetLine) || '';
      const insetLabelXY = proj([131.5, 37.25]) || [0, 0];
      return {
        kind: 'japan' as const,
        proj,
        graticulePath,
        prefectures,
        insetDividerPath,
        insetLabelXY,
      };
    }

    if (mode === 'europe') {
      const proj = geoAzimuthalEqualArea()
        .rotate([-20, -48, 0])
        .fitExtent(
          [
            [18, 46],
            [LOGICAL_W - 18, LOGICAL_H - 32],
          ],
          europeGeo
        );
      const pathGen = geoPath(proj);
      const graticulePath = pathGen(geoGraticule10()) || '';
      const regions = europeGeo.features.map((f) => ({
        id: f.properties.id,
        d: pathGen(f) || '',
      }));
      const cities = EUROPE_CITIES.map((c) => ({
        ...c,
        xy: proj(c.coords) || [0, 0],
      }));
      return { kind: 'europe' as const, proj, graticulePath, regions, cities };
    }

    // World + 51 US States
    const proj = geoNaturalEarth1().fitExtent(
      [
        [18, 52],
        [LOGICAL_W - 18, LOGICAL_H - 32],
      ],
      worldGeo
    );
    const pathGen = geoPath(proj);
    const spherePath = pathGen({ type: 'Sphere' }) || '';
    const graticulePath = pathGen(geoGraticule10()) || '';
    const countries = worldGeo.features.map((f) => ({
      id: f.properties.id,
      name: f.properties.name,
      d: pathGen(f) || '',
      centroidXY: proj(f.properties.centroid) || [0, 0],
    }));
    const callouts = EXTRA_WORLD_CALLOUTS.map((co) => ({
      id: co.id,
      xy: proj(co.coords) || [0, 0],
    }));
    return { kind: 'world' as const, proj, spherePath, graticulePath, countries, callouts };
  }, [mode]);

  const computeSvgMapping = useCallback((tx: number, ty: number, scale: number, w: number, h: number) => {
    const fitScale = Math.min(w / LOGICAL_W, h / LOGICAL_H);
    const offsetX = (w - LOGICAL_W * fitScale) / 2;
    const offsetY = (h - LOGICAL_H * fitScale) / 2;
    const totalScale = fitScale * scale;
    const totalTx = offsetX * scale + tx;
    const totalTy = offsetY * scale + ty;
    return { fitScale, offsetX, offsetY, totalScale, totalTx, totalTy };
  }, []);

  const clampCamera = useCallback((tx: number, ty: number, scale: number) => {
    const { w, h } = vpSizeRef.current;
    const clampedScale = Math.max(0.85, Math.min(getMaxScale(modeRef.current), scale));
    const fitScale = Math.min(w / LOGICAL_W, h / LOGICAL_H);
    const offsetX = (w - LOGICAL_W * fitScale) / 2;
    const offsetY = (h - LOGICAL_H * fitScale) / 2;
    const contentW = LOGICAL_W * fitScale * clampedScale;
    const contentH = LOGICAL_H * fitScale * clampedScale;

    const minTx = w * 0.25 - (offsetX * clampedScale + contentW);
    const maxTx = w * 0.75 - offsetX * clampedScale;
    const minTy = h * 0.22 - (offsetY * clampedScale + contentH);
    const maxTy = h * 0.78 - offsetY * clampedScale;

    return {
      tx: Math.max(minTx, Math.min(maxTx, tx)),
      ty: Math.max(minTy, Math.min(maxTy, ty)),
      scale: clampedScale,
    };
  }, []);

  // Directly update vector terrain transform + 1:1 unscaled screen-space marker positions
  const renderCameraImmediate = useCallback(
    (tx: number, ty: number, scale: number) => {
      const { w, h } = vpSizeRef.current;
      const { totalScale, totalTx, totalTy } = computeSvgMapping(tx, ty, scale, w, h);

      if (geoGroupRef.current) {
        geoGroupRef.current.setAttribute(
          'transform',
          `translate(${totalTx.toFixed(2)}, ${totalTy.toFixed(2)}) scale(${totalScale.toFixed(5)})`
        );
      }

      if (overlayGroupRef.current) {
        const children = overlayGroupRef.current.children;
        for (let i = 0; i < children.length; i++) {
          const el = children[i] as SVGElement;
          const lxStr = el.dataset.lx;
          const lyStr = el.dataset.ly;
          if (lxStr === undefined || lyStr === undefined) continue;
          const sx = totalTx + Number(lxStr) * totalScale;
          const sy = totalTy + Number(lyStr) * totalScale;
          el.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`);
        }
      }
    },
    [computeSvgMapping]
  );

  const cancelAnimation = useCallback(() => {
    if (tweenRafRef.current !== null) {
      window.cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = null;
    }
  }, []);

  const applyCamera = useCallback(
    (tx: number, ty: number, scale: number, animate = false, syncSettled = false) => {
      cancelAnimation();
      const target = clampCamera(tx, ty, scale);

      if (!animate) {
        camRef.current = target;
        renderCameraImmediate(target.tx, target.ty, target.scale);
        if (syncSettled) {
          commitSettledCam(target);
        }
        return;
      }

      const start = { ...camRef.current };
      const startTime = performance.now();
      const duration = 340;

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        const cur = {
          tx: start.tx + (target.tx - start.tx) * ease,
          ty: start.ty + (target.ty - start.ty) * ease,
          scale: start.scale + (target.scale - start.scale) * ease,
        };
        camRef.current = cur;
        renderCameraImmediate(cur.tx, cur.ty, cur.scale);

        if (t < 1) {
          tweenRafRef.current = window.requestAnimationFrame(step);
        } else {
          tweenRafRef.current = null;
          camRef.current = target;
          commitSettledCam(target);
        }
      };

      tweenRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, clampCamera, renderCameraImmediate, commitSettledCam]
  );

  const flyToLngLat = useCallback(
    (lng: number, lat: number, targetScale: number, shiftForSheet = false, animate = true) => {
      const projected = mapGeometry.proj([lng, lat]);
      if (!projected) return;
      const [sx, sy] = projected;
      const { w, h } = vpSizeRef.current;
      const fitScale = Math.min(w / LOGICAL_W, h / LOGICAL_H);
      const offsetX = (w - LOGICAL_W * fitScale) / 2;
      const offsetY = (h - LOGICAL_H * fitScale) / 2;
      const px = offsetX + sx * fitScale;
      const py = offsetY + sy * fitScale;

      let targetScreenX = w * 0.5;
      let targetScreenY = h * 0.5;
      if (shiftForSheet) {
        if (w >= 768) targetScreenX = w * 0.37;
        else targetScreenY = h * 0.34;
      }

      applyCamera(
        targetScreenX - px * targetScale,
        targetScreenY - py * targetScale,
        targetScale,
        animate,
        true
      );
    },
    [mapGeometry, applyCamera]
  );

  const resetView = useCallback(() => {
    const isMobile = vpSizeRef.current.w < 680;
    if (mode === 'london') {
      flyToLngLat(-0.123, 51.511, isMobile ? 2.65 : 2.05, false, true);
    } else if (mode === 'japan') {
      applyCamera(0, 0, isMobile ? 1.05 : 1, true, true);
    } else if (mode === 'europe') {
      applyCamera(0, 0, 1, true, true);
    } else {
      applyCamera(0, 0, 1, true, true);
    }
  }, [mode, flyToLngLat, applyCamera]);

  // Initial / mode-switch framing tailored for desktop vs mobile portrait
  useEffect(() => {
    const isMobile = vpSizeRef.current.w < 680;
    if (mode === 'london') {
      flyToLngLat(-0.123, 51.511, isMobile ? 2.65 : 2.05, false, false);
    } else if (mode === 'japan') {
      applyCamera(0, 0, isMobile ? 1.05 : 1, false, true);
    } else if (mode === 'europe') {
      if (isMobile) {
        flyToLngLat(10, 48.5, 2.35, false, false);
      } else {
        flyToLngLat(14, 48.5, 1.55, false, false);
      }
    } else {
      if (isMobile) {
        flyToLngLat(12, 30, 1.45, false, false);
      } else {
        applyCamera(0, 0, 1, false, true);
      }
    }
  }, [mode, flyToLngLat, applyCamera]);

  // Fly smoothly when parent triggers flyTarget (never auto-zoom-out!)
  useEffect(() => {
    if (!flyTarget) return;
    const { w, h } = vpSizeRef.current;
    const cur = camRef.current;

    if (flyTarget.preserveZoom) {
      if (flyTarget.onlyPanIfCovered) {
        const projected = mapGeometry.proj([flyTarget.lng, flyTarget.lat]);
        if (!projected) return;
        const { totalScale, totalTx, totalTy } = computeSvgMapping(
          cur.tx,
          cur.ty,
          cur.scale,
          w,
          h
        );
        const sx = totalTx + projected[0] * totalScale;
        const sy = totalTy + projected[1] * totalScale;
        const isCovered =
          w >= 768
            ? sx > w - 430 || sx < 36 || sy < 96 || sy > h - 56
            : sy > h * 0.44 || sy < 105 || sx < 22 || sx > w - 22;
        if (!isCovered) return;
      }
      flyToLngLat(flyTarget.lng, flyTarget.lat, cur.scale, true, true);
      return;
    }

    const isMobile = w < 680;
    const defaultZoom =
      mode === 'london'
        ? isMobile
          ? 6.5
          : 4.2
        : mode === 'japan'
          ? isMobile
            ? 3.2
            : 2.6
          : mode === 'europe'
            ? isMobile
              ? 4.8
              : 3.5
            : isMobile
              ? 5.5
              : 4.0;
    const targetScale = Math.max(cur.scale, flyTarget.zoom || defaultZoom);
    flyToLngLat(flyTarget.lng, flyTarget.lat, targetScale, true, true);
  }, [flyTarget, flyToLngLat, mapGeometry, computeSvgMapping, mode]);

  const zoomAtPoint = useCallback(
    (clientX: number, clientY: number, factor: number, syncNow: boolean, animate = false) => {
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      const cur = camRef.current;
      const nextScale = Math.max(0.85, Math.min(getMaxScale(modeRef.current), cur.scale * factor));
      const ratio = nextScale / cur.scale;
      applyCamera(
        cx - (cx - cur.tx) * ratio,
        cy - (cy - cur.ty) * ratio,
        nextScale,
        animate,
        syncNow
      );
    },
    [applyCamera]
  );

  // Sync settled DOM positions synchronously after React renders overlay changes
  useLayoutEffect(() => {
    const cur = camRef.current;
    renderCameraImmediate(cur.tx, cur.ty, cur.scale);
  });

  // Native non-passive touch, Safari gesture, mouse drag & wheel listeners on .map-canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getTouchMetrics = (touches: TouchList) => {
      const t0 = touches[0];
      const t1 = touches[1];
      const dx = t1.clientX - t0.clientX;
      const dy = t1.clientY - t0.clientY;
      return {
        dist: Math.max(10, Math.hypot(dx, dy)),
        midX: (t0.clientX + t1.clientX) / 2,
        midY: (t0.clientY + t1.clientY) / 2,
      };
    };

    const onTouchStart = (e: TouchEvent) => {
      cancelAnimation();
      if (e.touches.length === 1) {
        const t = e.touches[0];
        gestureRef.current = {
          mode: 'pan',
          lastX: t.clientX,
          lastY: t.clientY,
          moved: 0,
          lastDist: 0,
          lastMidX: t.clientX,
          lastMidY: t.clientY,
        };
      } else if (e.touches.length >= 2) {
        e.preventDefault();
        const { dist, midX, midY } = getTouchMetrics(e.touches);
        gestureRef.current = {
          mode: 'pinch',
          lastX: midX,
          lastY: midY,
          moved: 999,
          lastDist: dist,
          lastMidX: midX,
          lastMidY: midY,
        };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      const g = gestureRef.current;

      if (e.touches.length === 1 && g.mode === 'pan') {
        const t = e.touches[0];
        const dx = t.clientX - g.lastX;
        const dy = t.clientY - g.lastY;
        g.lastX = t.clientX;
        g.lastY = t.clientY;
        g.moved += Math.hypot(dx, dy);
        if (g.moved > 4) {
          e.preventDefault();
          const cur = camRef.current;
          applyCamera(cur.tx + dx, cur.ty + dy, cur.scale, false, false);
        }
      } else if (e.touches.length >= 2) {
        e.preventDefault();
        const { dist, midX, midY } = getTouchMetrics(e.touches);
        if (g.mode !== 'pinch') {
          g.mode = 'pinch';
          g.moved = 999;
          g.lastDist = dist;
          g.lastMidX = midX;
          g.lastMidY = midY;
          return;
        }
        const rect = canvas.getBoundingClientRect();
        const prevMidX = g.lastMidX - rect.left;
        const prevMidY = g.lastMidY - rect.top;
        const curMidX = midX - rect.left;
        const curMidY = midY - rect.top;

        const cur = camRef.current;
        const factor = dist / Math.max(10, g.lastDist);
        const nextScale = Math.max(0.85, Math.min(getMaxScale(modeRef.current), cur.scale * factor));
        const ratio = nextScale / cur.scale;

        const nextTx = curMidX - (prevMidX - cur.tx) * ratio;
        const nextTy = curMidY - (prevMidY - cur.ty) * ratio;

        applyCamera(nextTx, nextTy, nextScale, false, false);
        if (Math.abs(Math.log2(nextScale / Math.max(0.1, lastSettledScaleRef.current))) >= 0.35) {
          commitSettledCam({ ...camRef.current });
        }
        g.lastDist = dist;
        g.lastMidX = midX;
        g.lastMidY = midY;
        g.moved = 999;
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        const t = e.touches[0];
        gestureRef.current.mode = 'pan';
        gestureRef.current.lastX = t.clientX;
        gestureRef.current.lastY = t.clientY;
        gestureRef.current.moved = 999;
      } else if (e.touches.length === 0) {
        gestureRef.current.mode = 'none';
        commitSettledCam({ ...camRef.current });
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const g = gestureRef.current;
      if (g.mode !== 'pan') return;
      const dx = e.clientX - g.lastX;
      const dy = e.clientY - g.lastY;
      g.lastX = e.clientX;
      g.lastY = e.clientY;
      g.moved += Math.hypot(dx, dy);
      if (g.moved > 3) {
        const cur = camRef.current;
        applyCamera(cur.tx + dx, cur.ty + dy, cur.scale, false, false);
      }
    };

    const onMouseUp = () => {
      if (gestureRef.current.mode === 'pan') {
        gestureRef.current.mode = 'none';
        commitSettledCam({ ...camRef.current });
      }
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      cancelAnimation();
      gestureRef.current = {
        mode: 'pan',
        lastX: e.clientX,
        lastY: e.clientY,
        moved: 0,
        lastDist: 0,
        lastMidX: e.clientX,
        lastMidY: e.clientY,
      };
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimation();
      const speed = e.ctrlKey ? 0.012 : 0.0026;
      const factor = Math.exp(-e.deltaY * speed);
      zoomAtPoint(e.clientX, e.clientY, factor, false);
      if (wheelSyncTimerRef.current) window.clearTimeout(wheelSyncTimerRef.current);
      wheelSyncTimerRef.current = window.setTimeout(() => {
        commitSettledCam({ ...camRef.current });
      }, 140);
    };

    const preventGesture = (e: Event) => {
      e.preventDefault();
    };

    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onTouchEnd, { passive: false });
    canvas.addEventListener('touchcancel', onTouchEnd, { passive: false });
    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('gesturestart', preventGesture, { passive: false });
    canvas.addEventListener('gesturechange', preventGesture, { passive: false });
    canvas.addEventListener('gestureend', preventGesture, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', onTouchEnd);
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('gesturestart', preventGesture);
      canvas.removeEventListener('gesturechange', preventGesture);
      canvas.removeEventListener('gestureend', preventGesture);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (wheelSyncTimerRef.current) window.clearTimeout(wheelSyncTimerRef.current);
      if (tweenRafRef.current) window.cancelAnimationFrame(tweenRafRef.current);
      if (pendingRenderRafRef.current) window.cancelAnimationFrame(pendingRenderRafRef.current);
    };
  }, [applyCamera, cancelAnimation, zoomAtPoint]);

  const handleTapSelect = (id: string) => {
    if (gestureRef.current.moved > 10) return;
    onSelectPlace(id);
  };

  // Screen-space collision decluttering for crisp 1:1 illustrated medallions & labels
  const overlayLayout = useMemo(() => {
    const candidates: MarkerCandidate[] = [];

    if (mapGeometry.kind === 'london') {
      for (const lm of mapGeometry.landmarks) {
        if (londonCategory !== 'all' && lm.category !== londonCategory) continue;
        const rec = records[lm.id];
        const status = getConquestStatus(rec);
        const kaoriFlag = Boolean(rec?.kaoriFlag);
        const meFlag = Boolean(rec?.meFlag);
        const isSelected = selectedId === lm.id;
        const isHovered = hoverId === lm.id;
        let priority = 10;
        if (PRIORITY_LONDON.has(lm.id)) priority += 20;
        if (kaoriFlag || meFlag) priority += 40;
        if (status !== 'none') priority += 60;
        if (isHovered) priority += 120;
        if (isSelected) priority += 200;

        candidates.push({
          id: lm.id,
          lx: lm.xy[0],
          ly: lm.xy[1],
          label: lm.nameJa.split(' & ')[0].split('（')[0],
          icon: resolveDestinationIcon({ icon: lm.icon, category: lm.category }),
          priority,
          status,
          kaoriFlag,
          meFlag,
          isSelected,
          isHovered,
          isCallout: false,
        });
      }
    } else if (mapGeometry.kind === 'japan') {
      for (const p of mapGeometry.prefectures) {
        const meta = JAPAN_PREFECTURE_BY_ID[p.id];
        if (!meta) continue;
        const rec = records[p.id];
        const status = getConquestStatus(rec);
        const kaoriFlag = Boolean(rec?.kaoriFlag);
        const meFlag = Boolean(rec?.meFlag);
        const isSelected = selectedId === p.id;
        const isHovered = hoverId === p.id;
        let priority = 10;
        if (PRIORITY_JAPAN.has(p.id)) priority += 24;
        if (kaoriFlag || meFlag) priority += 45;
        if (status !== 'none') priority += 65;
        if (isHovered) priority += 120;
        if (isSelected) priority += 200;

        candidates.push({
          id: p.id,
          lx: p.centroidXY[0],
          ly: p.centroidXY[1],
          label: meta.shortNameJa || meta.nameJa,
          icon: resolveDestinationIcon({ icon: meta.icon, continent: 'アジア' }),
          priority,
          status,
          kaoriFlag,
          meFlag,
          isSelected,
          isHovered,
          isCallout: false,
        });
      }
    } else if (mapGeometry.kind === 'europe') {
      for (const city of mapGeometry.cities) {
        const rec = records[city.id];
        const status = getConquestStatus(rec);
        const advisoryLevel = getTravelAdvisory(city.id)?.level;
        const kaoriFlag = Boolean(rec?.kaoriFlag);
        const meFlag = Boolean(rec?.meFlag);
        const isSelected = selectedId === city.id;
        const isHovered = hoverId === city.id;
        let priority = 10;
        if (PRIORITY_EUROPE.has(city.id)) priority += 24;
        if (kaoriFlag || meFlag) priority += 45;
        if (status !== 'none') priority += 65;
        if (isHovered) priority += 120;
        if (isSelected) priority += 200;

        candidates.push({
          id: city.id,
          lx: city.xy[0],
          ly: city.xy[1],
          label: city.cityJa.split(' & ')[0].split('（')[0],
          icon: resolveDestinationIcon({ icon: city.icon, continent: 'ヨーロッパ' }),
          priority,
          status,
          advisoryLevel,
          kaoriFlag,
          meFlag,
          isSelected,
          isHovered,
          isCallout:
            city.id === 'eu-malta' ||
            city.id === 'eu-luxembourg' ||
            city.id === 'eu-monte-carlo',
        });
      }
    } else {
      for (const c of mapGeometry.countries) {
        const meta = WORLD_COUNTRY_BY_ID[c.id];
        if (!meta) continue;
        const rec = records[c.id];
        const status = getConquestStatus(rec);
        const advisoryLevel = getTravelAdvisory(c.id)?.level;
        const kaoriFlag = Boolean(rec?.kaoriFlag);
        const meFlag = Boolean(rec?.meFlag);
        const isSelected = selectedId === c.id;
        const isHovered = hoverId === c.id;
        const isSubRegion = /^[a-z]{2}-/.test(c.id);
        let priority = isSubRegion ? 7 : 10;
        if (PRIORITY_WORLD.has(c.id)) priority += 25;
        if (kaoriFlag || meFlag) priority += 45;
        if (status !== 'none') priority += 65;
        if (isHovered) priority += 120;
        if (isSelected) priority += 200;

        candidates.push({
          id: c.id,
          lx: c.centroidXY[0],
          ly: c.centroidXY[1],
          label: meta.shortNameJa || meta.nameJa.split('（')[0],
          icon: resolveDestinationIcon({ icon: meta.icon, continent: meta.continent }),
          priority,
          status,
          advisoryLevel,
          kaoriFlag,
          meFlag,
          isSelected,
          isHovered,
          isCallout: EXTRA_CALLOUT_SET.has(c.id),
        });
      }
      for (const co of mapGeometry.callouts) {
        if (candidates.some((item) => item.id === co.id)) continue;
        const meta = WORLD_COUNTRY_BY_ID[co.id];
        if (!meta) continue;
        const rec = records[co.id];
        const status = getConquestStatus(rec);
        const advisoryLevel = getTravelAdvisory(co.id)?.level;
        const kaoriFlag = Boolean(rec?.kaoriFlag);
        const meFlag = Boolean(rec?.meFlag);
        const isSelected = selectedId === co.id;
        const isHovered = hoverId === co.id;
        candidates.push({
          id: co.id,
          lx: co.xy[0],
          ly: co.xy[1],
          label: meta.shortNameJa || meta.nameJa,
          icon: resolveDestinationIcon({ icon: meta.icon, continent: meta.continent }),
          priority: 22 + (status !== 'none' ? 65 : 0) + (kaoriFlag || meFlag ? 45 : 0) + (isSelected ? 200 : 0),
          status,
          advisoryLevel,
          kaoriFlag,
          meFlag,
          isSelected,
          isHovered,
          isCallout: true,
        });
      }
    }

    candidates.sort((a, b) => b.priority - a.priority);

    const { totalScale, totalTx, totalTy } = computeSvgMapping(
      settledCam.tx,
      settledCam.ty,
      settledCam.scale,
      vpSize.w,
      vpSize.h
    );

    const s = settledCam.scale;
    const minVisX = -0.65 * vpSize.w;
    const maxVisX = 1.65 * vpSize.w;
    const minVisY = -0.65 * vpSize.h;
    const maxVisY = 1.65 * vpSize.h;

    const placedMedallions: Array<{ id: string; sx: number; sy: number }> = [];
    const placedLabelBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];

    const medallionMinDist =
      s >= 28 ? 16 : s >= 14 ? 20 : s >= 6 ? 24 : mapGeometry.kind === 'london' ? 28 : 32;

    const visibleCandidates = [];
    for (const item of candidates) {
      const sx = totalTx + item.lx * totalScale;
      const sy = totalTy + item.ly * totalScale;
      const isActive = item.isSelected || item.isHovered;
      if (!isActive && (sx < minVisX || sx > maxVisX || sy < minVisY || sy > maxVisY)) {
        continue;
      }
      visibleCandidates.push({
        ...item,
        sx,
        sy,
        hasFlag: item.kaoriFlag || item.meFlag,
        isActive,
        isVisited: item.status !== 'none',
      });
    }

    const pass1 = visibleCandidates.map((item) => {
      // Check medallion collision in 1:1 screen pixels
      const collidesMedallion = placedMedallions.some(
        (m) => Math.hypot(m.sx - item.sx, m.sy - item.sy) < medallionMinDist
      );

      let showMedallion = false;
      if (item.isActive) {
        showMedallion = true;
      } else if (mapGeometry.kind === 'london') {
        showMedallion = !collidesMedallion && (item.isVisited || item.hasFlag || s >= 1.5);
      } else if (mapGeometry.kind === 'japan') {
        showMedallion =
          !collidesMedallion &&
          (item.isVisited || item.hasFlag || PRIORITY_JAPAN.has(item.id) || s >= 1.45);
      } else if (mapGeometry.kind === 'europe') {
        showMedallion =
          !collidesMedallion &&
          (item.isVisited || item.hasFlag || s >= 1.3 || PRIORITY_EUROPE.has(item.id));
      } else {
        showMedallion =
          !collidesMedallion &&
          (item.isVisited || item.hasFlag || s >= 1.75 || PRIORITY_WORLD.has(item.id));
      }

      if (showMedallion) {
        placedMedallions.push({ id: item.id, sx: item.sx, sy: item.sy });
      }

      return {
        ...item,
        showMedallion,
      };
    });

    return pass1.map((item) => {
      // Check label collision box (below primary, above fallback) against placed labels & medallions
      const labelW = Math.max(42, item.label.length * 11 + 8);
      const belowOffset = item.showMedallion ? 23 : 15;
      const aboveOffset = item.showMedallion ? -16 : -9;
      const makeBox = (yOff: number) => ({
        x1: item.sx - labelW / 2,
        y1: item.sy + yOff - 10,
        x2: item.sx + labelW / 2,
        y2: item.sy + yOff + 4,
      });
      const fitsBox = (box: { x1: number; y1: number; x2: number; y2: number }) =>
        !placedLabelBoxes.some(
          (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
        ) &&
        !placedMedallions.some(
          (m) =>
            m.id !== item.id &&
            !(box.x2 < m.sx - 13 || box.x1 > m.sx + 13 || box.y2 < m.sy - 13 || box.y1 > m.sy + 13)
        );

      const belowBox = makeBox(belowOffset);
      const aboveBox = makeBox(aboveOffset);
      let chosenBox = belowBox;
      let labelYOffset = belowOffset;
      let hasFreeSlot = fitsBox(belowBox);
      if (!hasFreeSlot && fitsBox(aboveBox)) {
        chosenBox = aboveBox;
        labelYOffset = aboveOffset;
        hasFreeSlot = true;
      }

      let showLabel = false;
      if (item.isActive) {
        showLabel = true;
      } else if (hasFreeSlot) {
        if (mapGeometry.kind === 'london') {
          showLabel = item.showMedallion || s >= 2.6;
        } else if (mapGeometry.kind === 'japan') {
          showLabel = item.isVisited || item.hasFlag || item.showMedallion || s >= 1.55;
        } else if (mapGeometry.kind === 'europe') {
          showLabel = item.showMedallion || s >= 1.75;
        } else {
          const isSubRegion = /^[a-z]{2}-/.test(item.id);
          showLabel =
            item.isVisited ||
            item.hasFlag ||
            (isSubRegion ? (PRIORITY_WORLD.has(item.id) ? s >= 1.55 : s >= 2.0) : s >= 1.7);
        }
      }

      if (showLabel) {
        placedLabelBoxes.push(chosenBox);
      }

      return {
        ...item,
        showLabel,
        labelYOffset,
      };
    });
  }, [
    mapGeometry,
    londonCategory,
    records,
    selectedId,
    hoverId,
    settledCam,
    vpSize,
    computeSvgMapping,
  ]);

  const initialMapping = computeSvgMapping(camRef.current.tx, camRef.current.ty, camRef.current.scale, vpSize.w, vpSize.h);
  const thamesStrokePx = Math.max(4, Math.min(11, 3.8 * Math.pow(settledCam.scale, 0.45)));

  return (
    <div ref={viewportRef} className="map-viewport">
      <div ref={canvasRef} className="map-canvas">
        <svg
          className="map-svg"
          width={vpSize.w}
          height={vpSize.h}
          viewBox={`0 0 ${vpSize.w} ${vpSize.h}`}
        >
          {/* LAYER 1: Native Vector Terrain (scaled directly inside SVG with non-scaling-stroke = ZERO blur!) */}
          <g
            ref={geoGroupRef}
            transform={`translate(${initialMapping.totalTx.toFixed(2)}, ${initialMapping.totalTy.toFixed(2)}) scale(${initialMapping.totalScale.toFixed(5)})`}
          >
            {/* LONDON TERRAIN (Neutral 33-Borough Backdrop + Parks + 46 Fillable Landmark Zones + Thames) */}
            {mapGeometry.kind === 'london' && (
              <g>
                {mapGeometry.boroughs.map((b) => (
                  <path
                    key={b.name}
                    d={b.d}
                    className="london-borough"
                    fill="#F5F2E9"
                    stroke="#DCD5C7"
                    strokeWidth={0.75}
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="none"
                  />
                ))}

                {mapGeometry.parks.map((pk) => (
                  <path
                    key={pk.id}
                    d={pk.d}
                    fill="var(--london-park)"
                    stroke="var(--london-park-stroke)"
                    strokeWidth={0.7}
                    vectorEffect="non-scaling-stroke"
                    pointerEvents="none"
                  />
                ))}

                {mapGeometry.zones.map((z) => {
                  const rec = records[z.id];
                  const status = getConquestStatus(rec);
                  const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                  const mutualFlag = Boolean(rec?.kaoriFlag && rec?.meFlag);
                  const isSelected = selectedId === z.id;
                  const isHovered = hoverId === z.id;
                  const matchesCat = londonCategory === 'all' || z.category === londonCategory;
                  const fill =
                    status !== 'none' || hasFlag
                      ? statusFill(status, hasFlag, mutualFlag)
                      : '#FFFDF8';
                  const fillOpacity = !matchesCat
                    ? 0.15
                    : status !== 'none'
                      ? 0.82
                      : hasFlag
                        ? 0.76
                        : 0.42;
                  const stroke =
                    isSelected || isHovered
                      ? '#1E242B'
                      : status !== 'none'
                        ? '#FFFFFF'
                        : hasFlag
                          ? '#D97706'
                          : '#B7AE9D';
                  return (
                    <path
                      key={z.id}
                      d={z.d}
                      data-place-id={z.id}
                      className={`geo-land london-zone ${isSelected ? 'selected' : ''}`}
                      fill={fill}
                      fillOpacity={fillOpacity}
                      stroke={stroke}
                      strokeWidth={isSelected ? 1.8 : isHovered ? 1.5 : 0.85}
                      strokeOpacity={matchesCat ? 1 : 0.3}
                      vectorEffect="non-scaling-stroke"
                      pointerEvents={matchesCat ? 'auto' : 'none'}
                      onPointerEnter={() => setHoverId(z.id)}
                      onPointerLeave={() => setHoverId((cur) => (cur === z.id ? null : cur))}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTapSelect(z.id);
                      }}
                    />
                  );
                })}

                <path
                  d={mapGeometry.thamesPath}
                  fill="none"
                  stroke="#9ECAE1"
                  strokeWidth={thamesStrokePx}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                <path
                  d={mapGeometry.thamesPath}
                  fill="none"
                  stroke="#C4E4F5"
                  strokeWidth={Math.max(1.5, thamesStrokePx * 0.34)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
              </g>
            )}

            {/* JAPAN TERRAIN (47 Prefectures + Okinawa Inset) */}
            {mapGeometry.kind === 'japan' && (
              <g>
                <path
                  d={mapGeometry.graticulePath}
                  fill="none"
                  stroke="#C5DAE6"
                  strokeWidth={0.55}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                <path
                  d={mapGeometry.insetDividerPath}
                  fill="none"
                  stroke="#8DA8BC"
                  strokeWidth={1.15}
                  strokeDasharray="5 4"
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                <text
                  x={mapGeometry.insetLabelXY[0]}
                  y={mapGeometry.insetLabelXY[1]}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill="#6B8296"
                  pointerEvents="none"
                  style={{ userSelect: 'none' }}
                >
                  沖縄（拡大枠）
                </text>
                {mapGeometry.prefectures.map((pref) => {
                  const rec = records[pref.id];
                  const status = getConquestStatus(rec);
                  const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                  const mutualFlag = Boolean(rec?.kaoriFlag && rec?.meFlag);
                  const isSelected = selectedId === pref.id;
                  const isHovered = hoverId === pref.id;
                  return (
                    <path
                      key={pref.id}
                      d={pref.d}
                      data-place-id={pref.id}
                      className={`geo-land ${isSelected ? 'selected' : ''}`}
                      fill={statusFill(status, hasFlag, mutualFlag)}
                      stroke={
                        isSelected
                          ? '#1E242B'
                          : isHovered
                            ? '#1E242B'
                            : statusStroke(status, hasFlag)
                      }
                      strokeWidth={isSelected ? 1.8 : isHovered ? 1.4 : 0.85}
                      vectorEffect="non-scaling-stroke"
                      onPointerEnter={() => setHoverId(pref.id)}
                      onPointerLeave={() => setHoverId((cur) => (cur === pref.id ? null : cur))}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTapSelect(pref.id);
                      }}
                    />
                  );
                })}
              </g>
            )}

            {/* EUROPE & NEIGHBORS TERRAIN (149 Regions) */}
            {mapGeometry.kind === 'europe' && (
              <g>
                <path
                  d={mapGeometry.graticulePath}
                  fill="none"
                  stroke="#C5DAE6"
                  strokeWidth={0.6}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                {mapGeometry.regions.map((reg) => {
                  const rec = records[reg.id];
                  const status = getConquestStatus(rec);
                  const advisory = getTravelAdvisory(reg.id);
                  const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                  const mutualFlag = Boolean(rec?.kaoriFlag && rec?.meFlag);
                  const isSelected = selectedId === reg.id;
                  const isHovered = hoverId === reg.id;
                  return (
                    <path
                      key={reg.id}
                      d={reg.d}
                      data-place-id={reg.id}
                      className={`geo-land ${isSelected ? 'selected' : ''}`}
                      fill={statusFill(status, hasFlag, mutualFlag, advisory?.level)}
                      stroke={
                        isSelected
                          ? '#1E242B'
                          : isHovered
                            ? '#1E242B'
                            : statusStroke(status, hasFlag, advisory?.level)
                      }
                      strokeDasharray={
                        status === 'none' && !hasFlag && advisory
                          ? advisory.level === 'high'
                            ? '3.5 2'
                            : '4.5 2.5'
                          : undefined
                      }
                      strokeWidth={isSelected ? 1.8 : isHovered ? 1.4 : 0.85}
                      vectorEffect="non-scaling-stroke"
                      onPointerEnter={() => setHoverId(reg.id)}
                      onPointerLeave={() => setHoverId((cur) => (cur === reg.id ? null : cur))}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTapSelect(reg.id);
                      }}
                    />
                  );
                })}
              </g>
            )}

            {/* WORLD TERRAIN (151 Countries + 51 US States + 79 Sub-Regions) */}
            {mapGeometry.kind === 'world' && (
              <g>
                <path
                  d={mapGeometry.spherePath}
                  fill="#E3EFF6"
                  stroke="#C1D8E6"
                  strokeWidth={0.9}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                <path
                  d={mapGeometry.graticulePath}
                  fill="none"
                  stroke="#CBE0EC"
                  strokeWidth={0.5}
                  vectorEffect="non-scaling-stroke"
                  pointerEvents="none"
                />
                {mapGeometry.countries.map((c) => {
                  const rec = records[c.id];
                  const status = getConquestStatus(rec);
                  const advisory = getTravelAdvisory(c.id);
                  const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                  const mutualFlag = Boolean(rec?.kaoriFlag && rec?.meFlag);
                  const isSelected = selectedId === c.id;
                  const isHovered = hoverId === c.id;
                  return (
                    <path
                      key={c.id}
                      d={c.d}
                      data-place-id={c.id}
                      className={`geo-land ${isSelected ? 'selected' : ''}`}
                      fill={statusFill(status, hasFlag, mutualFlag, advisory?.level)}
                      stroke={
                        isSelected
                          ? '#1E242B'
                          : isHovered
                            ? '#1E242B'
                            : statusStroke(status, hasFlag, advisory?.level)
                      }
                      strokeDasharray={
                        status === 'none' && !hasFlag && advisory
                          ? advisory.level === 'high'
                            ? '3.5 2'
                            : '4.5 2.5'
                          : undefined
                      }
                      strokeWidth={isSelected ? 1.8 : isHovered ? 1.3 : 0.65}
                      vectorEffect="non-scaling-stroke"
                      onPointerEnter={() => setHoverId(c.id)}
                      onPointerLeave={() => setHoverId((cur) => (cur === c.id ? null : cur))}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTapSelect(c.id);
                      }}
                    />
                  );
                })}
              </g>
            )}
          </g>

          {/* LAYER 2: 1:1 UNSCALED Screen-Space Medallions, Illustrated Icons, Flags & Razor-Sharp Labels */}
          <g ref={overlayGroupRef}>
            {[...overlayLayout].reverse().map((item) => {
              const colors = getMedallionColors(item.status);
              const isInteractiveOverlay =
                mapGeometry.kind === 'london' || item.isCallout || item.showMedallion;
              const isVisibleDot =
                mapGeometry.kind === 'london' ||
                mapGeometry.kind === 'japan' ||
                mapGeometry.kind === 'europe' ||
                item.isCallout ||
                item.status !== 'none' ||
                item.kaoriFlag ||
                item.meFlag ||
                item.isSelected ||
                item.isHovered;

              return (
                <g
                  key={`ov-${item.id}`}
                  data-lx={item.lx}
                  data-ly={item.ly}
                  data-place-id={item.isCallout ? item.id : undefined}
                  data-marker-id={item.id}
                  transform={`translate(${item.sx.toFixed(1)}, ${item.sy.toFixed(1)})`}
                  className={isInteractiveOverlay ? 'pin-hit-group' : undefined}
                  pointerEvents={isInteractiveOverlay ? 'auto' : 'none'}
                  onPointerEnter={isInteractiveOverlay ? () => setHoverId(item.id) : undefined}
                  onPointerLeave={
                    isInteractiveOverlay
                      ? () => setHoverId((cur) => (cur === item.id ? null : cur))
                      : undefined
                  }
                  onClick={
                    isInteractiveOverlay
                      ? (e) => {
                          e.stopPropagation();
                          handleTapSelect(item.id);
                        }
                      : undefined
                  }
                >
                  {/* Illustrated Medallion Badge */}
                  {item.showMedallion && (
                    <g>
                      {item.isSelected && (
                        <circle cx="0" cy="0" r="15.5" fill="none" stroke="#1E242B" strokeWidth="2.2" />
                      )}
                      <circle
                        cx="0"
                        cy="0"
                        r={item.isSelected ? 12.5 : 11.5}
                        fill={colors.bg}
                        stroke={colors.border}
                        strokeWidth={1.7}
                      />
                      <g transform="translate(-8, -8)" pointerEvents="none">
                        <PlaceGlyphSvg
                          icon={item.icon}
                          size={16}
                          stroke={colors.stroke}
                          accent={colors.accent}
                        />
                      </g>
                    </g>
                  )}

                  {/* Compact Dot for non-medallion spots */}
                  {!item.showMedallion && isVisibleDot && (
                    <g>
                      {mapGeometry.kind === 'london' && (
                        <circle cx="0" cy="0" r="11" fill="transparent" />
                      )}
                      <circle
                        cx="0"
                        cy="0"
                        r={
                          mapGeometry.kind === 'london'
                            ? item.status === 'none'
                              ? 4.6
                              : 5.5
                            : item.isCallout
                              ? 4.6
                              : 3.1
                        }
                        fill={
                          item.status === 'none'
                            ? mapGeometry.kind === 'london'
                              ? '#FFFDF8'
                              : '#1E242B'
                            : colors.bg
                        }
                        stroke={item.status === 'none' && mapGeometry.kind !== 'london' ? '#FFFFFF' : colors.border}
                        strokeWidth={1.3}
                      />
                    </g>
                  )}

                  {/* Wishlist Flag */}
                  {(item.kaoriFlag || item.meFlag) && (
                    <ScreenFlagGlyph
                      x={item.showMedallion ? 8.5 : 3.5}
                      y={item.showMedallion ? -7.5 : -3}
                      kaoriFlag={item.kaoriFlag}
                      meFlag={item.meFlag}
                    />
                  )}

                  {/* Travel Safety Advisory Marker */}
                  {item.advisoryLevel && (item.showMedallion || isVisibleDot) && (
                    <ScreenAdvisoryGlyph
                      x={item.showMedallion ? -9.5 : 5.5}
                      y={item.showMedallion ? -8.5 : -5.5}
                      level={item.advisoryLevel}
                    />
                  )}

                  {/* Razor-sharp 1:1 Retina Japanese Label */}
                  {item.showLabel && (
                    <text
                      className="map-label"
                      x="0"
                      y={item.labelYOffset}
                      textAnchor="middle"
                      fontSize={item.isSelected ? 12 : 11}
                      pointerEvents="none"
                    >
                      {item.label}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Bottom Left HUD: Color Legend */}
      <div className="bottom-left-hud">
        <div className="legend-card">
          <span className="legend-item">
            <span className="dot-k" /> {profile.kaoriName}
          </span>
          <span className="legend-item">
            <span className="dot-m" /> {profile.meName}
          </span>
          <span className="legend-item">
            <span className="dot-b" /> 2人制覇
          </span>
          <span className="legend-item">🚩 行きたい</span>
          {mode !== 'london' && mode !== 'japan' && (
            <span className="legend-item">
              <span className="dot-adv" /> 渡航注意・非推奨
            </span>
          )}
        </div>
      </div>

      {/* Bottom Right HUD: Next Trip Gacha + Zoom Stack */}
      <div className="bottom-right-hud">
        <div className="zoom-stack">
          <button
            type="button"
            className="zoom-btn"
            aria-label="ズームイン"
            onClick={() => {
              const rect = canvasRef.current?.getBoundingClientRect();
              if (rect) zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.55, true, true);
            }}
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            className="zoom-btn"
            aria-label="ズームアウト"
            onClick={() => {
              const rect = canvasRef.current?.getBoundingClientRect();
              if (rect) zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.65, true, true);
            }}
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            className="zoom-btn"
            aria-label="全体表示"
            title="全体表示にリセット"
            onClick={resetView}
          >
            <Maximize2 size={15} />
          </button>
        </div>

        <button type="button" className="gacha-btn" onClick={onGacha}>
          <Dices size={17} />
          次の旅ガチャ
        </button>
      </div>
    </div>
  );
};
