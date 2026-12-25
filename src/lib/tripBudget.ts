import { AnyDestination } from '../data/types';
import worldGeoRaw from '../data/geo/world.geo.json';
import { CURRENCY_MAP, getDailyJpyRange } from './currency';

export type DepartureHub = 'london' | 'tokyo';

export interface BudgetLineItem {
  key: 'stay' | 'transport' | 'local' | 'admission';
  icon: 'hotel' | 'plane' | 'train' | 'utensils' | 'ticket';
  label: string;
  amountText: string;
  subNote?: string;
}

export interface TripBudgetPlan {
  hub: DepartureHub;
  hubBadge: string;
  recommendedStay: string;
  transportSummary: string;
  items: BudgetLineItem[];
  totalTripEstimate?: { label: string; amountText: string };
  tipNote: string | null;
}

const LONDON: [number, number] = [-0.1276, 51.5072];
const TOKYO: [number, number] = [139.6917, 35.6895];
const GBP_RATE = CURRENCY_MAP.GBP.jpyRate;

interface WorldGeoFeature {
  id?: string | number;
  properties?: {
    id?: string | number;
    centroid?: number[];
  };
}

const WORLD_CENTROIDS: Record<string, [number, number]> = {
  '702': [103.82, 1.35], // Singapore
  '462': [73.51, 4.17], // Maldives
  '470': [14.51, 35.9], // Malta
};

for (const feat of ((worldGeoRaw as { features?: WorldGeoFeature[] }).features || [])) {
  const id = String(feat.id ?? feat.properties?.id ?? '');
  const centroid = feat.properties?.centroid;
  if (id && Array.isArray(centroid) && centroid.length === 2) {
    WORLD_CENTROIDS[id] = [centroid[0], centroid[1]];
  }
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineKm([lon1, lat1]: [number, number], [lon2, lat2]: [number, number]): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function roundTravelBudget(val: number, code: 'JPY' | 'GBP'): number {
  if (code === 'JPY') {
    if (val < 1000) return Math.max(0, Math.round(val / 100) * 100);
    if (val < 10000) return Math.round(val / 500) * 500;
    if (val < 100000) return Math.round(val / 1000) * 1000;
    return Math.round(val / 5000) * 5000;
  }
  if (val < 20) return Math.max(0, Math.round(val));
  if (val < 100) return Math.round(val / 5) * 5;
  if (val < 500) return Math.round(val / 10) * 10;
  return Math.round(val / 25) * 25;
}

function fmtJpy(val: number): string {
  return `¥${val.toLocaleString('en-US')}`;
}

function fmtGbp(val: number, exact = false): string {
  if (exact && Math.abs(val - Math.round(val)) > 0.01) {
    return `£${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `£${Math.round(val).toLocaleString('en-US')}`;
}

function formatDualMoney(
  minJpy: number,
  maxJpy: number,
  hub: DepartureHub,
  exactGbp?: { min: number; max: number }
): string {
  const rMinJpy = roundTravelBudget(minJpy, 'JPY');
  const rMaxJpy = roundTravelBudget(maxJpy, 'JPY');
  const gbpMin = exactGbp ? exactGbp.min : roundTravelBudget(minJpy / GBP_RATE, 'GBP');
  const gbpMax = exactGbp ? exactGbp.max : roundTravelBudget(maxJpy / GBP_RATE, 'GBP');

  const jpyStr = rMaxJpy > rMinJpy ? `${fmtJpy(rMinJpy)}〜${fmtJpy(rMaxJpy)}` : fmtJpy(rMinJpy);
  const gbpStr =
    gbpMax > gbpMin
      ? `${fmtGbp(gbpMin, Boolean(exactGbp))}〜${fmtGbp(gbpMax, Boolean(exactGbp))}`
      : fmtGbp(gbpMin, Boolean(exactGbp));

  if (hub === 'london') {
    return `${gbpStr}（約${jpyStr}）`;
  }
  return `${jpyStr}（約${gbpStr}）`;
}

function extractUniqueCostTip(costDetail: string): string | null {
  let cleaned = costDetail
    .replace(/（約[\d.]+万〜[\d.]+万円）/g, '')
    .replace(
      /^1日目安\s*(?:£|€|¥|\$|CHF|DKK|SEK|NOK|ISK|CAD|AUD|NZD)?\s*[\d,]+(?:\.\d+)?(?:\s*[〜~-]\s*(?:£|€|¥|\$|CHF|DKK|SEK|NOK|ISK|CAD|AUD|NZD)?\s*[\d,]+(?:\.\d+)?)?\s*/,
      ''
    )
    .trim();

  if (!cleaned) return null;
  if (cleaned.startsWith('（') && cleaned.endsWith('）')) {
    cleaned = cleaned.slice(1, -1).trim();
  } else {
    cleaned = cleaned.replace(/^（/, '').replace(/）$/, '').trim();
  }
  return cleaned.length > 0 ? cleaned : null;
}

const SUBURBAN_LONDON_IDS = new Set([
  'ldn-hampton-court',
  'ldn-kew-gardens',
  'ldn-richmond-park',
  'ldn-greenwich',
  'ldn-crystal-palace',
  'ldn-wembley',
  'ldn-wimbledon',
]);

const JP_NEAR_KANTO = new Set(['jp-saitama', 'jp-chiba', 'jp-kanagawa']);
const JP_OUTER_KANTO = new Set(['jp-ibaraki', 'jp-tochigi', 'jp-gunma', 'jp-yamanashi']);
const JP_NEAR_SHINKANSEN = new Set([
  'jp-shizuoka',
  'jp-nagano',
  'jp-niigata',
  'jp-fukushima',
  'jp-miyagi',
  'jp-aichi',
]);
const JP_MID_SHINKANSEN = new Set([
  'jp-toyama',
  'jp-ishikawa',
  'jp-fukui',
  'jp-gifu',
  'jp-yamagata',
  'jp-iwate',
  'jp-mie',
  'jp-shiga',
  'jp-kyoto',
  'jp-osaka',
  'jp-hyogo',
  'jp-nara',
  'jp-wakayama',
  'jp-okayama',
]);
const JP_FAR_HONSHU = new Set([
  'jp-aomori',
  'jp-akita',
  'jp-hiroshima',
  'jp-yamaguchi',
  'jp-tottori',
  'jp-shimane',
]);
const JP_SHIKOKU_KYUSHU = new Set([
  'jp-tokushima',
  'jp-kagawa',
  'jp-ehime',
  'jp-kochi',
  'jp-fukuoka',
  'jp-saga',
  'jp-nagasaki',
  'jp-kumamoto',
  'jp-oita',
  'jp-miyazaki',
  'jp-kagoshima',
]);

const EU_UK_DAY = new Set([
  'eu-oxford',
  'eu-brighton',
  'eu-cambridge',
  'eu-bath',
  'eu-cotswolds',
  'eu-stratford',
  'eu-stoke-on-trent',
]);
const EU_UK_MID = new Set([
  'eu-manchester',
  'eu-liverpool',
  'eu-york',
  'eu-wales',
  'eu-cornwall',
  'eu-lake-district',
]);
const EU_SCOTLAND = new Set(['eu-edinburgh', 'eu-highlands']);
const EU_IRELAND = new Set(['eu-belfast', 'eu-dublin', 'eu-galway']);
const EU_EUROSTAR = new Set([
  'eu-paris',
  'eu-lille',
  'eu-brussels',
  'eu-bruges',
  'eu-amsterdam',
  'eu-utrecht',
  'eu-rotterdam',
]);
const EU_LONGER_ISLAND_NATURE = new Set([
  'eu-reykjavik',
  'eu-lofoten',
  'eu-tenerife',
  'eu-madeira',
  'eu-azores',
  'eu-santorini',
  'eu-sicily',
  'eu-corsica',
  'eu-geiranger',
]);

function formatStayLabel(nights: [number, number]): string {
  return nights[0] === nights[1]
    ? `日帰り〜${nights[0]}泊目安`
    : `${nights[0]}〜${nights[1]}泊目安`;
}

function buildTotalLabel(nights: [number, number]): string {
  return nights[0] === nights[1]
    ? `1人あたり総額目安（${nights[0]}泊${nights[0] + 1}日・交通費込）`
    : `1人あたり総額目安（${nights[0]}〜${nights[1]}泊・交通費込）`;
}

function getLondonBudget(destination: Extract<AnyDestination, { mode: 'london' }>): TripBudgetPlan {
  const lm = destination.item;
  const isSuburban = SUBURBAN_LONDON_IDS.has(lm.id);
  const { minJpy, maxJpy, parsed } = getDailyJpyRange(destination);

  let recommendedStay = '半日（2〜3時間）目安';
  if (isSuburban) recommendedStay = '半日〜1日目安（郊外）';
  else if (lm.category === 'museum') recommendedStay = '半日（2〜4時間）目安';
  else if (lm.category === 'park') recommendedStay = '1.5〜3時間目安';

  const transportSummary = isSuburban ? 'Zone 3〜6 / 鉄道往復' : 'Tube・バス往復（Zone 1〜2）';

  const admissionAmount =
    parsed === null
      ? '無料（£0 / ¥0）'
      : formatDualMoney(
          minJpy,
          maxJpy,
          'london',
          parsed.sourceCode === 'GBP'
            ? { min: parsed.min, max: parsed.max ?? parsed.min }
            : undefined
        );

  const transportJpy: [number, number] = isSuburban ? [1800, 3500] : [1100, 1700];
  let localJpy: [number, number] = [2300, 6800];
  if (lm.category === 'market') localJpy = [3500, 8800];
  else if (lm.category === 'vibe') localJpy = [3900, 9800];
  else if (lm.category === 'park') localJpy = [1600, 4300];

  return {
    hub: 'london',
    hubBadge: 'ロンドン市内',
    recommendedStay,
    transportSummary,
    items: [
      {
        key: 'admission',
        icon: 'ticket',
        label: '入場・体験料',
        amountText: admissionAmount,
        subNote: parsed?.openEnded ? 'プランにより変動' : undefined,
      },
      {
        key: 'transport',
        icon: 'train',
        label: '市内交通費（往復）',
        amountText: formatDualMoney(transportJpy[0], transportJpy[1], 'london'),
        subNote: isSuburban ? '鉄道・Zone 3〜6' : 'Oyster / 非接触決済',
      },
      {
        key: 'local',
        icon: 'utensils',
        label: '飲食・カフェ・お土産等',
        amountText: formatDualMoney(localJpy[0], localJpy[1], 'london'),
        subNote: '1人あたりの立ち寄り目安',
      },
    ],
    tipNote: lm.costDetail,
  };
}

function getJapanTransportAndStay(id: string): {
  hubBadge: string;
  recommendedStay: string;
  nights: [number, number];
  icon: 'plane' | 'train';
  label: string;
  jpy: [number, number];
  summary: string;
} {
  if (id === 'jp-tokyo') {
    return {
      hubBadge: '東京エリア',
      recommendedStay: '日帰り〜1泊目安',
      nights: [1, 1],
      icon: 'train',
      label: '都内交通費（電車・地下鉄）',
      jpy: [800, 2000],
      summary: '都内電車・メトロ移動',
    };
  }
  if (JP_NEAR_KANTO.has(id)) {
    return {
      hubBadge: '東京発',
      recommendedStay: '日帰り〜1泊目安',
      nights: [1, 1],
      icon: 'train',
      label: '往復交通費（電車・特急）',
      jpy: [1500, 5000],
      summary: '電車・特急 約30〜90分',
    };
  }
  if (JP_OUTER_KANTO.has(id)) {
    return {
      hubBadge: '東京発',
      recommendedStay: '日帰り〜1泊目安',
      nights: [1, 1],
      icon: 'train',
      label: '往復交通費（特急・バス）',
      jpy: [4500, 11000],
      summary: '特急・新幹線 約1.5〜2.5時間',
    };
  }
  if (JP_NEAR_SHINKANSEN.has(id)) {
    const isShizuoka = id === 'jp-shizuoka';
    return {
      hubBadge: '東京発',
      recommendedStay: '1〜2泊目安',
      nights: [1, 2],
      icon: 'train',
      label: '往復交通費（新幹線）',
      jpy: isShizuoka ? [10000, 16000] : [16000, 24000],
      summary: isShizuoka ? '東海道新幹線 約1時間' : '新幹線 約1.5〜2時間',
    };
  }
  if (JP_MID_SHINKANSEN.has(id)) {
    const nights: [number, number] = ['jp-kyoto', 'jp-osaka', 'jp-wakayama'].includes(id)
      ? [2, 3]
      : [1, 2];
    return {
      hubBadge: '東京発',
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'train',
      label: '往復交通費（新幹線・特急）',
      jpy: [25000, 35000],
      summary: '新幹線 約2.5〜3.5時間',
    };
  }
  if (JP_FAR_HONSHU.has(id)) {
    return {
      hubBadge: '東京発',
      recommendedStay: '2〜3泊目安',
      nights: [2, 3],
      icon: 'plane',
      label: '飛行機/新幹線代（東京発・往復）',
      jpy: [28000, 48000],
      summary: '羽田直行 約1.5h / 新幹線 約3.5〜4h',
    };
  }
  if (JP_SHIKOKU_KYUSHU.has(id)) {
    return {
      hubBadge: '東京発',
      recommendedStay: '2〜3泊目安',
      nights: [2, 3],
      icon: 'plane',
      label: '飛行機代（東京発・往復）',
      jpy: [24000, 48000],
      summary: '羽田・成田直行便 約1.5〜2時間',
    };
  }
  if (id === 'jp-hokkaido') {
    return {
      hubBadge: '東京発',
      recommendedStay: '3〜4泊目安',
      nights: [3, 4],
      icon: 'plane',
      label: '飛行機代（東京発・往復）',
      jpy: [26000, 55000],
      summary: '羽田直行便 約1時間35分',
    };
  }
  return {
    hubBadge: '東京発',
    recommendedStay: '3〜4泊目安',
    nights: [3, 4],
    icon: 'plane',
    label: '飛行機代（東京発・往復）',
    jpy: [28000, 60000],
    summary: '羽田直行便 約2.5〜3時間',
  };
}

function getEuropeTransportAndStay(id: string, coords: [number, number]): {
  hubBadge: string;
  recommendedStay: string;
  nights: [number, number];
  icon: 'plane' | 'train';
  label: string;
  jpy: [number, number];
  summary: string;
} {
  if (id === 'eu-london') {
    return {
      hubBadge: 'ロンドン市内',
      recommendedStay: '拠点・2〜4泊相当',
      nights: [2, 3],
      icon: 'train',
      label: '市内交通費（Tube・バス）',
      jpy: [3000, 6000],
      summary: 'ロンドン市内移動',
    };
  }
  if (EU_UK_DAY.has(id)) {
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: '日帰り〜1泊目安',
      nights: [1, 1],
      icon: 'train',
      label: '往復鉄道代（ロンドン発）',
      jpy: [5000, 15000],
      summary: '電車 約1〜2時間',
    };
  }
  if (EU_UK_MID.has(id)) {
    const nights: [number, number] = ['eu-cornwall', 'eu-lake-district'].includes(id)
      ? [2, 3]
      : [1, 2];
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'train',
      label: '往復鉄道代（ロンドン発）',
      jpy: [11000, 26000],
      summary: '電車 約2〜4.5時間',
    };
  }
  if (EU_SCOTLAND.has(id)) {
    const nights: [number, number] = id === 'eu-highlands' ? [3, 4] : [2, 3];
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: '鉄道/飛行機代（ロンドン発・往復）',
      jpy: [14000, 32000],
      summary: '飛行機 約1.5h / 電車 約4.5h',
    };
  }
  if (EU_IRELAND.has(id)) {
    const nights: [number, number] = id === 'eu-galway' ? [2, 3] : [1, 2];
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: '飛行機代（ロンドン発・往復）',
      jpy: [10000, 26000],
      summary: '直行便 約1時間15分',
    };
  }
  if (EU_EUROSTAR.has(id)) {
    const nights: [number, number] = ['eu-paris', 'eu-amsterdam'].includes(id) ? [2, 3] : [1, 2];
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'train',
      label: 'ユーロスター/飛行機代（ロンドン発・往復）',
      jpy: [18000, 44000],
      summary: 'ユーロスター 約2〜4時間',
    };
  }

  const dL = haversineKm(LONDON, coords);
  if (dL < 1200) {
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: '2〜3泊目安',
      nights: [2, 3],
      icon: 'plane',
      label: '飛行機代（ロンドン発・往復）',
      jpy: [16000, 42000],
      summary: '直行便 約1.5〜2.5時間',
    };
  }
  if (dL < 2200) {
    const nights: [number, number] = EU_LONGER_ISLAND_NATURE.has(id) ? [3, 5] : [2, 4];
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: '飛行機代（ロンドン発・往復）',
      jpy: [22000, 56000],
      summary: '直行便 約2.5〜4時間',
    };
  }
  if (dL < 3800) {
    return {
      hubBadge: 'ロンドン発',
      recommendedStay: '3〜5泊目安',
      nights: [3, 5],
      icon: 'plane',
      label: '飛行機代（ロンドン発・往復）',
      jpy: [35000, 82000],
      summary: '直行〜乗継 約4〜6時間',
    };
  }
  return {
    hubBadge: 'ロンドン発',
    recommendedStay: '4〜6泊目安',
    nights: [4, 6],
    icon: 'plane',
    label: '飛行機代（ロンドン発・往復）',
    jpy: [75000, 145000],
    summary: '乗継便 約8〜12時間',
  };
}

function getWorldTransportAndStay(id: string, difficulty: number): {
  hub: DepartureHub;
  hubBadge: string;
  recommendedStay: string;
  nights: [number, number];
  icon: 'plane' | 'train';
  label: string;
  jpy: [number, number];
  summary: string;
} {
  if (id === '826') {
    return {
      hub: 'london',
      hubBadge: 'ロンドン拠点',
      recommendedStay: '2〜4泊目安（国内周遊）',
      nights: [2, 4],
      icon: 'train',
      label: '英国内移動（鉄道/車・往復）',
      jpy: [10000, 28000],
      summary: 'ロンドン発・国内周遊',
    };
  }
  if (id === '392') {
    return {
      hub: 'tokyo',
      hubBadge: '東京拠点',
      recommendedStay: '2〜4泊目安（国内周遊）',
      nights: [2, 4],
      icon: 'train',
      label: '国内移動（新幹線/国内線・往復）',
      jpy: [20000, 48000],
      summary: '東京発・国内周遊（詳細は日本タブへ）',
    };
  }

  const centroid = WORLD_CENTROIDS[id] || [0, 20];
  const dL = haversineKm(LONDON, centroid);
  const dT = haversineKm(TOKYO, centroid);
  const hub: DepartureHub = dT < dL ? 'tokyo' : 'london';
  const distKm = Math.min(dL, dT);
  const hubBadge = hub === 'tokyo' ? '東京発' : 'ロンドン発';
  const rem = difficulty >= 4 ? 1.15 : 1.0;

  if (hub === 'london' && distKm < 1500) {
    return {
      hub,
      hubBadge,
      recommendedStay: '2〜4泊目安',
      nights: [2, 4],
      icon: 'plane',
      label: '飛行機代（ロンドン発・往復）',
      jpy: [18000, 48000],
      summary: '直行便 約1.5〜3時間',
    };
  }
  if (hub === 'tokyo' && distKm < 2500) {
    const nights: [number, number] = distKm < 1800 ? [2, 3] : [3, 4];
    return {
      hub,
      hubBadge,
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: '飛行機代（東京発・往復）',
      jpy: [30000, 68000],
      summary: '直行便 約2〜4時間',
    };
  }
  if (hub === 'london' && distKm < 4000) {
    return {
      hub,
      hubBadge,
      recommendedStay: '3〜5泊目安',
      nights: [3, 5],
      icon: 'plane',
      label: '飛行機代（ロンドン発・往復）',
      jpy: [34000, 82000],
      summary: '直行〜乗継 約3.5〜6時間',
    };
  }
  if (hub === 'tokyo' && distKm < 5800) {
    const isCloser = distKm < 3500;
    const nights: [number, number] = isCloser ? [3, 4] : [3, 5];
    return {
      hub,
      hubBadge,
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: '飛行機代（東京発・往復）',
      jpy: isCloser ? [48000, 95000] : [60000, 118000],
      summary: '直行〜乗継 約4.5〜7.5時間',
    };
  }
  if (distKm < 8500) {
    const nights: [number, number] = difficulty >= 4 ? [5, 7] : [4, 6];
    return {
      hub,
      hubBadge,
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: `飛行機代（${hubBadge}・往復）`,
      jpy: [Math.round(95000 * rem), Math.round(185000 * rem)],
      summary: '直行〜乗継 約7〜11時間',
    };
  }
  if (distKm < 10500) {
    const nights: [number, number] = id === 'us-CA' ? [4, 6] : [5, 7];
    return {
      hub,
      hubBadge,
      recommendedStay: `${nights[0]}〜${nights[1]}泊目安`,
      nights,
      icon: 'plane',
      label: `飛行機代（${hubBadge}・往復）`,
      jpy: [Math.round(130000 * rem), Math.round(235000 * rem)],
      summary: '直行〜乗継 約11〜15時間',
    };
  }
  return {
    hub,
    hubBadge,
    recommendedStay: '6〜9泊目安',
    nights: [6, 9],
    icon: 'plane',
    label: `飛行機代（${hubBadge}・往復）`,
    jpy: [Math.round(150000 * rem), Math.round(270000 * rem)],
    summary: '乗継便 約15〜22時間',
  };
}

export function getTripBudgetPlan(destination: AnyDestination): TripBudgetPlan {
  if (destination.mode === 'london') {
    return getLondonBudget(destination);
  }

  const id = destination.item.id;
  const costDetail = destination.item.costDetail;
  const { minJpy, maxJpy } = getDailyJpyRange(destination);

  const safeMin = minJpy > 0 ? minJpy : 10000;
  const safeMax = maxJpy > safeMin ? maxJpy : Math.round(safeMin * 1.5);

  const stayRatio =
    id === '462' ? 0.72 : safeMin <= 12000 && !id.startsWith('jp-') ? 0.48 : 0.56;
  const stayMin = safeMin * stayRatio;
  const stayMax = safeMax * stayRatio;
  const localMin = safeMin * (1 - stayRatio);
  const localMax = safeMax * (1 - stayRatio);

  let hub: DepartureHub = 'london';
  let meta: {
    hubBadge: string;
    recommendedStay: string;
    nights: [number, number];
    icon: 'plane' | 'train';
    label: string;
    jpy: [number, number];
    summary: string;
  };

  if (destination.mode === 'europe') {
    hub = 'london';
    meta = getEuropeTransportAndStay(id, destination.item.coords);
  } else if (destination.mode === 'japan' || id.startsWith('jp-')) {
    hub = 'tokyo';
    meta = getJapanTransportAndStay(id);
  } else {
    const wMeta = getWorldTransportAndStay(id, destination.item.difficulty);
    hub = wMeta.hub;
    meta = wMeta;
  }

  const totalMin = meta.jpy[0] + stayMin * meta.nights[0] + localMin * (meta.nights[0] + 1);
  const totalMax = meta.jpy[1] + stayMax * meta.nights[1] + localMax * (meta.nights[1] + 1);

  return {
    hub,
    hubBadge: meta.hubBadge,
    recommendedStay: meta.recommendedStay || formatStayLabel(meta.nights),
    transportSummary: meta.summary,
    items: [
      {
        key: 'stay',
        icon: 'hotel',
        label: '宿泊費（1泊あたり）',
        amountText: formatDualMoney(stayMin, stayMax, hub),
        subNote: '2名1室シェア・1人あたり',
      },
      {
        key: 'transport',
        icon: meta.icon,
        label: meta.label,
        amountText: formatDualMoney(meta.jpy[0], meta.jpy[1], hub),
        subNote: meta.summary,
      },
      {
        key: 'local',
        icon: 'utensils',
        label: 'その他現地費用（1日あたり）',
        amountText: formatDualMoney(localMin, localMax, hub),
        subNote: '食費・観光・市内移動等',
      },
    ],
    totalTripEstimate: {
      label: buildTotalLabel(meta.nights),
      amountText: formatDualMoney(totalMin, totalMax, hub),
    },
    tipNote: extractUniqueCostTip(costDetail),
  };
}
