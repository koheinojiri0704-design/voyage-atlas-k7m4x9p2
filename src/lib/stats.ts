import { LONDON_LANDMARKS } from '../data/londonLandmarks';
import { JAPAN_PREFECTURES } from '../data/japanPrefectures';
import { EUROPE_CITIES } from '../data/europeCities';
import { WORLD_COUNTRIES } from '../data/worldCountries';
import { ConquestStatus, MapMode, PlaceRecord } from '../data/types';

export interface ModeStats {
  total: number;
  eitherCount: number;
  bothCount: number;
  kaoriCount: number;
  meCount: number;
  kaoriOnly: number;
  meOnly: number;
  flaggedCount: number;
  mutualFlagCount: number;
  percent: number;
}

export interface BoroughStat {
  total: number;
  kaori: number;
  me: number;
  both: number;
  either: number;
  ratio: number;
}

export function getConquestStatus(record?: PlaceRecord): ConquestStatus {
  const k = Boolean(record?.kaori);
  const m = Boolean(record?.me);
  if (k && m) return 'both';
  if (k) return 'kaori';
  if (m) return 'me';
  return 'none';
}

export function computeModeStats(
  mode: MapMode,
  records: Record<string, PlaceRecord>
): ModeStats {
  const ids =
    mode === 'london'
      ? LONDON_LANDMARKS.map((d) => d.id)
      : mode === 'japan'
        ? JAPAN_PREFECTURES.map((d) => d.id)
        : mode === 'europe'
          ? EUROPE_CITIES.map((d) => d.id)
          : WORLD_COUNTRIES.map((d) => d.id);

  let bothCount = 0;
  let kaoriOnly = 0;
  let meOnly = 0;
  let flaggedCount = 0;
  let mutualFlagCount = 0;

  for (const id of ids) {
    const rec = records[id];
    const k = Boolean(rec?.kaori);
    const m = Boolean(rec?.me);
    if (k && m) bothCount++;
    else if (k) kaoriOnly++;
    else if (m) meOnly++;

    const kf = Boolean(rec?.kaoriFlag);
    const mf = Boolean(rec?.meFlag);
    if (kf || mf) flaggedCount++;
    if (kf && mf) mutualFlagCount++;
  }

  const eitherCount = bothCount + kaoriOnly + meOnly;
  const total = ids.length;
  return {
    total,
    eitherCount,
    bothCount,
    kaoriCount: bothCount + kaoriOnly,
    meCount: bothCount + meOnly,
    kaoriOnly,
    meOnly,
    flaggedCount,
    mutualFlagCount,
    percent: total > 0 ? Math.round((eitherCount / total) * 100) : 0,
  };
}

export function computeLondonBoroughStats(
  records: Record<string, PlaceRecord>
): Record<string, BoroughStat> {
  const map: Record<string, BoroughStat> = {};
  for (const lm of LONDON_LANDMARKS) {
    if (!map[lm.borough]) {
      map[lm.borough] = { total: 0, kaori: 0, me: 0, both: 0, either: 0, ratio: 0 };
    }
    const b = map[lm.borough];
    b.total++;
    const rec = records[lm.id];
    const k = Boolean(rec?.kaori);
    const m = Boolean(rec?.me);
    if (k && m) b.both++;
    else if (k) b.kaori++;
    else if (m) b.me++;
    if (k || m) b.either++;
  }
  for (const key of Object.keys(map)) {
    const b = map[key];
    b.ratio = b.total > 0 ? b.either / b.total : 0;
  }
  return map;
}

export function getCoupleTitle(totalBoth: number, totalEither: number): string {
  if (totalBoth >= 80) return '伝説のボヤージュマスター';
  if (totalBoth >= 40) return '2人で描く世界地図';
  if (totalBoth >= 15) return '息ぴったりトラベラー';
  if (totalEither >= 25) return '冒険の地図広げ隊';
  if (totalEither >= 5) return '旅立ちのパスポート';
  return 'ファースト・ステップ';
}
