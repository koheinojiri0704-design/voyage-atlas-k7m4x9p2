import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as topojson from 'topojson-client';
import * as topojsonServer from 'topojson-server';
import * as topojsonSimplify from 'topojson-simplify';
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

function pruneMicroPolygons(geometry, keepAllPolys = false, minArea = 1.2e-6) {
  if (!geometry || geometry.type !== 'MultiPolygon' || keepAllPolys) return geometry;
  if (geometry.coordinates.length <= 1) return geometry;

  const withArea = geometry.coordinates.map((rings) => ({
    rings,
    area: geoArea({ type: 'Polygon', coordinates: rings }),
  }));
  const maxArea = Math.max(...withArea.map((x) => x.area));
  const kept = withArea
    .filter((x) => x.area >= minArea || x.area === maxArea)
    .map((x) => x.rings);

  if (kept.length === 1) {
    return { type: 'Polygon', coordinates: kept[0] };
  }
  return {
    type: 'MultiPolygon',
    coordinates: kept.length > 0 ? kept : [withArea[0].rings],
  };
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
  '208': [9.5, 56.1],    // Denmark
  '620': [-8.2, 39.6],   // Portugal
  '724': [-3.7, 40.4],   // Spain
  '826': [-2.5, 54.0],   // United Kingdom
  '392': [138.25, 36.2], // Japan (single country on World tab)
};

const SPLIT_WORLD_ISO_IDS = new Set([
  '036', // Australia
  '704', // Vietnam
  '156', // China
  '410', // South Korea
  '158', // Taiwan
  '764', // Thailand
  '360', // Indonesia
  '458', // Malaysia
  '608', // Philippines
  '356', // India
  '554', // New Zealand
  '124', // Canada
  '484', // Mexico
  '076', // Brazil
  '032', // Argentina
  '604', // Peru
  '152', // Chile
  '710', // South Africa
  '818', // Egypt
  '504', // Morocco
  '643', // Russia
]);

const WORLD_COUNTRY_GROUPS = [
  {
    key: 'AUS',
    adm0: ['AUS'],
    simplifyThreshold: 4e-3,
    minArea: 3e-6,
    exclude: (p) => p.iso_3166_2 === 'AU-X03~',
    regions: [
      { id: 'au-nsw', name: 'Australia - New South Wales & Canberra', codes: ['AU-NSW', 'AU-ACT', 'AU-X02~'], centroid: [147.2, -32.8] },
      { id: 'au-vic', name: 'Australia - Victoria', codes: ['AU-VIC'], centroid: [144.5, -37.2] },
      { id: 'au-qld', name: 'Australia - Queensland', codes: ['AU-QLD'], centroid: [145.5, -21.5] },
      { id: 'au-nt', name: 'Australia - Northern Territory', codes: ['AU-NT'], centroid: [133.5, -20.5] },
      { id: 'au-wa', name: 'Australia - Western Australia', codes: ['AU-WA'], centroid: [121.5, -26.0] },
      { id: 'au-sa', name: 'Australia - South Australia', codes: ['AU-SA'], centroid: [135.8, -30.5] },
      { id: 'au-tas', name: 'Australia - Tasmania', codes: ['AU-TAS'], centroid: [146.6, -42.0] },
    ],
  },
  {
    key: 'VNM',
    adm0: ['VNM'],
    simplifyThreshold: 1.2e-3,
    minArea: 1.5e-6,
    regions: [
      {
        id: 'vn-north',
        name: 'Vietnam - North',
        codes: ['VN-HN', 'VN-HP', 'VN-13', 'VN-18', 'VN-02', 'VN-03', 'VN-04', 'VN-01', 'VN-71', 'VN-05', 'VN-14', 'VN-06', 'VN-07', 'VN-09', 'VN-53', 'VN-54', 'VN-56', 'VN-61', 'VN-63', 'VN-66', 'VN-67', 'VN-68', 'VN-69', 'VN-70', 'VN-20', 'VN-21', 'VN-22'],
        centroid: [105.8, 21.1],
        decimals: 3,
      },
      {
        id: 'vn-central',
        name: 'Vietnam - Central',
        codes: ['VN-23', 'VN-24', 'VN-25', 'VN-26', 'VN-DN', 'VN-27', 'VN-28', 'VN-29', 'VN-30', 'VN-31', 'VN-32', 'VN-33', 'VN-34', 'VN-35', 'VN-36', 'VN-72'],
        centroid: [108.1, 15.6],
        decimals: 3,
      },
      {
        id: 'vn-south',
        name: 'Vietnam - South',
        codes: ['VN-SG', 'VN-CT', 'VN-37', 'VN-39', 'VN-40', 'VN-41', 'VN-43', 'VN-44', 'VN-45', 'VN-46', 'VN-47', 'VN-49', 'VN-50', 'VN-51', 'VN-52', 'VN-55', 'VN-57', 'VN-58', 'VN-59', 'VN-73'],
        centroid: [106.4, 10.6],
        decimals: 3,
      },
    ],
  },
  {
    key: 'CHN',
    adm0: ['CHN', 'HKG', 'MAC'],
    simplifyThreshold: 2.5e-3,
    minArea: 3e-6,
    exclude: (p) => p.iso_3166_2 === 'CN-X01~',
    regions: [
      { id: 'cn-beijing', name: 'China - Beijing & North', codes: ['CN-BJ', 'CN-TJ', 'CN-HE', 'CN-SX', 'CN-NM', 'CN-SD'], centroid: [116.4, 40.0] },
      { id: 'cn-shanghai', name: 'China - Shanghai & Jiangnan', codes: ['CN-SH', 'CN-JS', 'CN-ZJ', 'CN-AH', 'CN-JX', 'CN-FJ'], centroid: [119.8, 30.2] },
      { id: 'cn-hk-macau', name: 'Hong Kong & Macau', matchFn: (p) => p.adm0_a3 === 'HKG' || p.adm0_a3 === 'MAC', centroid: [114.17, 22.32], decimals: 3, keepAllPolys: true },
      { id: 'cn-guangdong', name: 'China - Guangdong, Guangxi & Hainan', codes: ['CN-GD', 'CN-GX', 'CN-HI'], centroid: [111.5, 23.6] },
      { id: 'cn-sichuan', name: 'China - Sichuan, Chongqing & Zhangjiajie', codes: ['CN-SC', 'CN-CQ', 'CN-GZ', 'CN-HN', 'CN-HB', 'CN-HA'], centroid: [106.5, 30.2] },
      { id: 'cn-yunnan', name: 'China - Yunnan', codes: ['CN-YN'], centroid: [101.5, 25.0] },
      { id: 'cn-xian', name: "China - Xi'an & Silk Road", codes: ['CN-SN', 'CN-GS', 'CN-NX', 'CN-QH'], centroid: [103.8, 36.2] },
      { id: 'cn-tibet', name: 'China - Tibet', codes: ['CN-XZ'], centroid: [88.8, 31.5] },
      { id: 'cn-xinjiang', name: 'China - Xinjiang', codes: ['CN-XJ'], centroid: [85.2, 41.2] },
      { id: 'cn-northeast', name: 'China - Northeast', codes: ['CN-LN', 'CN-JL', 'CN-HL'], centroid: [126.5, 45.5] },
    ],
  },
  {
    key: 'KOR',
    adm0: ['KOR'],
    simplifyThreshold: 8e-4,
    minArea: 1.5e-6,
    regions: [
      { id: 'kr-seoul', name: 'South Korea - Seoul & Central', codes: ['KR-11', 'KR-28', 'KR-41', 'KR-42', 'KR-43', 'KR-44', 'KR-30', 'KR-50'], centroid: [127.3, 37.4], decimals: 3 },
      { id: 'kr-busan', name: 'South Korea - Busan & South', codes: ['KR-26', 'KR-27', 'KR-29', 'KR-31', 'KR-45', 'KR-46', 'KR-47', 'KR-48'], centroid: [128.4, 35.5], decimals: 3 },
      { id: 'kr-jeju', name: 'South Korea - Jeju Island', codes: ['KR-49'], centroid: [126.5, 33.4], decimals: 3, keepAllPolys: true },
    ],
  },
  {
    key: 'TWN',
    adm0: ['TWN'],
    simplifyThreshold: 6e-4,
    minArea: 1.5e-6,
    regions: [
      { id: 'tw-north', name: 'Taiwan - Taipei & North', codes: ['TW-TPE', 'TW-TPQ', 'TW-KEE', 'TW-TAO', 'TW-HSQ', 'TW-HSZ', 'TW-ILA', 'TW-MIA', 'TW-HUA'], centroid: [121.5, 24.8], decimals: 3 },
      { id: 'tw-south', name: 'Taiwan - Taichung, Tainan & Kaohsiung', codes: ['TW-TXG', 'TW-CHA', 'TW-NAN', 'TW-YUN', 'TW-CYQ', 'TW-CYI', 'TW-TNN', 'TW-KHH', 'TW-PIF', 'TW-TTT', 'TW-PEN', 'TW-KIN'], centroid: [120.5, 23.2], decimals: 3 },
    ],
  },
  {
    key: 'THA',
    adm0: ['THA'],
    simplifyThreshold: 2.5e-3,
    minArea: 2e-6,
    regions: [
      { id: 'th-north', name: 'Thailand - Chiang Mai & North', regions: ['Northern'], centroid: [99.2, 18.8] },
      { id: 'th-bangkok', name: 'Thailand - Bangkok & Central', regions: ['Central', 'Eastern', 'Western', 'Northeastern'], centroid: [101.2, 14.5] },
      { id: 'th-south', name: 'Thailand - Phuket, Krabi & South', regions: ['Southern'], centroid: [99.1, 8.2] },
    ],
  },
  {
    key: 'IDN',
    adm0: ['IDN'],
    simplifyThreshold: 5e-3,
    minArea: 5e-6,
    regions: [
      { id: 'id-bali', name: 'Indonesia - Bali & Nusa Tenggara', codes: ['ID-BA', 'ID-NB', 'ID-NT'], centroid: [115.2, -8.4], decimals: 3, keepAllPolys: true },
      { id: 'id-java', name: 'Indonesia - Jakarta & Java', codes: ['ID-JK', 'ID-BT', 'ID-JB', 'ID-JT', 'ID-YO', 'ID-JI'], centroid: [110.3, -7.4] },
      { id: 'id-sumatra', name: 'Indonesia - Sumatra', codes: ['ID-AC', 'ID-SU', 'ID-SB', 'ID-RI', 'ID-KR', 'ID-JA', 'ID-SS', 'ID-BE', 'ID-LA', 'ID-BB'], centroid: [101.5, -0.8] },
      { id: 'id-eastern', name: 'Indonesia - Kalimantan, Sulawesi & Papua', codes: ['ID-KB', 'ID-KT', 'ID-KS', 'ID-KI', 'ID-SA', 'ID-GO', 'ID-ST', 'ID-SR', 'ID-SN', 'ID-SG', 'ID-MA', 'ID-MU', 'ID-PB', 'ID-PA'], centroid: [116.5, -1.0] },
    ],
  },
  {
    key: 'MYS',
    adm0: ['MYS'],
    simplifyThreshold: 2e-3,
    minArea: 2e-6,
    regions: [
      { id: 'my-kl', name: 'Malaysia - Kuala Lumpur & Malacca', codes: ['MY-14', 'MY-16', 'MY-10', 'MY-05', 'MY-04', 'MY-01', 'MY-06', 'MY-11', 'MY-03'], centroid: [102.2, 3.3] },
      { id: 'my-penang', name: 'Malaysia - Penang & Langkawi', codes: ['MY-07', 'MY-02', 'MY-09', 'MY-08'], centroid: [100.6, 5.2], decimals: 3 },
      { id: 'my-borneo', name: 'Malaysia - Sabah & Sarawak (Borneo)', codes: ['MY-12', 'MY-13', 'MY-15'], centroid: [115.5, 3.8] },
    ],
  },
  {
    key: 'PHL',
    adm0: ['PHL'],
    simplifyThreshold: 2.5e-3,
    minArea: 3e-6,
    regions: [
      {
        id: 'ph-luzon',
        name: 'Philippines - Manila & Luzon',
        matchFn: (p) =>
          p.iso_3166_2 !== 'PH-PLW' &&
          [
            'National Capital Region',
            'Ilocos (Region I)',
            'Cagayan Valley (Region II)',
            'Central Luzon (Region III)',
            'CALABARZON (Region IV-A)',
            'Bicol (Region V)',
            'Cordillera Administrative Region (CAR)',
            'MIMAROPA (Region IV-B)',
          ].includes(p.region),
        centroid: [121.1, 15.2],
      },
      {
        id: 'ph-cebu',
        name: 'Philippines - Cebu & Visayas',
        regions: ['Western Visayas (Region VI)', 'Central Visayas (Region VII)', 'Eastern Visayas (Region VIII)'],
        centroid: [123.9, 10.4],
        decimals: 3,
      },
      {
        id: 'ph-palawan',
        name: 'Philippines - Palawan & Mindanao',
        matchFn: (p) =>
          p.iso_3166_2 === 'PH-PLW' ||
          [
            'Zamboanga Peninsula (Region IX)',
            'Northern Mindanao (Region X)',
            'Davao (Region XI)',
            'SOCCSKSARGEN (Region XII)',
            'Dinagat Islands (Region XIII)',
            'Autonomous Region in Muslim Mindanao (ARMM)',
          ].includes(p.region),
        centroid: [119.4, 9.8],
      },
    ],
  },
  {
    key: 'IND',
    adm0: ['IND'],
    simplifyThreshold: 4e-3,
    minArea: 3e-6,
    regions: [
      { id: 'in-delhi', name: 'India - Delhi, Agra & Varanasi', codes: ['IN-DL', 'IN-UP', 'IN-HR', 'IN-UT', 'IN-MP', 'IN-CT', 'IN-BR', 'IN-JH'], centroid: [79.5, 26.5] },
      { id: 'in-rajasthan', name: 'India - Rajasthan & Gujarat', codes: ['IN-RJ', 'IN-GJ'], centroid: [73.6, 26.2] },
      { id: 'in-himalaya', name: 'India - Ladakh & Himalaya', codes: ['IN-LA', 'IN-JK', 'IN-HP', 'IN-PB', 'IN-CH'], centroid: [76.8, 33.0] },
      { id: 'in-west', name: 'India - Mumbai & Goa', codes: ['IN-MH', 'IN-GA', 'IN-DH'], centroid: [75.5, 18.8] },
      { id: 'in-south', name: 'India - Kerala, Tamil Nadu & South', codes: ['IN-KL', 'IN-TN', 'IN-KA', 'IN-AP', 'IN-TG', 'IN-PY', 'IN-LD', 'IN-AN'], centroid: [77.8, 12.8] },
      { id: 'in-east', name: 'India - Kolkata, Darjeeling & Northeast', codes: ['IN-WB', 'IN-OR', 'IN-SK', 'IN-AS', 'IN-AR', 'IN-ML', 'IN-MN', 'IN-MZ', 'IN-NL', 'IN-TR'], centroid: [88.4, 24.5] },
    ],
  },
  {
    key: 'NZL',
    adm0: ['NZL'],
    simplifyThreshold: 1.5e-3,
    minArea: 2e-6,
    exclude: (p) => p.region !== 'North Island' && p.region !== 'South Island',
    regions: [
      { id: 'nz-north', name: 'New Zealand - North Island', regions: ['North Island'], centroid: [175.6, -38.4], decimals: 3 },
      { id: 'nz-south', name: 'New Zealand - South Island', regions: ['South Island'], centroid: [170.5, -43.8], decimals: 3 },
    ],
  },
  {
    key: 'CAN',
    adm0: ['CAN'],
    simplifyThreshold: 1.5e-2,
    minArea: 1e-5,
    regions: [
      { id: 'ca-bc', name: 'Canada - Vancouver & BC', codes: ['CA-BC'], centroid: [-124.5, 53.5] },
      { id: 'ca-rockies', name: 'Canada - Canadian Rockies & Prairies', codes: ['CA-AB', 'CA-SK', 'CA-MB'], centroid: [-113.5, 53.5] },
      { id: 'ca-ontario', name: 'Canada - Toronto & Ontario', codes: ['CA-ON'], centroid: [-84.5, 49.0] },
      { id: 'ca-quebec', name: 'Canada - Quebec & Atlantic', codes: ['CA-QC', 'CA-NB', 'CA-NS', 'CA-PE', 'CA-NL'], centroid: [-71.5, 51.0] },
      { id: 'ca-north', name: 'Canada - Yukon & Yellowknife', codes: ['CA-YT', 'CA-NT', 'CA-NU'], centroid: [-114.4, 64.5] },
    ],
  },
  {
    key: 'MEX',
    adm0: ['MEX'],
    simplifyThreshold: 4e-3,
    minArea: 3e-6,
    regions: [
      { id: 'mx-cdmx', name: 'Mexico - Mexico City, Guanajuato & Guadalajara', codes: ['MX-DIF', 'MX-MEX', 'MX-MOR', 'MX-PUE', 'MX-TLA', 'MX-HID', 'MX-QUE', 'MX-GUA', 'MX-MIC', 'MX-JAL', 'MX-COL', 'MX-NAY', 'MX-AGU', 'MX-ZAC', 'MX-SLP', 'MX-VER'], centroid: [-100.5, 20.5] },
      { id: 'mx-cancun', name: 'Mexico - Cancun & Yucatan', codes: ['MX-ROO', 'MX-YUC', 'MX-CAM', 'MX-TAB'], centroid: [-89.0, 20.2] },
      { id: 'mx-oaxaca', name: 'Mexico - Oaxaca & Chiapas', codes: ['MX-OAX', 'MX-CHP', 'MX-GRO'], centroid: [-96.5, 17.0] },
      { id: 'mx-north', name: 'Mexico - Baja California & North', codes: ['MX-BCS', 'MX-BCN', 'MX-SON', 'MX-CHH', 'MX-COA', 'MX-NLE', 'MX-TAM', 'MX-DUR', 'MX-SIN', 'MX-X01~'], centroid: [-107.0, 26.8] },
    ],
  },
  {
    key: 'BRA',
    adm0: ['BRA'],
    simplifyThreshold: 5e-3,
    minArea: 4e-6,
    regions: [
      { id: 'br-rio', name: 'Brazil - Rio de Janeiro & Sao Paulo', codes: ['BR-RJ', 'BR-SP', 'BR-MG', 'BR-ES', 'BR-DF', 'BR-GO', 'BR-MS', 'BR-MT'], centroid: [-46.5, -20.5] },
      { id: 'br-iguazu', name: 'Brazil - Iguazu & South', codes: ['BR-PR', 'BR-SC', 'BR-RS'], centroid: [-52.0, -27.2] },
      { id: 'br-northeast', name: 'Brazil - Salvador & Northeast', codes: ['BR-MA', 'BR-PI', 'BR-CE', 'BR-RN', 'BR-PB', 'BR-PE', 'BR-AL', 'BR-SE', 'BR-BA'], centroid: [-41.5, -9.5] },
      { id: 'br-amazon', name: 'Brazil - Amazon & Manaus', codes: ['BR-AM', 'BR-PA', 'BR-AC', 'BR-RO', 'BR-RR', 'BR-AP', 'BR-TO'], centroid: [-60.5, -4.0] },
    ],
  },
  {
    key: 'ARG',
    adm0: ['ARG'],
    simplifyThreshold: 5e-3,
    minArea: 4e-6,
    regions: [
      { id: 'ar-buenosaires', name: 'Argentina - Buenos Aires & Pampas', codes: ['AR-C', 'AR-B', 'AR-E', 'AR-N', 'AR-W', 'AR-S', 'AR-X', 'AR-L', 'AR-H', 'AR-P', 'AR-G'], centroid: [-60.5, -34.5] },
      { id: 'ar-andes', name: 'Argentina - Mendoza, Salta & Andes', codes: ['AR-M', 'AR-A', 'AR-Y', 'AR-T', 'AR-K', 'AR-F', 'AR-J', 'AR-D'], centroid: [-67.5, -29.5] },
      { id: 'ar-patagonia', name: 'Argentina - Patagonia & Ushuaia', codes: ['AR-Q', 'AR-R', 'AR-U', 'AR-Z', 'AR-V'], centroid: [-69.5, -45.5] },
    ],
  },
  {
    key: 'PER',
    adm0: ['PER'],
    simplifyThreshold: 4e-3,
    minArea: 3e-6,
    regions: [
      { id: 'pe-lima', name: 'Peru - Lima, Nazca & Coast', codes: ['PE-LIM', 'PE-CAL', 'PE-ICA', 'PE-ANC', 'PE-LAL', 'PE-LAM', 'PE-PIU', 'PE-TUM', 'PE-CAJ', 'PE-JUN', 'PE-PAS', 'PE-HUC', 'PE-HUV', 'PE-AYA'], centroid: [-76.5, -11.8] },
      { id: 'pe-cusco', name: 'Peru - Cusco, Machu Picchu & Titicaca', codes: ['PE-CUS', 'PE-PUN', 'PE-ARE', 'PE-MOQ', 'PE-TAC', 'PE-APU'], centroid: [-71.8, -14.8] },
      { id: 'pe-amazon', name: 'Peru - Amazon (Iquitos)', codes: ['PE-LOR', 'PE-AMA', 'PE-SAM', 'PE-UCA', 'PE-MDD'], centroid: [-74.2, -5.5] },
    ],
  },
  {
    key: 'CHL',
    adm0: ['CHL'],
    simplifyThreshold: 8e-3,
    minArea: 8e-6,
    regions: [
      { id: 'cl-atacama', name: 'Chile - Atacama Desert & North', codes: ['CL-AP', 'CL-TA', 'CL-AN', 'CL-AT', 'CL-CO'], centroid: [-69.5, -24.0] },
      { id: 'cl-santiago', name: 'Chile - Santiago & Valparaiso', codes: ['CL-RM', 'CL-VS', 'CL-LI', 'CL-ML', 'CL-NB', 'CL-BI', 'CL-AR', 'CL-LR', 'CL-LL'], centroid: [-71.8, -36.5] },
      { id: 'cl-patagonia', name: 'Chile - Torres del Paine & Patagonia', codes: ['CL-AI', 'CL-MA'], centroid: [-72.8, -49.0] },
    ],
  },
  {
    key: 'ZAF',
    adm0: ['ZAF'],
    simplifyThreshold: 4e-3,
    minArea: 3e-6,
    regions: [
      { id: 'za-capetown', name: 'South Africa - Cape Town & Garden Route', codes: ['ZA-WC', 'ZA-EC', 'ZA-NC'], centroid: [21.0, -32.2] },
      { id: 'za-kruger', name: 'South Africa - Johannesburg & Kruger', codes: ['ZA-GT', 'ZA-LP', 'ZA-MP', 'ZA-NW', 'ZA-FS'], centroid: [28.5, -25.8] },
      { id: 'za-durban', name: 'South Africa - Durban & Drakensberg', codes: ['ZA-NL'], centroid: [30.6, -28.8] },
    ],
  },
  {
    key: 'EGY',
    adm0: ['EGY'],
    simplifyThreshold: 3e-3,
    minArea: 3e-6,
    regions: [
      { id: 'eg-cairo', name: 'Egypt - Cairo, Giza & Alexandria', codes: ['EG-C', 'EG-GZ', 'EG-ALX', 'EG-MT', 'EG-BH', 'EG-KFS', 'EG-DT', 'EG-DK', 'EG-GH', 'EG-MNF', 'EG-KB', 'EG-SHR', 'EG-IS', 'EG-PTS', 'EG-SUZ', 'EG-FYM', 'EG-BNS', 'EG-MN', 'EG-WAD'], centroid: [30.5, 29.5] },
      { id: 'eg-luxor', name: 'Egypt - Luxor, Aswan & Abu Simbel', codes: ['EG-LX', 'EG-ASN', 'EG-KN', 'EG-SHG', 'EG-AST'], centroid: [32.6, 25.4] },
      { id: 'eg-redsea', name: 'Egypt - Red Sea & Sinai', codes: ['EG-JS', 'EG-SIN', 'EG-BA'], centroid: [34.1, 27.6] },
    ],
  },
  {
    key: 'MAR',
    adm0: ['MAR'],
    simplifyThreshold: 3e-3,
    minArea: 3e-6,
    exclude: (p) => p.iso_3166_2 === 'MA-15' || p.iso_3166_2 === 'MA-16',
    regions: [
      { id: 'ma-north', name: 'Morocco - Fes, Chefchaouen & Casablanca', codes: ['MA-01', 'MA-02', 'MA-03', 'MA-04', 'MA-05', 'MA-06', 'MA-07', 'MA-08', 'MA-09'], centroid: [-5.2, 34.0] },
      { id: 'ma-south', name: 'Morocco - Marrakech & Sahara', codes: ['MA-10', 'MA-11', 'MA-12', 'MA-13', 'MA-14'], centroid: [-7.5, 31.0] },
    ],
  },
  {
    key: 'RUS',
    adm0: ['RUS'],
    simplifyThreshold: 1.4e-2,
    minArea: 8e-6,
    exclude: (p) => String(p.iso_3166_2 || '').startsWith('UA-'),
    regions: [
      { id: 'ru-west', name: 'Russia - Moscow & St. Petersburg', regions: ['Central', 'Northwestern', 'Volga'], centroid: [39.0, 57.5] },
      { id: 'ru-siberia', name: 'Russia - Siberia & Lake Baikal', regions: ['Urals', 'Siberian'], centroid: [96.0, 61.5] },
      { id: 'ru-fareast', name: 'Russia - Vladivostok & Far East', regions: ['Far Eastern'], centroid: [136.0, 62.5] },
    ],
  },
];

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

async function loadNaturalEarthAdmin1() {
  const cachedPath = '/tmp/ne_10m_admin1.geojson';
  if (fs.existsSync(cachedPath)) {
    console.log('Reading cached Natural Earth Admin-1 GeoJSON from /tmp/ne_10m_admin1.geojson...');
    return JSON.parse(fs.readFileSync(cachedPath, 'utf8'));
  }
  console.log('Fetching Natural Earth Admin-1 GeoJSON (~40 MB)...');
  const url = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson';
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Natural Earth Admin-1 fetch failed: ${res.status}`);
  const text = await res.text();
  fs.writeFileSync(cachedPath, text);
  return JSON.parse(text);
}

function matchesWorldRegion(props, spec) {
  if (spec.matchFn) return spec.matchFn(props);
  if (spec.codes) return spec.codes.includes(props.iso_3166_2);
  if (spec.regions) return spec.regions.includes(props.region);
  return false;
}

async function buildWorld() {
  console.log('Building world.geo.json (150 Countries + 51 US States + 87 Major Country Regions)...');
  const worldTopoPath = path.join(rootDir, 'node_modules', 'world-atlas', 'countries-110m.json');
  const worldTopo = JSON.parse(fs.readFileSync(worldTopoPath, 'utf8'));
  const fc = topojson.feature(worldTopo, worldTopo.objects.countries);

  const features = [];
  for (const f of fc.features) {
    const rawId = f.id ?? f.properties?.iso_n3 ?? '';
    const strId = String(rawId).trim();
    const id = /^\d+$/.test(strId) ? strId.padStart(3, '0') : strId;
    if (!id || id === '010' || id === '840' || SPLIT_WORLD_ISO_IDS.has(id)) continue;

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

  // Build dissolved tourist sub-regions for 22 major non-European countries from Natural Earth Admin-1
  const admin1 = await loadNaturalEarthAdmin1();
  let subRegionCount = 0;

  for (const group of WORLD_COUNTRY_GROUPS) {
    const adm0Set = new Set(group.adm0);
    const groupFeatures = admin1.features.filter((f) => {
      const p = f.properties || {};
      if (!adm0Set.has(p.adm0_a3)) return false;
      if (group.exclude && group.exclude(p)) return false;
      return true;
    });

    if (groupFeatures.length === 0) {
      throw new Error(`No Natural Earth Admin-1 features found for group ${group.key}`);
    }

    const rawTopo = topojsonServer.topology(
      { admin1: { type: 'FeatureCollection', features: groupFeatures } },
      1e5
    );
    const simpTopo = topojsonSimplify.simplify(
      topojsonSimplify.presimplify(rawTopo),
      group.simplifyThreshold
    );
    const geoms = simpTopo.objects.admin1.geometries;
    const seenIndices = new Map();

    for (const reg of group.regions) {
      const matched = [];
      geoms.forEach((g, idx) => {
        if (matchesWorldRegion(g.properties, reg)) {
          if (seenIndices.has(idx)) {
            throw new Error(
              `Duplicate Admin-1 match in ${group.key}: ${g.properties.iso_3166_2} (${g.properties.name}) matched by both ${seenIndices.get(idx)} and ${reg.id}`
            );
          }
          seenIndices.set(idx, reg.id);
          matched.push(g);
        }
      });

      if (matched.length === 0) {
        throw new Error(`No Admin-1 geometries matched for ${reg.id} in group ${group.key}`);
      }

      const merged = topojson.merge(simpTopo, matched);
      if (!merged || !merged.coordinates || merged.coordinates.length === 0) {
        throw new Error(`Empty merged geometry for ${reg.id}`);
      }

      const pruned = pruneMicroPolygons(merged, Boolean(reg.keepAllPolys), group.minArea || 1.2e-6);
      const fixedGeom = normalizeGeometryWinding(pruned);
      const area = geoArea(fixedGeom);
      if (area > Math.PI) {
        throw new Error(`Subregion ${reg.id} has inverted winding area ${area}`);
      }

      features.push({
        type: 'Feature',
        id: reg.id,
        properties: {
          id: reg.id,
          name: reg.name,
          centroid: reg.centroid || getLargestPolygonCentroid(fixedGeom),
        },
        geometry: cleanGeometryRings(fixedGeom, reg.decimals || 2),
      });
      subRegionCount++;
    }

    // Verify 0 unmatched provinces in this country group
    const unmatched = geoms
      .filter((_, idx) => !seenIndices.has(idx))
      .map((g) => `${g.properties.iso_3166_2}:${g.properties.name}[${g.properties.region}]`);
    if (unmatched.length > 0) {
      throw new Error(`Unmatched Admin-1 provinces in ${group.key}: ${unmatched.join(', ')}`);
    }
  }

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'world.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(
    `  -> Wrote ${features.length} world features (${usCount} US states, ${subRegionCount} country sub-regions) (${(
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

function clipHalfPlane(poly, ax, ay, bx, by) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const nx = ax - bx;
  const ny = ay - by;
  const side = (p) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const nxt = poly[(i + 1) % poly.length];
    const sc = side(cur);
    const sn = side(nxt);
    if (sc >= 0) out.push(cur);
    if ((sc >= 0) !== (sn >= 0)) {
      const t = sc / (sc - sn);
      out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
    }
  }
  return out;
}

function buildLondonZones() {
  console.log('Building london-zones.geo.json (46 bounded Voronoi landmark zones)...');
  const ldnPath = path.join(rootDir, 'src', 'data', 'londonLandmarks.ts');
  const txt = fs.readFileSync(ldnPath, 'utf8');
  const ids = [...txt.matchAll(/id:\s*'(ldn-[^']+)'/g)].map((m) => m[1]);
  const names = [...txt.matchAll(/nameJa:\s*'([^']+)'/g)].map((m) => m[1]);
  const coords = [...txt.matchAll(/coords:\s*\[([^\]]+)\]/g)].map((m) =>
    m[1].split(',').map((v) => Number(v.trim()))
  );

  if (ids.length !== coords.length || ids.length !== names.length || ids.length === 0) {
    throw new Error(`Parsed London landmark mismatch: ids=${ids.length}, names=${names.length}, coords=${coords.length}`);
  }

  const originLng = -0.12;
  const originLat = 51.5;
  const cosLat = Math.cos((originLat * Math.PI) / 180);
  const kmPerDegLat = 111.32;
  const kmPerDegLng = kmPerDegLat * cosLat;
  const toKm = ([lng, lat]) => [(lng - originLng) * kmPerDegLng, (lat - originLat) * kmPerDegLat];
  const fromKm = ([x, y]) => [originLng + x / kmPerDegLng, originLat + y / kmPerDegLat];

  const pts = coords.map(toKm);
  const RADIUS_KM = 1.75;
  const SIDES = 32;

  const features = ids.map((id, i) => {
    const p = pts[i];
    let poly = [];
    for (let k = 0; k < SIDES; k++) {
      const ang = (k / SIDES) * Math.PI * 2;
      poly.push([p[0] + RADIUS_KM * Math.cos(ang), p[1] + RADIUS_KM * Math.sin(ang)]);
    }
    for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      poly = clipHalfPlane(poly, p[0], p[1], pts[j][0], pts[j][1]);
      if (poly.length < 3) {
        throw new Error(`Empty London Voronoi zone for ${id}`);
      }
    }
    const ring = poly.map(fromKm);
    ring.push([ring[0][0], ring[0][1]]);
    const fixedGeom = normalizeGeometryWinding({ type: 'Polygon', coordinates: [ring] });
    const area = geoArea(fixedGeom);
    if (!Number.isFinite(area) || area <= 0 || area > Math.PI) {
      throw new Error(`Invalid London zone geometry area for ${id}: ${area}`);
    }
    return {
      type: 'Feature',
      id,
      properties: {
        id,
        name: names[i],
        centroid: coords[i],
      },
      geometry: cleanGeometryRings(fixedGeom, 5),
    };
  });

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'london-zones.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(
    `  -> Wrote ${features.length} London landmark zones (${(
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

  buildLondonZones();
}

const JAPAN_PREFECTURES_SPEC = [
  { id: 'jp-hokkaido', name: 'Hokkaido', code: 'JP-01', centroid: [142.57, 43.38] },
  { id: 'jp-aomori', name: 'Aomori', code: 'JP-02', centroid: [140.83, 40.78] },
  { id: 'jp-iwate', name: 'Iwate', code: 'JP-03', centroid: [141.36, 39.59] },
  { id: 'jp-miyagi', name: 'Miyagi', code: 'JP-04', centroid: [140.92, 38.44] },
  { id: 'jp-akita', name: 'Akita', code: 'JP-05', centroid: [140.40, 39.74] },
  { id: 'jp-yamagata', name: 'Yamagata', code: 'JP-06', centroid: [140.09, 38.44] },
  { id: 'jp-fukushima', name: 'Fukushima', code: 'JP-07', centroid: [140.21, 37.37] },
  { id: 'jp-ibaraki', name: 'Ibaraki', code: 'JP-08', centroid: [140.31, 36.29] },
  { id: 'jp-tochigi', name: 'Tochigi', code: 'JP-09', centroid: [139.80, 36.68] },
  { id: 'jp-gunma', name: 'Gunma', code: 'JP-10', centroid: [138.96, 36.50] },
  { id: 'jp-saitama', name: 'Saitama', code: 'JP-11', centroid: [139.32, 35.99] },
  { id: 'jp-chiba', name: 'Chiba', code: 'JP-12', centroid: [140.19, 35.51] },
  { id: 'jp-tokyo', name: 'Tokyo', code: 'JP-13', centroid: [139.43, 35.70] },
  { id: 'jp-kanagawa', name: 'Kanagawa', code: 'JP-14', centroid: [139.33, 35.40] },
  { id: 'jp-niigata', name: 'Niigata', code: 'JP-15', centroid: [138.93, 37.47] },
  { id: 'jp-toyama', name: 'Toyama', code: 'JP-16', centroid: [137.24, 36.63] },
  { id: 'jp-ishikawa', name: 'Ishikawa', code: 'JP-17', centroid: [136.76, 36.77] },
  { id: 'jp-fukui', name: 'Fukui', code: 'JP-18', centroid: [136.19, 35.83] },
  { id: 'jp-yamanashi', name: 'Yamanashi', code: 'JP-19', centroid: [138.59, 35.60] },
  { id: 'jp-nagano', name: 'Nagano', code: 'JP-20', centroid: [138.02, 36.12] },
  { id: 'jp-gifu', name: 'Gifu', code: 'JP-21', centroid: [137.03, 35.77] },
  { id: 'jp-shizuoka', name: 'Shizuoka', code: 'JP-22', centroid: [138.32, 35.01] },
  { id: 'jp-aichi', name: 'Aichi', code: 'JP-23', centroid: [137.20, 35.03] },
  { id: 'jp-mie', name: 'Mie', code: 'JP-24', centroid: [136.37, 34.50] },
  { id: 'jp-shiga', name: 'Shiga', code: 'JP-25', centroid: [136.12, 35.20] },
  { id: 'jp-kyoto', name: 'Kyoto', code: 'JP-26', centroid: [135.43, 35.25] },
  { id: 'jp-osaka', name: 'Osaka', code: 'JP-27', centroid: [135.49, 34.60] },
  { id: 'jp-hyogo', name: 'Hyogo', code: 'JP-28', centroid: [134.82, 35.09] },
  { id: 'jp-nara', name: 'Nara', code: 'JP-29', centroid: [135.86, 34.29] },
  { id: 'jp-wakayama', name: 'Wakayama', code: 'JP-30', centroid: [135.50, 33.90] },
  { id: 'jp-tottori', name: 'Tottori', code: 'JP-31', centroid: [133.85, 35.36] },
  { id: 'jp-shimane', name: 'Shimane', code: 'JP-32', centroid: [132.52, 35.01] },
  { id: 'jp-okayama', name: 'Okayama', code: 'JP-33', centroid: [133.81, 34.90] },
  { id: 'jp-hiroshima', name: 'Hiroshima', code: 'JP-34', centroid: [132.79, 34.61] },
  { id: 'jp-yamaguchi', name: 'Yamaguchi', code: 'JP-35', centroid: [131.54, 34.20] },
  { id: 'jp-tokushima', name: 'Tokushima', code: 'JP-36', centroid: [134.23, 33.91] },
  { id: 'jp-kagawa', name: 'Kagawa', code: 'JP-37', centroid: [133.98, 34.21] },
  { id: 'jp-ehime', name: 'Ehime', code: 'JP-38', centroid: [132.85, 33.60] },
  { id: 'jp-kochi', name: 'Kochi', code: 'JP-39', centroid: [133.35, 33.41] },
  { id: 'jp-fukuoka', name: 'Fukuoka', code: 'JP-40', centroid: [130.66, 33.52] },
  { id: 'jp-saga', name: 'Saga', code: 'JP-41', centroid: [130.11, 33.27] },
  { id: 'jp-nagasaki', name: 'Nagasaki', code: 'JP-42', centroid: [129.92, 32.94] },
  { id: 'jp-kumamoto', name: 'Kumamoto', code: 'JP-43', centroid: [130.83, 32.64] },
  { id: 'jp-oita', name: 'Oita', code: 'JP-44', centroid: [131.43, 33.19] },
  { id: 'jp-miyazaki', name: 'Miyazaki', code: 'JP-45', centroid: [131.29, 32.18] },
  { id: 'jp-kagoshima', name: 'Kagoshima', code: 'JP-46', centroid: [130.63, 31.63] },
  { id: 'jp-okinawa', name: 'Okinawa', code: 'JP-47', centroid: [127.80, 26.30], isOkinawa: true },
];

function translateGeometry(geom, dLon, dLat) {
  const shiftRing = (ring) => ring.map(([lon, lat]) => [lon + dLon, lat + dLat]);
  if (geom.type === 'Polygon') {
    return { type: 'Polygon', coordinates: geom.coordinates.map(shiftRing) };
  }
  return {
    type: 'MultiPolygon',
    coordinates: geom.coordinates.map((poly) => poly.map(shiftRing)),
  };
}

function filterPolygons(geom, predicate) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const kept = polys.filter((poly) => {
    const outer = poly[0];
    if (!outer || outer.length === 0) return false;
    let sumLon = 0;
    let sumLat = 0;
    for (const [lon, lat] of outer) {
      sumLon += lon;
      sumLat += lat;
    }
    return predicate(sumLon / outer.length, sumLat / outer.length, outer);
  });
  if (kept.length === 1) return { type: 'Polygon', coordinates: kept[0] };
  return { type: 'MultiPolygon', coordinates: kept };
}

async function buildJapan() {
  console.log('Building japan.geo.json (47 prefectures + Okinawa inset)...');
  const neAdmin1 = await loadNaturalEarthAdmin1();
  const jpnFeatures = neAdmin1.features.filter((f) => f.properties.adm0_a3 === 'JPN');
  const topo = topojsonServer.topology({ provs: { type: 'FeatureCollection', features: jpnFeatures } });
  const preSimp = topojsonSimplify.presimplify(topo);
  const simpTopo = topojsonSimplify.simplify(preSimp, 1.5e-4);
  const geoms = simpTopo.objects.provs.geometries;

  const features = [];
  for (const spec of JAPAN_PREFECTURES_SPEC) {
    const matched = geoms.filter((g) => g.properties.iso_3166_2 === spec.code);
    if (matched.length === 0) {
      throw new Error(`No JPN Admin-1 geometry matched for ${spec.id} (${spec.code})`);
    }
    let geom = topojson.merge(simpTopo, matched);

    if (spec.id === 'jp-tokyo') {
      geom = filterPolygons(geom, (avgLon, avgLat) => avgLat >= 34.5 && avgLon <= 140.5);
    } else if (spec.id === 'jp-okinawa') {
      geom = filterPolygons(
        geom,
        (avgLon, avgLat) => avgLon >= 123.5 && avgLon <= 129.0 && avgLat >= 24.2 && avgLat <= 27.2
      );
      geom = translateGeometry(geom, 5.2, 13.4);
    } else {
      geom = pruneMicroPolygons(geom, false, 4e-7);
    }

    const fixedGeom = normalizeGeometryWinding(geom);
    const area = geoArea(fixedGeom);
    if (!(area > 0 && area <= Math.PI)) {
      throw new Error(`Japan prefecture ${spec.id} has invalid winding area ${area}`);
    }

    const centroid = spec.isOkinawa
      ? [spec.centroid[0] + 5.2, spec.centroid[1] + 13.4]
      : spec.centroid;

    features.push({
      type: 'Feature',
      id: spec.id,
      properties: {
        id: spec.id,
        name: spec.name,
        centroid,
      },
      geometry: cleanGeometryRings(fixedGeom, 4),
    });
  }

  const out = { type: 'FeatureCollection', features };
  const outPath = path.join(geoOutDir, 'japan.geo.json');
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log(
    `  -> Wrote ${features.length} Japan prefectures (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`
  );
}

await buildWorld();
await buildJapan();
await buildEurope();
await buildLondon();
console.log('All cartographic assets built successfully!');
