import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { LONDON_LANDMARKS } from '../data/londonLandmarks';
import { JAPAN_PREFECTURES } from '../data/japanPrefectures';
import { EUROPE_CITIES } from '../data/europeCities';
import { WORLD_COUNTRIES } from '../data/worldCountries';
import { MapMode, PlaceRecord, ProfileSettings, StatusFilter } from '../data/types';
import { getTravelAdvisory } from '../lib/advisories';
import { getConquestStatus } from '../lib/stats';

interface ExploreDrawerProps {
  open: boolean;
  mode: MapMode;
  records: Record<string, PlaceRecord>;
  profile: ProfileSettings;
  onClose: () => void;
  onPickPlace: (id: string) => void;
}

function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/リバプール/g, 'リヴァプール')
    .replace(/ノイシュバンシュタイン/g, 'ノイシュヴァンシュタイン')
    .replace(/ゲイランゲル/g, 'ガイランゲル')
    .replace(/トランシルバニア/g, 'トランシルヴァニア')
    .replace(/セビリヤ/g, 'セビリア')
    .replace(/プレトビツェ|プレトヴィツェ/g, 'プリトヴィツェ')
    .replace(/ベネチア|ヴェネチア/g, 'ヴェネツィア')
    .replace(/サラエボ/g, 'サラエヴォ')
    .replace(/エアーズロック/g, 'ウルル')
    .replace(/ホーチミンシティ/g, 'ホーチミン')
    .replace(/バンコック/g, 'バンコク')
    .replace(/ジョグジャカルタ/g, 'ボロブドゥール')
    .replace(/[・＝=\s\-ー]/g, '');
}

export const ExploreDrawer: React.FC<ExploreDrawerProps> = ({
  open,
  mode,
  records,
  profile,
  onClose,
  onPickPlace,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const items = useMemo(() => {
    const q = normalizeSearchText(query.trim());

    const rawList =
      mode === 'london'
        ? LONDON_LANDMARKS.map((l) => {
            const advisory = getTravelAdvisory(l.id);
            return {
              id: l.id,
              title: l.nameJa,
              sub: `${l.borough} ・ ${l.costTier} ・ 難易度${'★'.repeat(l.difficulty)}`,
              advisory,
              searchStr: normalizeSearchText(`${l.nameJa} ${l.nameEn} ${l.borough} ${l.nearestTube}`),
            };
          })
        : mode === 'japan'
          ? JAPAN_PREFECTURES.map((p) => ({
              id: p.id,
              title: `${p.flag} ${p.nameJa}`,
              sub: `47都道府県 ・ ${p.costTier} ・ ${p.bestSeason}`,
              advisory: undefined,
              searchStr: normalizeSearchText(
                `日本 ${p.nameJa} ${p.shortNameJa || ''} ${p.nameEn} ${p.summary} ${p.highlights.join(' ')}`
              ),
            }))
          : mode === 'europe'
            ? EUROPE_CITIES.map((c) => {
                const advisory = getTravelAdvisory(c.id);
                return {
                  id: c.id,
                  title: `${c.flag} ${c.cityJa}`,
                  sub: `${c.countryJa}（${c.regionJa}） ・ ${c.costTier}`,
                  advisory,
                  searchStr: normalizeSearchText(
                    `${c.cityJa} ${c.cityEn} ${c.countryJa} ${c.regionJa} ${c.subCities.join(' ')} ${advisory ? `${advisory.badgeText} 危険 渡航注意 渡航非推奨` : ''}`
                  ),
                };
              })
            : WORLD_COUNTRIES.map((w) => {
                const advisory = getTravelAdvisory(w.id);
                return {
                  id: w.id,
                  title: `${w.flag} ${w.nameJa}`,
                  sub: `${w.continent} ・ ${w.costTier} ・ 難易度${'★'.repeat(w.difficulty)}`,
                  advisory,
                  searchStr: normalizeSearchText(
                    `${w.nameJa} ${w.shortNameJa || ''} ${w.nameEn} ${w.continent} ${w.highlights.join(' ')} ${advisory ? `${advisory.badgeText} 危険 渡航注意 渡航非推奨` : ''}`
                  ),
                };
              });

    return rawList.filter((item) => {
      if (q && !item.searchStr.includes(q)) return false;
      const rec = records[item.id];
      const st = getConquestStatus(rec);
      const hasFlag = Boolean(rec?.kaoriFlag || rec?.meFlag);
      const mutualFlag = Boolean(rec?.kaoriFlag && rec?.meFlag);

      if (statusFilter === 'both') return st === 'both';
      if (statusFilter === 'kaori') return st === 'kaori';
      if (statusFilter === 'me') return st === 'me';
      if (statusFilter === 'flagged') return hasFlag;
      if (statusFilter === 'mutualFlag') return mutualFlag;
      if (statusFilter === 'unvisited') return st === 'none';
      return true;
    });
  }, [mode, query, statusFilter, records]);

  if (!open) return null;

  const filterLabels: Array<{ key: StatusFilter; label: string }> = [
    { key: 'all', label: 'すべて' },
    { key: 'both', label: '🟣 2人制覇' },
    { key: 'kaori', label: `🔴 ${profile.kaoriName}のみ` },
    { key: 'me', label: `🔵 ${profile.meName}のみ` },
    { key: 'mutualFlag', label: '✨ 2人とも行きたい' },
    { key: 'flagged', label: '🚩 行きたい旗' },
    { key: 'unvisited', label: '未踏' },
  ];

  const modeTitle =
    mode === 'london'
      ? `ロンドン名所エリアを探す（${LONDON_LANDMARKS.length}エリア）`
      : mode === 'japan'
        ? `日本の47都道府県を探す（${JAPAN_PREFECTURES.length}都道府県）`
        : mode === 'europe'
          ? `ヨーロッパ＆周辺地域を探す（${EUROPE_CITIES.length}地域）`
          : `世界の国・主要エリアを探す（${WORLD_COUNTRIES.length}地域）`;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{modeTitle}</h2>
          <button type="button" className="close-circle-btn" aria-label="閉じる" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: 14,
                color: 'var(--muted)',
              }}
            />
            <input
              type="text"
              className="text-input"
              style={{ paddingLeft: 36 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'london'
                  ? 'スポット名、区、駅名で検索...'
                  : mode === 'japan'
                    ? '都道府県名、名所・グルメで検索...'
                    : mode === 'europe'
                      ? '都市名、国名、地域名で検索...'
                      : '国名、都市・エリア名、名所名で検索...'
              }
              autoFocus
            />
          </div>

          <div className="filter-pills">
            {filterLabels.map((f) => (
              <button
                key={f.key}
                type="button"
                className={`filter-pill ${statusFilter === f.key ? 'active' : ''}`}
                onClick={() => setStatusFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 8 }}>
            {items.length}件表示
          </div>

          <div className="explore-list">
            {items.map((item) => {
              const rec = records[item.id];
              const st = getConquestStatus(rec);
              const badgeLabel =
                st === 'both'
                  ? '2人制覇'
                  : st === 'kaori'
                    ? profile.kaoriName
                    : st === 'me'
                      ? profile.meName
                      : rec?.kaoriFlag && rec?.meFlag
                        ? '✨ 両方旗'
                        : rec?.kaoriFlag || rec?.meFlag
                          ? '🚩 旗'
                          : '未踏';

              return (
                <button
                  key={item.id}
                  type="button"
                  className="explore-item"
                  onClick={() => {
                    onPickPlace(item.id);
                    onClose();
                  }}
                >
                  <div className="explore-main">
                    <div className="explore-name">{item.title}</div>
                    <div className="explore-meta">
                      {item.advisory && (
                        <span className={`explore-adv-pill ${item.advisory.level}`}>
                          ⚠️ {item.advisory.badgeText}
                        </span>
                      )}
                      <span>{item.sub}</span>
                    </div>
                  </div>
                  <span className={`status-badge ${st}`}>{badgeLabel}</span>
                </button>
              );
            })}
            {items.length === 0 && (
              <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--muted)' }}>
                条件に合う場所がありませんでした
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
