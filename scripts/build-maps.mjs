import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as topojson from 'topojson-client';
import { geoArea, geoBounds, geoCentroid } from 'd3-geo';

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

function dedupeRing(ring) {
  if (!ring || ring.length === 0) return ring;
  const out = [ring[0]];
  for (let i = 1; i < ring.length; i++) {
    const prev = out[out.length - 1];
    const cur = ring[i];
    if (cur[0] !== prev[0] || cur[1] !== prev[1]) {
      out.push(cur);
    }
  }
  if (out.length >= 2) {
    const first = out[0];
    const last = out[out.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      out.push([first[0], first[1]]);
    }
  }
  return out;
}

function cleanGeometryRings(geometry, decimals) {
  const rounded = roundCoords(geometry.coordinates, decimals);
  if (geometry.type === 'Polygon') {
    const rings = rounded
      .map(dedupeRing)
      .filter((r, idx) => idx === 0 || r.length >= 4);
    return { type: 'Polygon', coordinates: rings };
  }
  if (geometry.type === 'MultiPolygon') {
    const polys = rounded
      .map((poly) => poly.map(dedupeRing).filter((r, idx) => idx === 0 || r.length >= 4))
      .filter((poly, idx, arr) => (poly[0] && poly[0].length >= 4) || arr.length === 1);
    return {
      type: 'MultiPolygon',
      coordinates: polys.length > 0 ? polys : rounded.slice(0, 1),
    };
  }
  return { type: geometry.type, coordinates: rounded };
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
  if (!geometry) return geometry;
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

const WORLD_CENTROID_OVERRIDES = {
  '250': [2.4, 46.6],    // France (Metropolitan)
  '528': [5.3, 52.2],    // Netherlands
  '578': [9.5, 61.5],    // Norway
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

const FIPS_TO_US_CODE = {
  '01': 'us-AL', '02': 'us-AK', '04': 'us-AZ', '05': 'us-AR', '06': 'us-CA',
  '08': 'us-CO', '09': 'us-CT', '10': 'us-DE', '11': 'us-DC', '12': 'us-FL',
  '13': 'us-GA', '15': 'us-HI', '16': 'us-ID', '17': 'us-IL', '18': 'us-IN',
  '19': 'us-IA', '20': 'us-KS', '21': 'us-KY', '22': 'us-LA', '23': 'us-ME',
  '24': 'us-MD', '25': 'us-MA', '26': 'us-MI', '27': 'us-MN', '28': 'us-MS',
  '29': 'us-MO', '30': 'us-MT', '31': 'us-NE', '32': 'us-NV', '33': 'us-NH',
  '34': 'us-NJ', '35': 'us-NM', '36': 'us-NY', '37': 'us-NC', '38': 'us-ND',
  '39': 'us-OH', '40': 'us-OK', '41': 'us-OR', '42': 'us-PA', '44': 'us-RI',
  '45': 'us-SC', '46': 'us-SD', '47': 'us-TN', '48': 'us-TX', '49': 'us-UT',
  '50': 'us-VT', '51': 'us-VA', '53': 'us-WA', '54': 'us-WV', '55': 'us-WI',
  '56': 'us-WY',
};

const US_CENTROID_OVERRIDES = {
  'us-AK': [-152.0, 64.2],
  'us-HI': [-157.8, 21.3],
  'us-MI': [-84.5, 43.3],
  'us-FL': [-81.5, 28.0],
  'us-MD': [-76.6, 39.0],
  'us-DC': [-77.04, 38.9],
  'us-LA': [-92.0, 31.0],
  'us-NJ': [-74.5, 40.1],
  'us-RI': [-71.5, 41.7],
  'us-DE': [-75.5, 39.0],
};

async function buildWorld() {
  console.log('Building world.geo.json (World Countries + 51 US States)...');
  const worldTopoPath = path.join(rootDir, 'node_modules', 'world-atlas', 'countries-110m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldTopoPath, 'utf8'));
  const fc = topojson.feature(worldTopo, worldTopo.objects.countries);

  const features = [];
  for (const f of fc.features) {
    const rawId = f.id ?? f.properties?.iso_n3 ?? '';
    const strId = String(rawId).trim();
    const id = /^\d+$/.test(strId) ? strId.padStart(3, '0') : strId;
    if (!id || id === '010' || id === '840') continue; // Exclude Antarctica & single USA polygon

    const centroid = WORLD_CENTROID_OVERRIDES[id] || getLargestPolygonCentroid(f.geometry);
    features.push({
      type: 'Feature',
      id,
      properties: {
        id,
        name: f.properties?.name || id,
        centroid,
      },
      geometry: cleanGeometryRings(f.geometry, 2),
    });
  }

  // Merge 50 US States + DC from us-atlas/states-10m.json
  const usTopoPath = path.join(rootDir, 'node_modules', 'us-atlas', 'states-10m.json');
  const usTopo = JSON.parse(fs.readFileSync(usTopoPath, 'utf8'));
  const usFc = topojson.feature(usTopo, usTopo.objects.states);

  let usCount = 0;
  for (const sf of usFc.features) {
    const fips = String(sf.id).padStart(2, '0');
    const usId = FIPS_TO_US_CODE[fips];
    if (!usId) continue;

    const fixedGeom = normalizeGeometryWinding(sf.geometry);
    const area = geoArea(fixedGeom);
    if (area > Math.PI) {
      throw new Error(`US State ${usId} (${sf.properties?.name}) has inverted winding area ${area}`);
    }
    const centroid = US_CENTROID_OVERRIDES[usId] || getLargestPolygonCentroid(fixedGeom);
    features.push({
      type: 'Feature',
      id: usId,
      properties: {
        id: usId,
        name: sf.properties?.name || usId,
        centroid,
      },
      geometry: cleanGeometryRings(fixedGeom, 2),
    });
    usCount++;
  }

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'world.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(
    `  -> Wrote ${features.length} world features (${usCount} US states) (${(
      fs.statSync(outPath).size / 1024
    ).toFixed(1)} KB)`
  );
}

const EUROPE_REGIONS = [
  // UK (17)
  { id: 'eu-london', patterns: ['UKI*', 'UKH2*', 'UKH3*'] },
  { id: 'eu-oxford', patterns: ['UKJ1*'] },
  { id: 'eu-brighton', patterns: ['UKJ2*', 'UKJ3*', 'UKJ4*'] },
  { id: 'eu-cambridge', patterns: ['UKH1*'] },
  { id: 'eu-bath', patterns: ['UKK11', 'UKK12', 'UKK14', 'UKK15'] },
  { id: 'eu-cotswolds', patterns: ['UKK13'] },
  { id: 'eu-cornwall', patterns: ['UKK2*', 'UKK3*', 'UKK4*'] },
  { id: 'eu-wales', patterns: ['UKL*'] },
  { id: 'eu-stoke-on-trent', patterns: ['UKG23', 'UKG24'] },
  { id: 'eu-stratford', patterns: ['UKG1*', 'UKG21', 'UKG22', 'UKG3*', 'UKF*'] },
  { id: 'eu-manchester', patterns: ['UKD3*', 'UKD4*', 'UKD6*'] },
  { id: 'eu-liverpool', patterns: ['UKD7*'] },
  { id: 'eu-lake-district', patterns: ['UKD1*'] },
  { id: 'eu-york', patterns: ['UKE*', 'UKC*'] },
  { id: 'eu-edinburgh', patterns: ['UKM7*', 'UKM8*', 'UKM9*'] },
  { id: 'eu-highlands', patterns: ['UKM5*', 'UKM6*'] },
  { id: 'eu-belfast', patterns: ['UKN*'] },

  // Ireland (2)
  { id: 'eu-dublin', patterns: ['IE06*'] },
  { id: 'eu-galway', patterns: ['IE04*', 'IE05*'] },

  // France (15)
  { id: 'eu-paris', patterns: ['FR10*'] },
  { id: 'eu-lille', patterns: ['FRE*'] },
  { id: 'eu-mont-saint-michel', patterns: ['FRD*'] },
  { id: 'eu-saint-malo', patterns: ['FRH*'] },
  { id: 'eu-loire', patterns: ['FRB*', 'FRG*'] },
  { id: 'eu-strasbourg', patterns: ['FRF1*'] },
  { id: 'eu-dijon', patterns: ['FRC*', 'FRF2*', 'FRF3*'] },
  { id: 'eu-lyon', patterns: ['FRK1*', 'FRK21', 'FRK22', 'FRK23', 'FRK25', 'FRK26'] },
  { id: 'eu-chamonix', patterns: ['FRK24', 'FRK27', 'FRK28'] },
  { id: 'eu-nice', patterns: ['FRL03'] },
  { id: 'eu-verdon', patterns: ['FRL05'] },
  { id: 'eu-provence', patterns: ['FRL01', 'FRL02', 'FRL04', 'FRL06'] },
  { id: 'eu-corsica', patterns: ['FRM*'] },
  { id: 'eu-bordeaux', patterns: ['FRI*'] },
  { id: 'eu-carcassonne', patterns: ['FRJ*'] },

  // Spain (10)
  { id: 'eu-barcelona', patterns: ['ES51*'] },
  { id: 'eu-valencia', patterns: ['ES52*'] },
  { id: 'eu-mallorca', patterns: ['ES53*'] },
  { id: 'eu-madrid', patterns: ['ES30*', 'ES42*', 'ES43*'] },
  { id: 'eu-segovia', patterns: ['ES41*', 'ES24*'] },
  { id: 'eu-san-sebastian', patterns: ['ES21*', 'ES22*', 'ES23*'] },
  { id: 'eu-santiago', patterns: ['ES1*'] },
  { id: 'eu-seville', patterns: ['ES612', 'ES613', 'ES615', 'ES618'] },
  { id: 'eu-granada', patterns: ['ES611', 'ES614', 'ES616', 'ES62*'] },
  { id: 'eu-ronda', patterns: ['ES617'] },

  // Portugal (3)
  { id: 'eu-lisbon', patterns: ['PT17*', 'PT18*'] },
  { id: 'eu-porto', patterns: ['PT11*', 'PT16*'] },
  { id: 'eu-algarve', patterns: ['PT15*'] },

  // Netherlands (3)
  { id: 'eu-amsterdam', patterns: ['NL32*', 'NL1*', 'NL21*'] },
  { id: 'eu-utrecht', patterns: ['NL31*', 'NL22*', 'NL23*'] },
  { id: 'eu-rotterdam', patterns: ['NL33*', 'NL34*', 'NL4*'] },

  // Belgium & Luxembourg (3)
  { id: 'eu-brussels', patterns: ['BE1*', 'BE21*', 'BE22*', 'BE24*', 'BE3*'] },
  { id: 'eu-bruges', patterns: ['BE23*', 'BE25*'] },
  { id: 'eu-luxembourg', patterns: ['LU0*'] },

  // Italy (12)
  { id: 'eu-rome', patterns: ['ITI4*', 'ITI2*', 'ITI3*', 'ITF1*', 'ITF2*'] },
  { id: 'eu-florence', patterns: ['ITI1*'] },
  { id: 'eu-venice', patterns: ['ITH3*', 'ITH4*'] },
  { id: 'eu-dolomites', patterns: ['ITH1*', 'ITH2*', 'ITH5*'] },
  { id: 'eu-milan', patterns: ['ITC41', 'ITC46', 'ITC47', 'ITC48', 'ITC49', 'ITC4A', 'ITC4B', 'ITC4C', 'ITC4D', 'ITC1*'] },
  { id: 'eu-lake-como', patterns: ['ITC42', 'ITC43', 'ITC44', 'ITC2*'] },
  { id: 'eu-cinque-terre', patterns: ['ITC3*'] },
  { id: 'eu-naples', patterns: ['ITF31', 'ITF32', 'ITF33', 'ITF34'] },
  { id: 'eu-amalfi', patterns: ['ITF35'] },
  { id: 'eu-alberobello', patterns: ['ITF4*', 'ITF5*', 'ITF6*'] },
  { id: 'eu-sicily', patterns: ['ITG1*'] },
  { id: 'eu-sardinia', patterns: ['ITG2*'] },

  // Germany (9)
  { id: 'eu-munich', patterns: ['DE211', 'DE212', 'DE213', 'DE214', 'DE215', 'DE216', 'DE217', 'DE218', 'DE219', 'DE21A', 'DE21B', 'DE21C', 'DE21E', 'DE21F', 'DE21G', 'DE21H', 'DE21I', 'DE21J', 'DE21K', 'DE21L', 'DE21M', 'DE22*', 'DE23*'] },
  { id: 'eu-neuschwanstein', patterns: ['DE27*', 'DE21D', 'DE21N'] },
  { id: 'eu-rothenburg', patterns: ['DE24*', 'DE25*', 'DE26*'] },
  { id: 'eu-berlin', patterns: ['DE3*', 'DE4*', 'DE8*', 'DEE*'] },
  { id: 'eu-dresden', patterns: ['DED*', 'DEG*'] },
  { id: 'eu-frankfurt', patterns: ['DE11*', 'DE125', 'DE126', 'DE127', 'DE128', 'DE7*', 'DEB*', 'DEC*'] },
  { id: 'eu-baden-baden', patterns: ['DE121', 'DE122', 'DE123', 'DE124', 'DE129', 'DE12A', 'DE12B', 'DE12C', 'DE13*', 'DE14*'] },
  { id: 'eu-cologne', patterns: ['DEA*'] },
  { id: 'eu-hamburg', patterns: ['DE5*', 'DE6*', 'DE9*', 'DEF*'] },

  // Switzerland & Liechtenstein (5)
  { id: 'eu-zurich', patterns: ['CH03*', 'CH04*', 'CH051', 'CH052', 'CH053', 'CH054', 'CH055', 'CH057', 'LI0*'] },
  { id: 'eu-st-moritz', patterns: ['CH056'] },
  { id: 'eu-interlaken', patterns: ['CH02*', 'CH06*'] },
  { id: 'eu-zermatt', patterns: ['CH012', 'CH07*'] },
  { id: 'eu-geneva', patterns: ['CH011', 'CH013'] },

  // Austria (4)
  { id: 'eu-vienna', patterns: ['AT1*', 'AT2*'] },
  { id: 'eu-salzburg', patterns: ['AT32*'] },
  { id: 'eu-hallstatt', patterns: ['AT31*'] },
  { id: 'eu-innsbruck', patterns: ['AT33*', 'AT34*'] },

  // Croatia & Slovenia (5)
  { id: 'eu-plitvice', patterns: ['HR032', 'HR027'] },
  { id: 'eu-dubrovnik', patterns: ['HR037'] },
  { id: 'eu-split', patterns: ['HR033', 'HR034', 'HR035'] },
  { id: 'eu-istria', patterns: ['HR031', 'HR036'] },
  {
    id: 'eu-ljubljana',
    patterns: ['SI*', 'HR05*', 'HR06*', 'HR021', 'HR022', 'HR023', 'HR024', 'HR025', 'HR026', 'HR028'],
  },

  // Central & Eastern Europe (9)
  { id: 'eu-prague', patterns: ['CZ01*', 'CZ02*', 'CZ04*', 'CZ05*'] },
  { id: 'eu-cesky-krumlov', patterns: ['CZ03*', 'CZ06*', 'CZ07*', 'CZ08*'] },
  { id: 'eu-budapest', patterns: ['HU*'] },
  { id: 'eu-krakow', patterns: ['PL2*', 'PL5*', 'PL72*', 'PL82*'] },
  { id: 'eu-warsaw', patterns: ['PL71*', 'PL81*', 'PL84*', 'PL9*'] },
  { id: 'eu-gdansk', patterns: ['PL4*', 'PL6*'] },
  { id: 'eu-bratislava', patterns: ['SK*'] },
  { id: 'eu-bucharest', patterns: ['RO2*', 'RO3*', 'RO4*'] },
  { id: 'eu-transylvania', patterns: ['RO1*'] },

  // Nordics (12)
  { id: 'eu-copenhagen', patterns: ['DK*'] },
  { id: 'eu-stockholm', patterns: ['SE1*'] },
  { id: 'eu-gothenburg', patterns: ['SE2*'] },
  { id: 'eu-lapland-se', patterns: ['SE3*'] },
  { id: 'eu-oslo', patterns: ['NO02*', 'NO08*', 'NO09*'] },
  { id: 'eu-bergen', patterns: ['NO0A1', 'NO0A2', 'NO06*'] },
  { id: 'eu-geiranger', patterns: ['NO0A3'] },
  { id: 'eu-tromso', patterns: ['NO074'] },
  { id: 'eu-lofoten', patterns: ['NO071'] },
  { id: 'eu-helsinki', patterns: ['FI1B*', 'FI1C*', 'FI19*', 'FI20*'] },
  { id: 'eu-rovaniemi', patterns: ['FI1D*'] },
  { id: 'eu-reykjavik', patterns: ['IS0*'] },

  // Mediterranean, Baltics & Balkans (14)
  { id: 'eu-athens', patterns: ['EL3*', 'EL62*', 'EL63*', 'EL64*', 'EL65*'] },
  { id: 'eu-meteora', patterns: ['EL5*', 'EL61*'] },
  { id: 'eu-santorini', patterns: ['EL42*', 'EL41*'] },
  { id: 'eu-crete', patterns: ['EL43*'] },
  { id: 'eu-tallinn', patterns: ['EE0*'] },
  { id: 'eu-riga', patterns: ['LV0*', 'LT*'] },
  { id: 'eu-malta', patterns: ['MT0*'] },
  { id: 'eu-kotor', patterns: ['ME0*', 'AL*'] },
  { id: 'eu-sofia', patterns: ['BG*', 'RS*', 'MK*'] },
  { id: 'eu-istanbul', patterns: ['TR10*', 'TR21*', 'TR22*', 'TR4*'] },
  { id: 'eu-aegean-tr', patterns: ['TR3*'] },
  { id: 'eu-antalya', patterns: ['TR6*'] },
  { id: 'eu-cappadocia', patterns: ['TR5*', 'TR7*', 'TR8*', 'TR9*', 'TRA*', 'TRB*', 'TRC*'] },
  { id: 'eu-cyprus', patterns: ['CY0*'] },
];

const EUROPE_NEIGHBOR_COUNTRIES = [
  // Microstates & Balkans & Eastern Europe (6)
  { id: 'eu-monte-carlo', matchId: '492', decimals: 4 },
  { id: 'eu-sarajevo', matchId: '070' },
  { id: 'eu-pristina', matchName: 'Kosovo' },
  { id: 'eu-chisinau', matchId: '498' },
  { id: 'eu-kyiv', matchId: '804' },
  { id: 'eu-minsk', matchId: '112' },
  // Caucasus (3)
  { id: 'eu-tbilisi', matchId: '268' },
  { id: 'eu-yerevan', matchId: '051' },
  { id: 'eu-baku', matchId: '031' },
  // North Africa & Near East (12)
  { id: 'eu-marrakech', matchId: '504' },
  { id: 'eu-algiers', matchId: '012' },
  { id: 'eu-tunis', matchId: '788' },
  { id: 'eu-tripoli', matchId: '434' },
  { id: 'eu-cairo', matchId: '818' },
  { id: 'eu-petra', matchId: '400' },
  { id: 'eu-damascus', matchId: '760' },
  { id: 'eu-beirut', matchId: '422' },
  { id: 'eu-jerusalem', matchId: '376' },
  { id: 'eu-bethlehem', matchId: '275' },
  { id: 'eu-baghdad', matchId: '368' },
  { id: 'eu-isfahan', matchId: '364' },
  // Central Asia (5)
  { id: 'eu-samarkand', matchId: '860' },
  { id: 'eu-almaty', matchId: '398' },
  { id: 'eu-bishkek', matchId: '417' },
  { id: 'eu-ashgabat', matchId: '795' },
  { id: 'eu-dushanbe', matchId: '762' },
];

const OVERSEAS_EXCLUDE_PREFIXES = ['FRY', 'ES70', 'ES63', 'ES64', 'PT20', 'PT30', 'NO0B'];

function matchesPattern(nutsId, pattern) {
  if (pattern.endsWith('*')) {
    return nutsId.startsWith(pattern.slice(0, -1));
  }
  return nutsId === pattern;
}

async function buildEurope() {
  let topo;
  const cachedNutsPath = '/tmp/nuts3.json';
  if (fs.existsSync(cachedNutsPath)) {
    console.log('Reading cached Eurostat NUTS-3 TopoJSON from /tmp/nuts3.json...');
    topo = JSON.parse(fs.readFileSync(cachedNutsPath, 'utf8'));
  } else {
    console.log('Fetching Eurostat NUTS-3 TopoJSON...');
    const url = 'https://gisco-services.ec.europa.eu/distribution/v2/nuts/topojson/NUTS_RG_20M_2021_4326_LEVL_3.json';
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Eurostat fetch failed: ${res.status}`);
    topo = await res.json();
  }
  const objName = Object.keys(topo.objects)[0];
  const geoms = topo.objects[objName].geometries.filter(
    (g) => !OVERSEAS_EXCLUDE_PREFIXES.some((p) => g.properties.NUTS_ID.startsWith(p))
  );

  const seenNuts = new Map();
  const features = [];

  for (const reg of EUROPE_REGIONS) {
    const matched = geoms.filter((g) =>
      reg.patterns.some((p) => matchesPattern(g.properties.NUTS_ID, p))
    );
    if (matched.length === 0) {
      throw new Error(`No NUTS-3 geometries matched for ${reg.id}`);
    }
    for (const g of matched) {
      const nid = g.properties.NUTS_ID;
      if (seenNuts.has(nid)) {
        throw new Error(`Duplicate NUTS-3 match: ${nid} in both ${seenNuts.get(nid)} and ${reg.id}`);
      }
      seenNuts.set(nid, reg.id);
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
      geometry: cleanGeometryRings(merged, 3),
    });
  }

  // Merge non-NUTS Europe-adjacent countries (Balkans, E. Europe, Caucasus, N. Africa, Central Asia)
  const w50Path = path.join(rootDir, 'node_modules', 'world-atlas', 'countries-50m.json');
  const w50Topo = JSON.parse(fs.readFileSync(w50Path, 'utf8'));
  const w50Fc = topojson.feature(w50Topo, w50Topo.objects.countries);

  for (const nc of EUROPE_NEIGHBOR_COUNTRIES) {
    const found = w50Fc.features.find((f) => {
      if (nc.matchId) {
        const fid = f.id != null ? String(f.id).padStart(3, '0') : '';
        return fid === nc.matchId;
      }
      return (f.properties?.name || '') === nc.matchName;
    });
    if (!found) {
      throw new Error(`Neighbor country not found in countries-50m.json for ${nc.id}`);
    }
    const fixedGeom = normalizeGeometryWinding(found.geometry);
    const area = geoArea(fixedGeom);
    if (area > Math.PI) {
      throw new Error(`Neighbor country ${nc.id} has inverted winding area ${area}`);
    }
    features.push({
      type: 'Feature',
      id: nc.id,
      properties: {
        id: nc.id,
        nutsCount: 0,
        centroid: getLargestPolygonCentroid(fixedGeom),
      },
      geometry: cleanGeometryRings(fixedGeom, nc.decimals || 2),
    });
  }

  // Verify no NUTS-3 polygons were accidentally omitted
  const unmatched = geoms
    .filter((g) => !seenNuts.has(g.properties.NUTS_ID))
    .map((g) => g.properties.NUTS_ID);
  if (unmatched.length > 0) {
    console.warn('Warning: unmatched NUTS-3 polygons:', unmatched);
  }

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'europe.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(
    `  -> Wrote ${features.length} Europe & neighbor regions (${(
      fs.statSync(outPath).size / 1024
    ).toFixed(1)} KB)`
  );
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
      geometry: cleanGeometryRings(fixedGeom, 4),
    };
  });

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'london-boroughs.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(
    `  -> Wrote ${features.length} London boroughs (${(
      fs.statSync(outPath).size / 1024
    ).toFixed(1)} KB)`
  );
  console.log('London geoBounds:', geoBounds(out));
}

await buildWorld();
await buildEurope();
await buildLondon();
console.log('All cartographic assets built successfully!');
