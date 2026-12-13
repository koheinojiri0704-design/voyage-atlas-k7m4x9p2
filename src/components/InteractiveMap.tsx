import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoAzimuthalEqualArea, geoGraticule10, geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { Dices, Maximize2, Minus, Plus } from 'lucide-react';
import worldGeoRaw from '../data/geo/world.geo.json';
import europeGeoRaw from '../data/geo/europe.geo.json';
import londonBoroughsRaw from '../data/geo/london-boroughs.geo.json';
import { LONDON_PARKS, RIVER_THAMES_COORDS } from '../data/londonGeography';
import { LONDON_LANDMARKS } from '../data/londonLandmarks';
import { EUROPE_CITIES } from '../data/europeCities';
import { WORLD_COUNTRY_BY_ID } from '../data/worldCountries';
import { LondonCategory, MapMode, PlaceRecord, ProfileSettings } from '../data/types';
import { BoroughStat, getConquestStatus } from '../lib/stats';

const LOGICAL_W = 1000;
const LOGICAL_H = 680;

const worldGeo = worldGeoRaw as unknown as FeatureCollection<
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

const EXTRA_WORLD_CALLOUTS: Array<{ id: string; coords: [number, number] }> = [
  { id: '702', coords: [103.82, 1.35] },  // Singapore
  { id: '462', coords: [73.22, 3.20] },   // Maldives
  { id: '470', coords: [14.51, 35.90] },  // Malta
  { id: '442', coords: [6.13, 49.61] },   // Luxembourg
  { id: '196', coords: [33.43, 35.12] },  // Cyprus
  { id: '096', coords: [114.72, 4.53] },  // Brunei
];

const PRIORITY_EUROPE_LABELS = new Set([
  'eu-london',
  'eu-paris',
  'eu-rome',
  'eu-barcelona',
  'eu-madrid',
  'eu-lisbon',
  'eu-amsterdam',
  'eu-munich',
  'eu-berlin',
  'eu-vienna',
  'eu-prague',
  'eu-budapest',
  'eu-zurich',
  'eu-athens',
  'eu-santorini',
  'eu-dubrovnik',
  'eu-istanbul',
  'eu-copenhagen',
  'eu-stockholm',
  'eu-oslo',
  'eu-helsinki',
  'eu-reykjavik',
  'eu-edinburgh',
  'eu-dublin',
  'eu-nice',
  'eu-venice',
  'eu-naples',
  'eu-warsaw',
]);

const PRIORITY_LONDON_LABELS = new Set([
  'ldn-big-ben',
  'ldn-tower-bridge',
  'ldn-british-museum',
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

export interface FlyTarget {
  lng: number;
  lat: number;
  zoom?: number;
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

function statusFill(
  status: 'none' | 'kaori' | 'me' | 'both',
  hasFlag: boolean,
  isMutualFlag: boolean
): string {
  if (status === 'both') return '#7C3AED';
  if (status === 'kaori') return '#E1495E';
  if (status === 'me') return '#2B7AE8';
  if (isMutualFlag) return '#F9E7B2';
  if (hasFlag) return '#FBF2DA';
  return '#F7F4EC';
}

function statusStroke(status: 'none' | 'kaori' | 'me' | 'both', hasFlag: boolean): string {
  if (status === 'both') return '#F5EFFF';
  if (status === 'kaori') return '#FFF5F6';
  if (status === 'me') return '#F2F8FF';
  if (hasFlag) return '#D97706';
  return '#CFC7B8';
}

function getBoroughTint(stat?: BoroughStat): string {
  if (!stat || stat.either === 0) return '#F5F2E9';
  const ratio = Math.min(1, stat.either / stat.total);
  const alpha = 0.08 + ratio * 0.16;
  if (stat.both > 0 && stat.both >= stat.kaori && stat.both >= stat.me) {
    return `rgba(124, 58, 237, ${alpha.toFixed(2)})`;
  }
  if (stat.kaori > stat.me) {
    return `rgba(225, 73, 94, ${alpha.toFixed(2)})`;
  }
  if (stat.me > stat.kaori) {
    return `rgba(43, 122, 232, ${alpha.toFixed(2)})`;
  }
  return `rgba(124, 58, 237, ${alpha.toFixed(2)})`;
}

const FlagGlyph: React.FC<{
  x: number;
  y: number;
  scaleFactor: number;
  kaoriFlag?: boolean;
  meFlag?: boolean;
}> = ({ x, y, scaleFactor, kaoriFlag, meFlag }) => {
  if (!kaoriFlag && !meFlag) return null;
  const mutual = Boolean(kaoriFlag && meFlag);
  const fill = mutual ? '#F59E0B' : kaoriFlag ? '#E1495E' : '#2B7AE8';
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scaleFactor})`}
      pointerEvents="none"
      aria-hidden="true"
    >
      {/* Pole */}
      <line x1="0" y1="2" x2="0" y2="-16" stroke="#1E242B" strokeWidth="1.8" strokeLinecap="round" />
      {/* Pennant */}
      <path
        d="M 0 -16 L 12 -11.5 L 0 -7 Z"
        fill={fill}
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {mutual && <circle cx="4.2" cy="-11.5" r="1.4" fill="#FFFBEB" />}
    </g>
  );
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  mode,
  londonCategory,
  records,
  profile,
  boroughStats,
  selectedId,
  flyTarget,
  onSelectPlace,
  onGacha,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [vpSize, setVpSize] = useState({ w: 1000, h: 680 });

  const [transform, setTransform] = useState({ tx: 0, ty: 0, scale: 1 });
  const [isAnimating, setIsAnimating] = useState(false);

  const transformRef = useRef(transform);
  transformRef.current = transform;

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<{
    startX: number;
    startY: number;
    moved: number;
    lastPinchDist: number | null;
  }>({ startX: 0, startY: 0, moved: 0, lastPinchDist: null });

  // Measure viewport dimensions cleanly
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

  // Build projection & precomputed paths per map mode
  const mapGeometry = useMemo(() => {
    if (mode === 'london') {
      const proj = geoMercator().fitExtent(
        [
          [34, 48],
          [LOGICAL_W - 34, LOGICAL_H - 42],
        ],
        londonGeo
      );
      const pathGen = geoPath(proj);
      const boroughs = londonGeo.features.map((f) => ({
        name: f.properties.name,
        d: pathGen(f) || '',
        centroid: proj(f.properties.centroid) || [0, 0],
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
      return { kind: 'london' as const, proj, boroughs, thamesPath, parks, landmarks };
    }

    if (mode === 'europe') {
      const proj = geoAzimuthalEqualArea()
        .rotate([-10, -52, 0])
        .fitExtent(
          [
            [24, 52],
            [LOGICAL_W - 24, LOGICAL_H - 36],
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

    // World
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

  const flyToLngLat = useCallback(
    (lng: number, lat: number, targetScale: number, shiftForSheet = false) => {
      const projected = mapGeometry.proj([lng, lat]);
      if (!projected) return;
      const [sx, sy] = projected;
      const { w, h } = vpSize;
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

      setIsAnimating(true);
      setTransform({
        tx: targetScreenX - px * targetScale,
        ty: targetScreenY - py * targetScale,
        scale: targetScale,
      });
    },
    [mapGeometry, vpSize]
  );

  const resetView = useCallback(() => {
    setIsAnimating(true);
    if (mode === 'london') {
      flyToLngLat(-0.123, 51.511, 2.05, false);
    } else {
      setTransform({ tx: 0, ty: 0, scale: 1 });
    }
  }, [mode, flyToLngLat]);

  // Reset / frame cleanly when switching maps
  useEffect(() => {
    if (mode === 'london') {
      const timer = window.setTimeout(() => {
        flyToLngLat(-0.123, 51.511, 2.05, false);
      }, 20);
      return () => clearTimeout(timer);
    } else {
      setIsAnimating(false);
      setTransform({ tx: 0, ty: 0, scale: 1 });
    }
  }, [mode]);

  // Fly smoothly when parent triggers flyTarget
  useEffect(() => {
    if (!flyTarget) return;
    const defaultZoom = mode === 'london' ? 2.8 : mode === 'europe' ? 2.4 : 2.8;
    flyToLngLat(flyTarget.lng, flyTarget.lat, flyTarget.zoom || defaultZoom, true);
  }, [flyTarget, flyToLngLat, mode]);

  const zoomAtPoint = (clientX: number, clientY: number, factor: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const cur = transformRef.current;
    const nextScale = Math.max(0.85, Math.min(14, cur.scale * factor));
    const ratio = nextScale / cur.scale;
    setIsAnimating(false);
    setTransform({
      tx: cx - (cx - cur.tx) * ratio,
      ty: cy - (cy - cur.ty) * ratio,
      scale: nextScale,
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    zoomAtPoint(e.clientX, e.clientY, factor);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsAnimating(false);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 1) {
      gestureRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        moved: 0,
        lastPinchDist: null,
      };
    } else if (pointersRef.current.size === 2) {
      const pts = [...pointersRef.current.values()];
      gestureRef.current.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      gestureRef.current.moved += Math.hypot(dx, dy);
      if (gestureRef.current.moved > 3) {
        setTransform((cur) => ({ ...cur, tx: cur.tx + dx, ty: cur.ty + dy }));
      }
    } else if (pointersRef.current.size === 2) {
      gestureRef.current.moved += 10;
      const pts = [...pointersRef.current.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      if (gestureRef.current.lastPinchDist && dist > 10) {
        const factor = dist / gestureRef.current.lastPinchDist;
        zoomAtPoint(midX, midY, factor);
      }
      gestureRef.current.lastPinchDist = dist;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      gestureRef.current.lastPinchDist = null;
    }
  };

  const handleTapSelect = (id: string) => {
    if (gestureRef.current.moved > 8) return;
    onSelectPlace(id);
  };

  // Inverse scale so pins & flags stay crisp when zooming in
  const pinInv = 1 / Math.pow(Math.max(1, transform.scale), 0.72);
  const labelInv = 1 / Math.pow(Math.max(1, transform.scale), 0.8);

  return (
    <div
      ref={viewportRef}
      className="map-viewport"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        className="map-transform-layer"
        style={{
          transform: `translate3d(${transform.tx}px, ${transform.ty}px, 0) scale(${transform.scale})`,
          transition: isAnimating ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        }}
      >
        <svg
          className="map-svg"
          viewBox={`0 0 ${LOGICAL_W} ${LOGICAL_H}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* === LONDON MAP === */}
          {mapGeometry.kind === 'london' && (
            <g>
              {/* Borough polygons */}
              {mapGeometry.boroughs.map((b) => (
                <path
                  key={b.name}
                  d={b.d}
                  className="london-borough"
                  fill={getBoroughTint(boroughStats[b.name])}
                  stroke="#CFC7B8"
                  strokeWidth={0.85 * pinInv}
                />
              ))}

              {/* Royal Parks */}
              {mapGeometry.parks.map((pk) => (
                <path
                  key={pk.id}
                  d={pk.d}
                  fill="var(--london-park)"
                  stroke="var(--london-park-stroke)"
                  strokeWidth={0.7 * pinInv}
                  pointerEvents="none"
                />
              ))}

              {/* River Thames */}
              <path
                d={mapGeometry.thamesPath}
                fill="none"
                stroke="#9ECAE1"
                strokeWidth={7.5 * pinInv}
                strokeLinecap="round"
                strokeLinejoin="round"
                pointerEvents="none"
              />
              <path
                d={mapGeometry.thamesPath}
                fill="none"
                stroke="#BDE0F2"
                strokeWidth={2.5 * pinInv}
                strokeLinecap="round"
                strokeLinejoin="round"
                pointerEvents="none"
              />

              {/* Subtle Borough labels when zoomed */}
              {transform.scale >= 1.5 &&
                mapGeometry.boroughs.map((b) => (
                  <text
                    key={`lbl-${b.name}`}
                    x={b.centroid[0]}
                    y={b.centroid[1]}
                    textAnchor="middle"
                    fill="rgba(92,103,115,0.45)"
                    fontSize={9 * labelInv}
                    fontWeight={600}
                    pointerEvents="none"
                  >
                    {b.name}
                  </text>
                ))}

              {/* 46 Landmark Pins: Layer 1 (Generous hit auras underneath) */}
              {mapGeometry.landmarks
                .filter((lm) => londonCategory === 'all' || lm.category === londonCategory)
                .map((lm) => (
                  <circle
                    key={`hit-${lm.id}`}
                    cx={lm.xy[0]}
                    cy={lm.xy[1]}
                    r={10 * pinInv}
                    fill="transparent"
                    className="pin-hit-group"
                    onPointerEnter={() => setHoverId(lm.id)}
                    onPointerLeave={() => setHoverId((cur) => (cur === lm.id ? null : cur))}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTapSelect(lm.id);
                    }}
                  />
                ))}

              {/* 46 Landmark Pins: Layer 2 (Visible pin dots on top; conquered/selected above unvisited) */}
              {[...mapGeometry.landmarks]
                .filter((lm) => londonCategory === 'all' || lm.category === londonCategory)
                .sort((a, b) => {
                  const sa = a.id === selectedId ? 4 : getConquestStatus(records[a.id]) !== 'none' ? 2 : 0;
                  const sb = b.id === selectedId ? 4 : getConquestStatus(records[b.id]) !== 'none' ? 2 : 0;
                  return sa - sb;
                })
                .map((lm) => {
                  const rec = records[lm.id];
                  const status = getConquestStatus(rec);
                  const isSelected = selectedId === lm.id;
                  const pinFill =
                    status === 'both'
                      ? '#7C3AED'
                      : status === 'kaori'
                        ? '#E1495E'
                        : status === 'me'
                          ? '#2B7AE8'
                          : '#FFFEFA';
                  const pinStroke = status === 'none' ? '#5C6773' : '#FFFFFF';

                  return (
                    <g
                      key={lm.id}
                      className="pin-hit-group"
                      data-place-id={lm.id}
                      onPointerEnter={() => setHoverId(lm.id)}
                      onPointerLeave={() => setHoverId((cur) => (cur === lm.id ? null : cur))}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTapSelect(lm.id);
                      }}
                    >
                      {isSelected && (
                        <circle
                          cx={lm.xy[0]}
                          cy={lm.xy[1]}
                          r={10.5 * pinInv}
                          fill="none"
                          stroke="#1E242B"
                          strokeWidth={1.9 * pinInv}
                        />
                      )}

                      <circle
                        className="pin-circle"
                        cx={lm.xy[0]}
                        cy={lm.xy[1]}
                        r={(status === 'none' ? 5.2 : 6.5) * pinInv}
                        fill={pinFill}
                        stroke={pinStroke}
                        strokeWidth={1.6 * pinInv}
                      />

                      {status === 'both' && (
                        <circle
                          cx={lm.xy[0]}
                          cy={lm.xy[1]}
                          r={1.9 * pinInv}
                          fill="#FEF08A"
                          pointerEvents="none"
                        />
                      )}
                    </g>
                  );
                })}

              {/* 46 Landmark Pins: Layer 3 (Flags & Labels non-blocking) */}
              {mapGeometry.landmarks
                .filter((lm) => londonCategory === 'all' || lm.category === londonCategory)
                .map((lm) => {
                  const rec = records[lm.id];
                  const isSelected = selectedId === lm.id;
                  const isHovered = hoverId === lm.id;
                  const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                  const showLabel =
                    isSelected ||
                    isHovered ||
                    transform.scale >= 3.2 ||
                    PRIORITY_LONDON_LABELS.has(lm.id);

                  return (
                    <g key={`meta-${lm.id}`} pointerEvents="none">
                      {hasFlag && (
                        <FlagGlyph
                          x={lm.xy[0] + 4 * pinInv}
                          y={lm.xy[1] - 3.5 * pinInv}
                          scaleFactor={0.75 * pinInv}
                          kaoriFlag={rec?.kaoriFlag}
                          meFlag={rec?.meFlag}
                        />
                      )}
                      {showLabel && (
                        <text
                          className="map-label"
                          x={lm.xy[0]}
                          y={lm.xy[1] + 13.5 * labelInv}
                          textAnchor="middle"
                          fontSize={9.2 * labelInv}
                        >
                          {lm.nameJa.split(' & ')[0].split('（')[0]}
                        </text>
                      )}
                    </g>
                  );
                })}
            </g>
          )}

          {/* === EUROPE MAP (City -> Region Coloring) === */}
          {mapGeometry.kind === 'europe' && (
            <g>
              <path
                d={mapGeometry.graticulePath}
                fill="none"
                stroke="#C5DAE6"
                strokeWidth={0.6 * pinInv}
                pointerEvents="none"
              />

              {/* 56 Merged Region Polygons */}
              {mapGeometry.regions.map((reg) => {
                const rec = records[reg.id];
                const status = getConquestStatus(rec);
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
                    fill={statusFill(status, hasFlag, mutualFlag)}
                    stroke={
                      isHovered && !isSelected
                        ? '#1E242B'
                        : statusStroke(status, hasFlag)
                    }
                    strokeWidth={(isHovered ? 1.5 : 0.85) * pinInv}
                    onPointerEnter={() => setHoverId(reg.id)}
                    onPointerLeave={() => setHoverId((cur) => (cur === reg.id ? null : cur))}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTapSelect(reg.id);
                    }}
                  />
                );
              })}

              {/* 56 City Anchor Dots & Flags */}
              {mapGeometry.cities.map((city) => {
                const rec = records[city.id];
                const status = getConquestStatus(rec);
                const isSelected = selectedId === city.id;
                const isHovered = hoverId === city.id;
                const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                const isMicroRegion = city.id === 'eu-malta' || city.id === 'eu-luxembourg';
                const showLabel =
                  isSelected ||
                  isHovered ||
                  hasFlag ||
                  status !== 'none' ||
                  transform.scale >= 2.2 ||
                  PRIORITY_EUROPE_LABELS.has(city.id);
                const labelDx = city.id === 'eu-bratislava' ? 14 * labelInv : 0;
                const labelDy = city.id === 'eu-bratislava' ? -9 * labelInv : 12.5 * labelInv;

                return (
                  <g
                    key={`pin-${city.id}`}
                    className={isMicroRegion ? 'pin-hit-group' : undefined}
                    pointerEvents={isMicroRegion ? 'auto' : 'none'}
                    onClick={
                      isMicroRegion
                        ? (e) => {
                            e.stopPropagation();
                            handleTapSelect(city.id);
                          }
                        : undefined
                    }
                  >
                    {isMicroRegion && (
                      <circle cx={city.xy[0]} cy={city.xy[1]} r={8 * pinInv} fill="transparent" />
                    )}
                    <circle
                      cx={city.xy[0]}
                      cy={city.xy[1]}
                      r={(isSelected ? 5 : 3.2) * pinInv}
                      fill={status === 'none' ? '#1E242B' : '#FFFFFF'}
                      stroke={status === 'none' ? '#FFFFFF' : '#1E242B'}
                      strokeWidth={1.15 * pinInv}
                    />
                    <FlagGlyph
                      x={city.xy[0] + 3 * pinInv}
                      y={city.xy[1] - 3 * pinInv}
                      scaleFactor={0.8 * pinInv}
                      kaoriFlag={rec?.kaoriFlag}
                      meFlag={rec?.meFlag}
                    />
                    {showLabel && (
                      <text
                        className="map-label"
                        x={city.xy[0] + labelDx}
                        y={city.xy[1] + labelDy}
                        textAnchor="middle"
                        fontSize={9 * labelInv}
                      >
                        {city.cityJa.split(' & ')[0].split('（')[0]}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* === WORLD MAP === */}
          {mapGeometry.kind === 'world' && (
            <g>
              <path
                d={mapGeometry.spherePath}
                fill="#E3EFF6"
                stroke="#C1D8E6"
                strokeWidth={0.9 * pinInv}
                pointerEvents="none"
              />
              <path
                d={mapGeometry.graticulePath}
                fill="none"
                stroke="#CBE0EC"
                strokeWidth={0.5 * pinInv}
                pointerEvents="none"
              />

              {/* 173 Country Polygons */}
              {mapGeometry.countries.map((c) => {
                const rec = records[c.id];
                const status = getConquestStatus(rec);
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
                    fill={statusFill(status, hasFlag, mutualFlag)}
                    stroke={
                      isHovered && !isSelected ? '#1E242B' : statusStroke(status, hasFlag)
                    }
                    strokeWidth={(isHovered ? 1.3 : 0.6) * pinInv}
                    onPointerEnter={() => setHoverId(c.id)}
                    onPointerLeave={() => setHoverId((cur) => (cur === c.id ? null : cur))}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTapSelect(c.id);
                    }}
                  />
                );
              })}

              {/* Microstates & Island Callout Circles (Singapore, Maldives, Malta, etc.) */}
              {mapGeometry.callouts.map((co) => {
                const rec = records[co.id];
                const meta = WORLD_COUNTRY_BY_ID[co.id];
                if (!meta) return null;
                const status = getConquestStatus(rec);
                const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
                const mutualFlag = Boolean(rec?.kaoriFlag && rec?.meFlag);
                const isSelected = selectedId === co.id;
                return (
                  <g
                    key={`co-${co.id}`}
                    className="pin-hit-group"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTapSelect(co.id);
                    }}
                  >
                    <circle cx={co.xy[0]} cy={co.xy[1]} r={11 * pinInv} fill="transparent" />
                    <circle
                      cx={co.xy[0]}
                      cy={co.xy[1]}
                      r={4.2 * pinInv}
                      fill={statusFill(status, hasFlag, mutualFlag)}
                      stroke={isSelected ? '#1E242B' : '#5C6773'}
                      strokeWidth={(isSelected ? 1.8 : 1) * pinInv}
                    />
                  </g>
                );
              })}

              {/* Wishlist Flags across World Countries */}
              {mapGeometry.countries.map((c) => {
                const rec = records[c.id];
                if (!rec?.kaoriFlag && !rec?.meFlag) return null;
                return (
                  <FlagGlyph
                    key={`wflag-${c.id}`}
                    x={c.centroidXY[0]}
                    y={c.centroidXY[1]}
                    scaleFactor={0.82 * pinInv}
                    kaoriFlag={rec.kaoriFlag}
                    meFlag={rec.meFlag}
                  />
                );
              })}
              {mapGeometry.callouts.map((co) => {
                const rec = records[co.id];
                if (!rec?.kaoriFlag && !rec?.meFlag) return null;
                return (
                  <FlagGlyph
                    key={`wcflag-${co.id}`}
                    x={co.xy[0] + 2 * pinInv}
                    y={co.xy[1] - 2 * pinInv}
                    scaleFactor={0.82 * pinInv}
                    kaoriFlag={rec.kaoriFlag}
                    meFlag={rec.meFlag}
                  />
                );
              })}
            </g>
          )}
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
              const rect = viewportRef.current?.getBoundingClientRect();
              if (rect) zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.38);
            }}
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            className="zoom-btn"
            aria-label="ズームアウト"
            onClick={() => {
              const rect = viewportRef.current?.getBoundingClientRect();
              if (rect) zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 0.72);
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
