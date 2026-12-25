import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BedDouble,
  Calendar,
  Camera,
  Check,
  Clock,
  CloudSun,
  Compass,
  ExternalLink,
  Flag,
  MapPin,
  NotebookPen,
  Plane,
  Sparkles,
  Ticket,
  TrainFront,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import { Actor, AnyDestination, IconKey, PlaceRecord, ProfileSettings } from '../data/types';
import { getTravelAdvisory } from '../lib/advisories';
import { getMultiCurrencyCost } from '../lib/currency';
import { BoroughStat, getConquestStatus } from '../lib/stats';
import { BudgetLineItem, getTripBudgetPlan } from '../lib/tripBudget';
import { PlaceIllustrationBadge, resolveDestinationIcon } from './PlaceIllustration';
import placePhotosRaw from '../data/placePhotos.json';

interface PlacePhotoMeta {
  url: string;
  caption: string;
  wiki: string;
  portrait?: boolean;
}

const placePhotos = placePhotosRaw as Record<string, PlacePhotoMeta>;

interface DestinationSheetProps {
  destination: AnyDestination | null;
  record?: PlaceRecord;
  profile: ProfileSettings;
  boroughStats: Record<string, BoroughStat>;
  onClose: () => void;
  onToggleVisit: (id: string, who: Actor) => void;
  onToggleFlag: (id: string, who: Actor) => void;
  onUpdateNote: (id: string, memo: string, date: string) => void;
}

function renderDifficultyStars(diff: number): string {
  return '★'.repeat(diff) + '☆'.repeat(5 - diff);
}

function renderBudgetIcon(icon: BudgetLineItem['icon']) {
  if (icon === 'hotel') return <BedDouble size={14} />;
  if (icon === 'plane') return <Plane size={14} />;
  if (icon === 'train') return <TrainFront size={14} />;
  if (icon === 'ticket') return <Ticket size={14} />;
  return <UtensilsCrossed size={14} />;
}

export const DestinationSheet: React.FC<DestinationSheetProps> = ({
  destination,
  record,
  profile,
  boroughStats,
  onClose,
  onToggleVisit,
  onToggleFlag,
  onUpdateNote,
}) => {
  const [memoDraft, setMemoDraft] = useState(record?.memo || '');
  const [dateDraft, setDateDraft] = useState(record?.date || '');
  const [photoLoaded, setPhotoLoaded] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const destId = destination?.item.id || null;
  const photo = destId ? placePhotos[destId] : undefined;

  useEffect(() => {
    setMemoDraft(record?.memo || '');
    setDateDraft(record?.date || '');
  }, [destId, record?.memo, record?.date]);

  useEffect(() => {
    setPhotoLoaded(false);
    setPhotoError(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setPhotoLoaded(true);
    }
  }, [destId, photo?.url]);

  if (!destination) {
    return (
      <>
        <div className="sheet-backdrop" />
        <aside className="dest-sheet" aria-hidden="true" />
      </>
    );
  }

  const status = getConquestStatus(record);
  const kaoriDone = Boolean(record?.kaori);
  const meDone = Boolean(record?.me);
  const kaoriFlag = Boolean(record?.kaoriFlag);
  const meFlag = Boolean(record?.meFlag);
  const mutualFlag = kaoriFlag && meFlag;
  const costBreakdown = getMultiCurrencyCost(destination);
  const tripBudget = getTripBudgetPlan(destination);
  const advisory = getTravelAdvisory(destination.item.id);

  let kicker = '';
  let title = '';
  let subtitle = '';
  let summary = '';
  let highlights: string[] = [];
  let costTier = '';
  let difficulty = 1;
  let difficultyNote = '';
  let climate = '';
  let bestSeason = '';
  let iconKey: IconKey = 'compass';
  let extraLondon: { tube: string; borough: string; bStat?: BoroughStat } | null = null;
  let extraEurope: { regionJa: string; subCities: string[]; stayTip: string } | null = null;

  if (destination.mode === 'london') {
    const lm = destination.item;
    kicker = `🇬🇧 ロンドン ・ ${lm.borough}`;
    title = lm.nameJa;
    subtitle = lm.nameEn;
    summary = lm.summary;
    highlights = lm.highlights;
    costTier = lm.costTier;
    difficulty = lm.difficulty;
    difficultyNote = lm.difficultyNote;
    climate = lm.climateTip;
    bestSeason = lm.bestSeason;
    iconKey = resolveDestinationIcon({ icon: lm.icon, category: lm.category });
    extraLondon = {
      tube: lm.nearestTube,
      borough: lm.borough,
      bStat: boroughStats[lm.borough],
    };
  } else if (destination.mode === 'europe') {
    const c = destination.item;
    kicker = `${c.flag} ${c.countryJa} ・ ${c.macroRegion}`;
    title = c.cityJa;
    subtitle = `${c.cityEn} — 塗られる地域: ${c.regionJa}`;
    summary = c.summary;
    highlights = c.highlights;
    costTier = c.costTier;
    difficulty = c.difficulty;
    difficultyNote = c.difficultyNote;
    climate = c.climate;
    bestSeason = c.bestSeason;
    iconKey = resolveDestinationIcon({ icon: c.icon, continent: 'ヨーロッパ' });
    extraEurope = {
      regionJa: c.regionJa,
      subCities: c.subCities,
      stayTip: c.stayTip,
    };
  } else {
    const w = destination.item;
    kicker =
      destination.mode === 'japan' ? '🇯🇵 日本 ・ 47都道府県' : `${w.flag} ${w.continent}`;
    title = w.nameJa;
    subtitle = w.nameEn;
    summary = w.summary;
    highlights = w.highlights;
    costTier = w.costTier;
    difficulty = w.difficulty;
    difficultyNote = w.difficultyNote;
    climate = w.climate;
    bestSeason = w.bestSeason;
    iconKey = resolveDestinationIcon({ icon: w.icon, continent: w.continent });
  }

  const statusText =
    status === 'both'
      ? `🟣 ${profile.kaoriName} ＆ ${profile.meName} 2人とも制覇済み！`
      : status === 'kaori'
        ? `🔴 ${profile.kaoriName} が制覇済み（次は2人で制覇しよう！）`
        : status === 'me'
          ? `🔵 ${profile.meName} が制覇済み（次は2人で制覇しよう！）`
          : '🗺️ まだ未踏の場所 — 記録や行きたい旗を立てよう';

  return (
    <>
      <div className="sheet-backdrop open" onClick={onClose} />
      <aside className="dest-sheet open" aria-label={title}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <PlaceIllustrationBadge icon={iconKey} status={status} size={46} />
            <div style={{ minWidth: 0 }}>
              <div className="sheet-kicker">
                <MapPin size={13} />
                <span>{kicker}</span>
              </div>
              <h2 className="sheet-title">{title}</h2>
              <p className="sheet-subtitle">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            className="close-circle-btn"
            aria-label="閉じる"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          {/* Iconic Landmark Hero Photo */}
          {photo && !photoError ? (
            <div className="sheet-photo-card">
              {!photoLoaded && <div className="sheet-photo-shimmer" aria-hidden="true" />}
              <img
                ref={imgRef}
                key={photo.url}
                src={photo.url}
                alt={photo.caption}
                referrerPolicy="no-referrer"
                decoding="async"
                className={`sheet-photo-img ${photoLoaded ? 'loaded' : ''} ${photo.portrait ? 'portrait' : ''}`}
                onLoad={() => setPhotoLoaded(true)}
                onError={() => setPhotoError(true)}
              />
              <div className="sheet-photo-scrim">
                <span className="sheet-photo-caption">
                  <Camera size={12} />
                  <span>{photo.caption}</span>
                </span>
                <a
                  href={photo.wiki}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sheet-photo-credit"
                >
                  Wikipedia <ExternalLink size={11} />
                </a>
              </div>
            </div>
          ) : (
            <div className="sheet-photo-fallback">
              <PlaceIllustrationBadge icon={iconKey} status={status} size={36} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--ink)' }}>
                  {photo ? photo.caption : title}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                  {photoError ? 'オフラインのため写真プレビューを待機中' : subtitle}
                </div>
              </div>
            </div>
          )}

          <div className={`status-banner ${status}`}>
            <span>{statusText}</span>
          </div>

          {advisory && (
            <div className={`advisory-banner level-${advisory.level}`} role="note">
              <div className="advisory-head">
                <AlertTriangle size={15} />
                <span>{advisory.badgeText}：{advisory.title}</span>
              </div>
              <p className="advisory-detail">{advisory.detail}</p>
              <p className="advisory-hint">{advisory.sourceHint}</p>
            </div>
          )}

          {/* 1-tap Conquest Buttons */}
          <div className="action-grid">
            <button
              type="button"
              className={`toggle-visit-btn ${kaoriDone ? 'kaori-on' : ''}`}
              onClick={() => onToggleVisit(destination.item.id, 'kaori')}
            >
              {kaoriDone ? <Check size={17} /> : <span className="dot-k" />}
              <span>{profile.kaoriName} 行った</span>
            </button>
            <button
              type="button"
              className={`toggle-visit-btn ${meDone ? 'me-on' : ''}`}
              onClick={() => onToggleVisit(destination.item.id, 'me')}
            >
              {meDone ? <Check size={17} /> : <span className="dot-m" />}
              <span>{profile.meName} 行った</span>
            </button>
          </div>

          {/* Wishlist Flag Buttons */}
          <div className="action-grid">
            <button
              type="button"
              className={`flag-btn ${kaoriFlag ? 'flag-k-on' : ''}`}
              onClick={() => onToggleFlag(destination.item.id, 'kaori')}
            >
              <Flag size={14} />
              <span>{profile.kaoriName} 行きたい旗</span>
            </button>
            <button
              type="button"
              className={`flag-btn ${meFlag ? 'flag-m-on' : ''}`}
              onClick={() => onToggleFlag(destination.item.id, 'me')}
            >
              <Flag size={14} />
              <span>{profile.meName} 行きたい旗</span>
            </button>
          </div>

          {mutualFlag && (
            <div className="mutual-flag-pill">
              <Sparkles size={15} />
              <span>2人とも行きたい場所！次の旅の最有力候補</span>
            </div>
          )}

          {/* Evocative Summary */}
          <p className="summary-prose">{summary}</p>

          {/* Highlight Chips */}
          <div className="highlights-row">
            {highlights.map((h) => (
              <span key={h} className="highlight-chip">
                ✦ {h}
              </span>
            ))}
          </div>

          {/* Travel Intelligence Cards */}
          <div className="intel-list">
            {extraEurope && (
              <div className="intel-card" style={{ background: '#f8f5ec' }}>
                <div className="intel-top">
                  <span className="intel-label">🎨 攻略で塗られる地域</span>
                  <span className="intel-badge">{extraEurope.regionJa}</span>
                </div>
                <p className="intel-detail" style={{ marginBottom: 4 }}>
                  同エリアの街: {extraEurope.subCities.join(' / ')}
                </p>
                <p className="intel-detail" style={{ color: 'var(--muted)', fontSize: '0.78rem' }}>
                  💡 {extraEurope.stayTip}
                </p>
              </div>
            )}

            {extraLondon && (
              <div className="intel-card" style={{ background: '#f8f5ec' }}>
                <div className="intel-top">
                  <span className="intel-label">
                    <TrainFront size={14} />
                    最寄り駅・区（Borough）
                  </span>
                  <span className="intel-badge">
                    {extraLondon.bStat
                      ? `${extraLondon.borough} (${extraLondon.bStat.either}/${extraLondon.bStat.total})`
                      : extraLondon.borough}
                  </span>
                </div>
                <p className="intel-detail">🚇 {extraLondon.tube}</p>
              </div>
            )}

            <div className="intel-card">
              <div className="intel-top">
                <span className="intel-label">
                  <Wallet size={14} />
                  予算・滞在目安
                </span>
                <span className="intel-badge">{costTier}</span>
              </div>

              <div className="budget-stay-bar">
                <span className="budget-hub-pill">
                  <Clock size={13} />
                  <span>
                    {tripBudget.hubBadge}・{tripBudget.recommendedStay}
                  </span>
                </span>
                <span className="budget-transit-meta">{tripBudget.transportSummary}</span>
              </div>

              <div className="cost-currency-list">
                {costBreakdown.rows.map((row) => (
                  <div key={row.code + row.kind} className={`cost-currency-row tone-${row.tone}`}>
                    <span className="cost-cur-tag">{row.tag}</span>
                    <span className="cost-cur-val">{row.amount}</span>
                  </div>
                ))}
              </div>

              <div className="budget-breakdown">
                {tripBudget.items.map((item) => (
                  <div key={item.key} className="budget-row">
                    <div className="budget-row-head">
                      <span className="budget-row-icon">{renderBudgetIcon(item.icon)}</span>
                      <div className="budget-row-titles">
                        <span className="budget-row-label">{item.label}</span>
                        {item.subNote && <span className="budget-row-sub">{item.subNote}</span>}
                      </div>
                    </div>
                    <span className="budget-row-val">{item.amountText}</span>
                  </div>
                ))}

                {tripBudget.totalTripEstimate && (
                  <div className="budget-total-row">
                    <span className="budget-total-label">{tripBudget.totalTripEstimate.label}</span>
                    <span className="budget-total-val">
                      {tripBudget.totalTripEstimate.amountText}
                    </span>
                  </div>
                )}
              </div>

              {tripBudget.tipNote && (
                <p className="intel-detail">
                  {destination.mode === 'london' ? tripBudget.tipNote : `💡 ${tripBudget.tipNote}`}
                </p>
              )}
              <p className="cost-rate-hint">
                {destination.mode === 'london'
                  ? `※${costBreakdown.unitLabel}・${costBreakdown.rateHint}`
                  : `※2名1室シェア時の1人あたり目安・${costBreakdown.rateHint}`}
              </p>
            </div>

            <div className="intel-card">
              <div className="intel-top">
                <span className="intel-label">
                  <Compass size={14} />
                  旅の難易度
                </span>
                <span className="intel-badge diff-stars">{renderDifficultyStars(difficulty)}</span>
              </div>
              <p className="intel-detail">{difficultyNote}</p>
            </div>

            <div className="intel-card">
              <div className="intel-top">
                <span className="intel-label">
                  <CloudSun size={14} />
                  気候・ベストシーズン
                </span>
                <span className="intel-badge">{bestSeason}</span>
              </div>
              <p className="intel-detail">{climate}</p>
            </div>
          </div>

          {/* Synced Couple Memo */}
          <div className="memo-section">
            <label className="field-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <NotebookPen size={14} />
              2人の思い出メモ・行きたい理由（リアルタイム同期）
            </label>
            <textarea
              className="memo-textarea"
              value={memoDraft}
              placeholder="行った日の思い出、食べたいグルメ、泊まりたいホテルなどをメモ..."
              onChange={(e) => {
                const v = e.target.value;
                setMemoDraft(v);
                onUpdateNote(destination.item.id, v, dateDraft);
              }}
            />

            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={15} style={{ color: 'var(--muted)' }} />
              <input
                type="text"
                className="text-input"
                style={{ height: 36, fontSize: '0.82rem' }}
                value={dateDraft}
                placeholder="訪問時期メモ (例: 2026-08 / 来年の夏目標)"
                onChange={(e) => {
                  const v = e.target.value;
                  setDateDraft(v);
                  onUpdateNote(destination.item.id, memoDraft, v);
                }}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
