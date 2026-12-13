import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as topojson from 'topojson-client';
import { geoArea, geoCentroid } from 'd3-geo';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const geoOutDir = path.join(rootDir, 'src', 'data', 'geo');
fs.mkdirSync(geoOutDir, { recursive: true });

function roundCoords(coords, decimals) {
  if (typeof coords[0] === 'number') {
    const factor = 10 ** decimals;
    return [
      Math.round(coords[0] * factor) / factor,
      Math.round(coords[1] * factor) / factor,
    ];
  }
  return coords.map((c) => roundCoords(c, decimals));
}

function getLargestPolygonCentroid(geometry) {
  if (!geometry) return [0, 0];
  let bestPoly = null;
  let bestArea = -1;

  if (geometry.type === 'Polygon') {
    bestPoly = geometry;
  } else if (geometry.type === 'MultiPolygon') {
    for (const rings of geometry.coordinates) {
      const poly = { type: 'Polygon', coordinates: rings };
      const area = geoArea(poly);
      if (area > bestArea) {
        bestArea = area;
        bestPoly = poly;
      }
    }
  }

  if (!bestPoly) return [0, 0];
  const [lon, lat] = geoCentroid(bestPoly);
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return [0, 0];
  return [Math.round(lon * 100) / 100, Math.round(lat * 100) / 100];
}

// Manual centroid overrides for countries whose geometry spans awkward shapes/territories
const WORLD_CENTROID_OVERRIDES = {
  '250': [2.4, 46.6],    // France (Metropolitan)
  '528': [5.3, 52.2],    // Netherlands
  '578': [9.5, 61.5],    // Norway
  '840': [-98.5, 39.8],  // United States
  '124': [-106.3, 56.1], // Canada
  '643': [95.0, 62.0],   // Russia
  '360': [113.9, -2.5],  // Indonesia
  '392': [138.2, 36.2],  // Japan
  '458': [102.0, 4.2],   // Malaysia
  '152': [-71.5, -35.6], // Chile
  '208': [9.5, 56.1],    // Denmark
  '620': [-8.2, 39.6],   // Portugal
  '724': [-3.7, 40.4],   // Spain
  '826': [-2.5, 54.0],   // United Kingdom
  '036': [134.5, -25.2], // Australia
  '554': [172.5, -41.5], // New Zealand
};

async function buildWorld() {
  console.log('Building world.geo.json...');
  const worldTopoPath = path.join(rootDir, 'node_modules', 'world-atlas', 'countries-110m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldTopoPath, 'utf8'));
  const fc = topojson.feature(worldTopo, worldTopo.objects.countries);

  const features = [];
  for (const f of fc.features) {
    const rawId = f.id ?? f.properties?.iso_n3 ?? '';
    const strId = String(rawId).trim();
    if (!strId || strId === '010' || strId === '10') continue; // Exclude Antarctica
    const id = /^\d+$/.test(strId) ? strId.padStart(3, '0') : strId;

    const centroid = WORLD_CENTROID_OVERRIDES[id] || getLargestPolygonCentroid(f.geometry);
    features.push({
      type: 'Feature',
      id,
      properties: {
        id,
        name: f.properties?.name || id,
        centroid,
      },
      geometry: {
        type: f.geometry.type,
        coordinates: roundCoords(f.geometry.coordinates, 2),
      },
    });
  }

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'world.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(`  -> Wrote ${features.length} world features (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
}

const EUROPE_REGIONS = [
  // France (6)
  { id: 'eu-paris', patterns: ['FR10', 'FRB0', 'FRE1', 'FRE2'] },
  { id: 'eu-nice', patterns: ['FRL0', 'FRM0'] },
  { id: 'eu-mont-saint-michel', patterns: ['FRD1', 'FRD2', 'FRH0', 'FRG0'] },
  { id: 'eu-strasbourg', patterns: ['FRF1', 'FRF2', 'FRF3', 'FRC1', 'FRC2'] },
  { id: 'eu-lyon', patterns: ['FRK1', 'FRK2'] },
  { id: 'eu-bordeaux', patterns: ['FRI1', 'FRI2', 'FRI3', 'FRJ1', 'FRJ2'] },
  // Italy (6)
  { id: 'eu-rome', patterns: ['ITI4', 'ITI2', 'ITI3', 'ITF1', 'ITF2'] },
  { id: 'eu-florence', patterns: ['ITI1'] },
  { id: 'eu-venice', patterns: ['ITH1', 'ITH2', 'ITH3', 'ITH4', 'ITH5'] },
  { id: 'eu-milan', patterns: ['ITC1', 'ITC2', 'ITC3', 'ITC4'] },
  { id: 'eu-naples', patterns: ['ITF3', 'ITF4', 'ITF5', 'ITF6'] },
  { id: 'eu-sicily', patterns: ['ITG1', 'ITG2'] },
  // Spain (4)
  { id: 'eu-barcelona', patterns: ['ES51', 'ES52', 'ES53'] },
  { id: 'eu-madrid', patterns: ['ES30', 'ES41', 'ES42', 'ES43'] },
  { id: 'eu-seville', patterns: ['ES61', 'ES62'] },
  { id: 'eu-san-sebastian', patterns: ['ES11', 'ES12', 'ES13', 'ES21', 'ES22', 'ES23', 'ES24'] },
  // UK & Ireland (5)
  { id: 'eu-london', patterns: ['UKI*', 'UKJ*', 'UKH*'] },
  { id: 'eu-bath', patterns: ['UKK*', 'UKL*'] },
  { id: 'eu-manchester', patterns: ['UKC*', 'UKD*', 'UKE*', 'UKF*', 'UKG*'] },
  { id: 'eu-edinburgh', patterns: ['UKM*', 'UKN0'] },
  { id: 'eu-dublin', patterns: ['IE*'] },
  // Germany (4)
  { id: 'eu-munich', patterns: ['DE2*'] },
  { id: 'eu-berlin', patterns: ['DE30', 'DE40', 'DE80', 'DED*', 'DEE0', 'DEG0'] },
  { id: 'eu-frankfurt', patterns: ['DE1*', 'DE7*', 'DEB*', 'DEC0'] },
  { id: 'eu-cologne', patterns: ['DE50', 'DE60', 'DE9*', 'DEA*', 'DEF0'] },
  // Portugal (2)
  { id: 'eu-lisbon', patterns: ['PT15', 'PT17', 'PT18'] },
  { id: 'eu-porto', patterns: ['PT11', 'PT16'] },
  // Benelux (3)
  { id: 'eu-amsterdam', patterns: ['NL*'] },
  { id: 'eu-brussels', patterns: ['BE*'] },
  { id: 'eu-luxembourg', patterns: ['LU00'] },
  // Alps (4)
  { id: 'eu-zurich', patterns: ['CH02', 'CH03', 'CH04', 'CH05', 'CH06', 'LI00'] },
  { id: 'eu-geneva', patterns: ['CH01', 'CH07'] },
  { id: 'eu-vienna', patterns: ['AT1*', 'AT2*'] },
  { id: 'eu-salzburg', patterns: ['AT3*'] },
  // Central/East (6)
  { id: 'eu-prague', patterns: ['CZ*'] },
  { id: 'eu-budapest', patterns: ['HU*'] },
  { id: 'eu-krakow', patterns: ['PL21', 'PL22', 'PL51', 'PL52', 'PL72', 'PL82'] },
  { id: 'eu-warsaw', patterns: ['PL4*', 'PL6*', 'PL71', 'PL81', 'PL84', 'PL9*'] },
  { id: 'eu-bratislava', patterns: ['SK*'] },
  { id: 'eu-bucharest', patterns: ['RO*'] },
  // Nordics (7)
  { id: 'eu-copenhagen', patterns: ['DK*'] },
  { id: 'eu-stockholm', patterns: ['SE1*', 'SE2*'] },
  { id: 'eu-lapland-se', patterns: ['SE3*'] },
  { id: 'eu-oslo', patterns: ['NO02', 'NO08', 'NO09'] },
  { id: 'eu-bergen', patterns: ['NO06', 'NO07', 'NO0A'] },
  { id: 'eu-helsinki', patterns: ['FI*'] },
  { id: 'eu-reykjavik', patterns: ['IS00'] },
  // Med / Balkans / Baltics (9)
  { id: 'eu-athens', patterns: ['EL30', 'EL5*', 'EL6*'] },
  { id: 'eu-santorini', patterns: ['EL4*'] },
  { id: 'eu-dubrovnik', patterns: ['HR03'] },
  { id: 'eu-ljubljana', patterns: ['SI*', 'HR02', 'HR05', 'HR06'] },
  { id: 'eu-tallinn', patterns: ['EE00', 'LV00', 'LT*'] },
  { id: 'eu-malta', patterns: ['MT00'] },
  { id: 'eu-sofia', patterns: ['BG*', 'RS*', 'ME00', 'AL*', 'MK00'] },
  { id: 'eu-istanbul', patterns: ['TR10', 'TR21', 'TR22', 'TR31', 'TR32', 'TR33', 'TR41', 'TR42'] },
  { id: 'eu-cyprus', patterns: ['CY00'] },
];

const OVERSEAS_EXCLUDE = new Set([
  'FRY1', 'FRY2', 'FRY3', 'FRY4', 'FRY5',
  'ES70', 'ES63', 'ES64',
  'PT20', 'PT30',
  'NO0B',
]);

function matchesPattern(nutsId, pattern) {
  if (pattern.endsWith('*')) {
    return nutsId.startsWith(pattern.slice(0, -1));
  }
  return nutsId === pattern;
}

async function buildEurope() {
  console.log('Fetching Eurostat NUTS-2 TopoJSON...');
  const url = 'https://gisco-services.ec.europa.eu/distribution/v2/nuts/topojson/NUTS_RG_20M_2021_4326_LEVL_2.json';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Eurostat fetch failed: ${res.status}`);
  const topo = await res.json();
  const objName = Object.keys(topo.objects)[0];
  const geoms = topo.objects[objName].geometries.filter(
    (g) => !OVERSEAS_EXCLUDE.has(g.properties.NUTS_ID)
  );

  // Also collect background eastern Turkey (non-istanbul) as neutral context if desired, or keep clean Europe silhouette
  const features = [];
  for (const reg of EUROPE_REGIONS) {
    const matched = geoms.filter((g) =>
      reg.patterns.some((p) => matchesPattern(g.properties.NUTS_ID, p))
    );
    if (matched.length === 0) {
      throw new Error(`No NUTS-2 geometries matched for ${reg.id}`);
    }
    const merged = topojson.merge(topo, matched);
    if (!merged || !merged.coordinates || merged.coordinates.length === 0) {
      throw new Error(`Empty merged geometry for ${reg.id}`);
    }
    features.push({
      type: 'Feature',
      id: reg.id,
      properties: {
        id: reg.id,
        nutsCount: matched.length,
        centroid: getLargestPolygonCentroid(merged),
      },
      geometry: {
        type: merged.type,
        coordinates: roundCoords(merged.coordinates, 3),
      },
    });
  }

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'europe.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(`  -> Wrote ${features.length} Europe city-regions (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
}

function normalizeRingWinding(ring, shouldBeExterior) {
  const polyArea = geoArea({ type: 'Polygon', coordinates: [ring] });
  const isExteriorOnSphere = polyArea < 2 * Math.PI;
  if (shouldBeExterior !== isExteriorOnSphere) {
    return [...ring].reverse();
  }
  return ring;
}

function normalizeGeometryWinding(geometry) {
  if (geometry.type === 'Polygon') {
    return {
      type: 'Polygon',
      coordinates: geometry.coordinates.map((ring, idx) =>
        normalizeRingWinding(ring, idx === 0)
      ),
    };
  }
  if (geometry.type === 'MultiPolygon') {
    return {
      type: 'MultiPolygon',
      coordinates: geometry.coordinates.map((poly) =>
        poly.map((ring, idx) => normalizeRingWinding(ring, idx === 0))
      ),
    };
  }
  return geometry;
}

async function buildLondon() {
  console.log('Fetching London 33 Boroughs GeoJSON...');
  const url = 'https://raw.githubusercontent.com/radoi90/housequest-data/master/london_boroughs.geojson';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`London boroughs fetch failed: ${res.status}`);
  const raw = await res.json();

  const features = raw.features.map((f) => {
    const fixedGeom = normalizeGeometryWinding(f.geometry);
    return {
      type: 'Feature',
      id: f.properties.name,
      properties: {
        name: f.properties.name,
        centroid: getLargestPolygonCentroid(fixedGeom),
      },
      geometry: {
        type: fixedGeom.type,
        coordinates: roundCoords(fixedGeom.coordinates, 4),
      },
    };
  });

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'london-boroughs.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(`  -> Wrote ${features.length} London boroughs (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
}

await buildWorld();
await buildEurope();
await buildLondon();
console.log('All cartographic assets built successfully!');
