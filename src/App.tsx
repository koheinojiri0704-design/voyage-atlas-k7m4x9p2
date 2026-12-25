import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Compass, Globe, Landmark, Map, Search, Share2 } from 'lucide-react';
import {
  Actor,
  AnyDestination,
  FirebaseConfigData,
  LondonCategory,
  MapMode,
  ProfileSettings,
  ToastItem,
  VoyageState,
} from './data/types';
import { LONDON_LANDMARKS } from './data/londonLandmarks';
import { JAPAN_PREFECTURES, JAPAN_PREFECTURE_BY_ID } from './data/japanPrefectures';
import { EUROPE_CITIES } from './data/europeCities';
import { WORLD_COUNTRY_BY_ID } from './data/worldCountries';
import worldGeoRaw from './data/geo/world.geo.json';
import japanGeoRaw from './data/geo/japan.geo.json';
import { decryptPayload, deriveRoomId } from './lib/crypto';
import { getTravelAdvisory } from './lib/advisories';
import {
  computeLondonBoroughStats,
  computeModeStats,
  getCoupleTitle,
} from './lib/stats';
import {
  createEmptyState,
  createSampleState,
  DEFAULT_FIREBASE_CONFIG,
  DEFAULT_SHARED_ROOM_SALT,
  diffRemoteEvents,
  ensureRoomSalt,
  getPlaceLabel,
  loadLocalEnvelope,
  loadSavedPasscode,
  loadVaultMeta,
  mergeStates,
  normalizeVoyageState,
  OPEN_ACCESS_KEY,
  parseInviteFromLocation,
  RealtimeSyncClient,
  saveSessionPasscode,
  saveVaultMeta,
  SyncStatus,
  VaultMeta,
} from './lib/sync';
import { FlyTarget, InteractiveMap } from './components/InteractiveMap';
import { DestinationSheet } from './components/DestinationSheet';
import { ExploreDrawer } from './components/ExploreDrawer';
import { SyncModal } from './components/SyncModal';
import { ToastBanner } from './components/ToastBanner';

const worldCentroidLookup: Record<string, [number, number]> = Object.fromEntries(
  (
    worldGeoRaw as unknown as {
      features: Array<{ id: string; properties: { centroid: [number, number] } }>;
    }
  ).features.map((f) => [f.id, f.properties.centroid])
);
// Extra microstate callout coordinates
worldCentroidLookup['702'] = [103.82, 1.35];
worldCentroidLookup['462'] = [73.22, 3.2];
worldCentroidLookup['470'] = [14.51, 35.9];

const japanCentroidLookup: Record<string, [number, number]> = Object.fromEntries(
  (
    japanGeoRaw as unknown as {
      features: Array<{ id: string; properties: { centroid: [number, number] } }>;
    }
  ).features.map((f) => [f.id, f.properties.centroid])
);

function fireCelebrationConfetti() {
  confetti({
    particleCount: 55,
    spread: 68,
    origin: { y: 0.68 },
    colors: ['#7C3AED', '#E1495E', '#2B7AE8', '#F59E0B'],
  });
}

function getCoordinatesForId(mode: MapMode, id: string): [number, number] | null {
  if (mode === 'london') {
    const lm = LONDON_LANDMARKS.find((l) => l.id === id);
    return lm ? lm.coords : null;
  }
  if (mode === 'japan') {
    return japanCentroidLookup[id] || null;
  }
  if (mode === 'europe') {
    const eu = EUROPE_CITIES.find((c) => c.id === id);
    return eu ? eu.coords : null;
  }
  return worldCentroidLookup[id] || null;
}

export const App: React.FC = () => {
  const [vaultMeta, setVaultMeta] = useState<VaultMeta | null>(() => loadVaultMeta());
  const [unlockedPasscode, setUnlockedPasscode] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);

  const [state, setState] = useState<VoyageState>(() => createEmptyState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const [mode, setMode] = useState<MapMode>('london');
  const [londonCategory, setLondonCategory] = useState<'all' | LondonCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flyTarget, setFlyTarget] = useState<FlyTarget | null>(null);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);

  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const syncClientRef = useRef<RealtimeSyncClient | null>(null);
  const noteDebounceRef = useRef<number | null>(null);

  const pushToast = useCallback((toast: ToastItem) => {
    setToasts((prev) => [toast, ...prev].slice(0, 3));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 4500);
  }, []);

  // Seamless password-free boot: accept invite link or auto-open saved / fresh room directly
  useEffect(() => {
    const init = async () => {
      const parsedInvite = parseInviteFromLocation();
      const existingMeta = loadVaultMeta();

      if (parsedInvite) {
        const salt = parsedInvite.s;
        const pass = parsedInvite.p || OPEN_ACCESS_KEY;
        const firebaseConfig =
          parsedInvite.fb ?? existingMeta?.firebaseConfig ?? DEFAULT_FIREBASE_CONFIG;
        const actor: Actor = parsedInvite.a || existingMeta?.actor || 'kaori';

        let initialState = createEmptyState();
        try {
          const roomId = await deriveRoomId(pass, salt);
          const env = loadLocalEnvelope(roomId);
          if (env) {
            const dec = await decryptPayload<VoyageState>(env, pass, salt);
            initialState = normalizeVoyageState(dec);
          }
        } catch {
          // Ignore decrypt errors on mismatched cached envelope
        }

        if (existingMeta?.roomSalt && existingMeta.roomSalt !== salt) {
          const prevCandidates = [
            loadSavedPasscode(false),
            loadSavedPasscode(true),
            OPEN_ACCESS_KEY,
          ].filter((v): v is string => Boolean(v));
          for (const prevPass of prevCandidates) {
            try {
              const prevRoomId = await deriveRoomId(prevPass, existingMeta.roomSalt);
              const prevEnv = loadLocalEnvelope(prevRoomId);
              if (prevEnv) {
                const prevDec = await decryptPayload<VoyageState>(
                  prevEnv,
                  prevPass,
                  existingMeta.roomSalt
                );
                initialState = mergeStates(prevDec, initialState);
                break;
              }
            } catch {
              // Try next candidate
            }
          }
        }

        const nextMeta: VaultMeta = {
          roomSalt: salt,
          actor,
          requireLockEachOpen: false,
          firebaseConfig,
          firebaseMigrated: true,
        };
        saveVaultMeta(nextMeta);
        saveSessionPasscode(pass, false);
        setVaultMeta(nextMeta);
        setState(initialState);
        setUnlockedPasscode(pass);
        setBooting(false);
        pushToast({
          id: `invite-${Date.now()}`,
          title: '✨ 招待リンクから2人の旅マップに参加しました！',
          tone: 'info',
        });
        return;
      }

      const shouldAutoConnect =
        !existingMeta ||
        (!existingMeta.firebaseMigrated &&
          (!existingMeta.firebaseConfig ||
            existingMeta.firebaseConfig.databaseURL === DEFAULT_FIREBASE_CONFIG.databaseURL));

      if (shouldAutoConnect) {
        const salt = DEFAULT_SHARED_ROOM_SALT;
        const activePass = OPEN_ACCESS_KEY;
        const firebaseConfig = DEFAULT_FIREBASE_CONFIG;
        let loadedState = createEmptyState();

        try {
          const roomId = await deriveRoomId(activePass, salt);
          const env = loadLocalEnvelope(roomId);
          if (env) {
            const dec = await decryptPayload<VoyageState>(env, activePass, salt);
            loadedState = normalizeVoyageState(dec);
          }
        } catch {
          loadedState = createEmptyState();
        }

        if (existingMeta?.roomSalt && existingMeta.roomSalt !== salt) {
          const prevCandidates = [
            loadSavedPasscode(false),
            loadSavedPasscode(true),
            OPEN_ACCESS_KEY,
          ].filter((v): v is string => Boolean(v));
          for (const prevPass of prevCandidates) {
            try {
              const prevRoomId = await deriveRoomId(prevPass, existingMeta.roomSalt);
              const prevEnv = loadLocalEnvelope(prevRoomId);
              if (prevEnv) {
                const prevDec = await decryptPayload<VoyageState>(
                  prevEnv,
                  prevPass,
                  existingMeta.roomSalt
                );
                loadedState = mergeStates(prevDec, loadedState);
                break;
              }
            } catch {
              // Try next candidate
            }
          }
        }

        const nextMeta: VaultMeta = {
          roomSalt: salt,
          actor: existingMeta?.actor || 'me',
          requireLockEachOpen: false,
          firebaseConfig,
          firebaseMigrated: true,
        };
        saveVaultMeta(nextMeta);
        saveSessionPasscode(activePass, false);
        setVaultMeta(nextMeta);
        setState(loadedState);
        setUnlockedPasscode(activePass);
        setBooting(false);
        return;
      }

      const salt = existingMeta.roomSalt || ensureRoomSalt();
      const candidatePass = loadSavedPasscode(false) || loadSavedPasscode(true) || OPEN_ACCESS_KEY;
      let activePass = candidatePass;
      let loadedState = createEmptyState();

      try {
        const roomId = await deriveRoomId(activePass, salt);
        const env = loadLocalEnvelope(roomId);
        if (env) {
          const dec = await decryptPayload<VoyageState>(env, activePass, salt);
          loadedState = normalizeVoyageState(dec);
        }
      } catch {
        activePass = OPEN_ACCESS_KEY;
        try {
          const fallbackRoomId = await deriveRoomId(activePass, salt);
          const env = loadLocalEnvelope(fallbackRoomId);
          if (env) {
            const dec = await decryptPayload<VoyageState>(env, activePass, salt);
            loadedState = normalizeVoyageState(dec);
          }
        } catch {
          loadedState = createEmptyState();
        }
      }

      const nextMeta: VaultMeta = {
        roomSalt: salt,
        actor: existingMeta.actor || 'me',
        requireLockEachOpen: false,
        firebaseConfig: existingMeta.firebaseConfig ?? null,
        firebaseMigrated: true,
      };
      saveVaultMeta(nextMeta);
      saveSessionPasscode(activePass, false);
      setVaultMeta(nextMeta);
      setState(loadedState);
      setUnlockedPasscode(activePass);
      setBooting(false);
    };
    init();
  }, [pushToast]);

  // Start / restart RealtimeSyncClient when booted
  useEffect(() => {
    if (!unlockedPasscode || !vaultMeta) return;

    const client = new RealtimeSyncClient({
      onRemoteState: (remote, source) => {
        const prev = stateRef.current;

        if (source === 'firebase-init') {
          if (!remote) {
            if (Object.keys(prev.records).length > 0) {
              client.pushState(prev).catch(() => {});
            }
            return;
          }
          const merged = mergeStates(prev, remote);
          setState(merged);
          const hasLocalAdditions =
            Object.entries(merged.records).some(([id, rec]) => {
              const rRec = remote.records?.[id];
              return !rRec || (rec.updatedAt || 0) > (rRec.updatedAt || 0);
            }) ||
            merged.profile.kaoriName !== remote.profile?.kaoriName ||
            merged.profile.meName !== remote.profile?.meName;
          if (hasLocalAdditions) {
            client.pushState(merged).catch(() => {});
          }
          if (Object.keys(prev.records).length === 0 && Object.keys(merged.records).length > 0) {
            pushToast({
              id: `sync-init-${Date.now()}`,
              title: '☁️ クラウドから旅の記録を同期しました',
              tone: 'info',
            });
          }
          return;
        }

        if (!remote) return;
        const merged = mergeStates(prev, remote);
        const events = diffRemoteEvents(prev, merged, merged.profile);
        setState(merged);
        if (events.length > 0) {
          events.forEach((ev) => {
            if (ev.tone === 'both') fireCelebrationConfetti();
            pushToast(ev);
          });
        }
      },
      onStatusChange: (status, errMsg) => {
        setSyncStatus(status);
        setSyncError(errMsg || null);
      },
      onPartnerPresence: (online) => {
        setPartnerOnline(online);
      },
    });

    syncClientRef.current = client;
    client.start({
      passcode: unlockedPasscode,
      salt: vaultMeta.roomSalt,
      actor: vaultMeta.actor,
      firebaseConfig: vaultMeta.firebaseConfig,
    });

    return () => {
      client.stop();
      syncClientRef.current = null;
    };
  }, [
    unlockedPasscode,
    vaultMeta?.roomSalt,
    vaultMeta?.actor,
    vaultMeta?.firebaseConfig,
    pushToast,
  ]);

  const commitState = useCallback((updater: (prev: VoyageState) => VoyageState, immediate = true) => {
    setState((prev) => {
      const next = updater(prev);
      if (immediate) {
        syncClientRef.current?.pushState(next).catch(() => {});
      } else {
        if (noteDebounceRef.current) clearTimeout(noteDebounceRef.current);
        noteDebounceRef.current = window.setTimeout(() => {
          syncClientRef.current?.pushState(stateRef.current).catch(() => {});
        }, 400);
      }
      return next;
    });
  }, []);

  const handleToggleVisit = useCallback(
    (id: string, who: Actor) => {
      const prevRec = stateRef.current.records[id];
      const wasBoth = Boolean(prevRec?.kaori && prevRec?.me);
      const nextVal = !prevRec?.[who];

      commitState((prev) => {
        const cur = prev.records[id] || { updatedAt: 0 };
        const updated = {
          ...cur,
          [who]: nextVal,
          updatedAt: Date.now(),
        };
        return {
          ...prev,
          records: { ...prev.records, [id]: updated },
        };
      });

      const willBeBoth =
        who === 'kaori'
          ? Boolean(nextVal && prevRec?.me)
          : Boolean(prevRec?.kaori && nextVal);

      if (!wasBoth && willBeBoth) {
        fireCelebrationConfetti();
        pushToast({
          id: `both-${id}-${Date.now()}`,
          title: `🟣「${getPlaceLabel(id)}」を2人で制覇！`,
          body: '地図が鮮やかなパープルに塗られました',
          tone: 'both',
        });
      }
    },
    [commitState, pushToast]
  );

  const handleToggleFlag = useCallback(
    (id: string, who: Actor) => {
      const field = who === 'kaori' ? 'kaoriFlag' : 'meFlag';
      const otherField = who === 'kaori' ? 'meFlag' : 'kaoriFlag';
      const prevRec = stateRef.current.records[id];
      const nextVal = !prevRec?.[field];

      commitState((prev) => {
        const cur = prev.records[id] || { updatedAt: 0 };
        return {
          ...prev,
          records: {
            ...prev.records,
            [id]: { ...cur, [field]: nextVal, updatedAt: Date.now() },
          },
        };
      });

      if (nextVal && prevRec?.[otherField]) {
        pushToast({
          id: `mflag-${id}-${Date.now()}`,
          title: `✨「${getPlaceLabel(id)}」で2人の行きたい旗が一致！`,
          body: '次の旅行プランの有力候補にどうぞ',
          tone: 'flag',
        });
      }
    },
    [commitState, pushToast]
  );

  const handleUpdateNote = useCallback(
    (id: string, memo: string, date: string) => {
      commitState(
        (prev) => {
          const cur = prev.records[id] || { updatedAt: 0 };
          return {
            ...prev,
            records: {
              ...prev.records,
              [id]: { ...cur, memo, date, updatedAt: Date.now() },
            },
          };
        },
        false
      );
    },
    [commitState]
  );

  const selectAndFly = useCallback(
    (id: string, targetMode?: MapMode) => {
      const m = targetMode || mode;
      setSelectedId(id);
      const coords = getCoordinatesForId(m, id);
      if (coords) {
        setFlyTarget({ lng: coords[0], lat: coords[1], nonce: Date.now() });
      }
    },
    [mode]
  );

  const selectOnMap = useCallback(
    (id: string) => {
      setSelectedId(id);
      const coords = getCoordinatesForId(mode, id);
      if (coords) {
        setFlyTarget({
          lng: coords[0],
          lat: coords[1],
          preserveZoom: true,
          onlyPanIfCovered: true,
          nonce: Date.now(),
        });
      }
    },
    [mode]
  );

  const handleGacha = useCallback(() => {
    const poolIds =
      mode === 'london'
        ? LONDON_LANDMARKS.map((l) => l.id)
        : mode === 'japan'
          ? JAPAN_PREFECTURES.map((p) => p.id)
          : mode === 'europe'
            ? EUROPE_CITIES.map((c) => c.id)
            : Object.keys(WORLD_COUNTRY_BY_ID);

    const safePool = poolIds.filter((id) => getTravelAdvisory(id)?.level !== 'high');
    const activePool = safePool.length > 0 ? safePool : poolIds;

    // Prefer mutually-flagged unvisited first, then any unvisited, then any
    const mutualUnvisited = activePool.filter((id) => {
      const r = state.records[id];
      return r?.kaoriFlag && r?.meFlag && !(r.kaori && r.me);
    });
    const unvisited = activePool.filter((id) => {
      const r = state.records[id];
      return !r?.kaori || !r?.me;
    });

    const candidates =
      mutualUnvisited.length > 0
        ? mutualUnvisited
        : unvisited.length > 0
          ? unvisited
          : activePool;

    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    selectAndFly(picked);
    pushToast({
      id: `gacha-${Date.now()}`,
      title: `🎲 次の旅ガチャ：「${getPlaceLabel(picked)}」`,
      body:
        mutualUnvisited.length > 0
          ? '2人の行きたい旗が立っている場所から選出！'
          : 'まだ2人で制覇していない候補地へご案内！',
      tone: 'flag',
    });
  }, [mode, state.records, selectAndFly, pushToast]);

  const selectedDestination: AnyDestination | null = useMemo(() => {
    if (!selectedId) return null;
    if (mode === 'london') {
      const item = LONDON_LANDMARKS.find((l) => l.id === selectedId);
      return item ? { mode: 'london', item } : null;
    }
    if (mode === 'japan') {
      const item = JAPAN_PREFECTURE_BY_ID[selectedId];
      return item ? { mode: 'japan', item } : null;
    }
    if (mode === 'europe') {
      const item = EUROPE_CITIES.find((c) => c.id === selectedId);
      return item ? { mode: 'europe', item } : null;
    }
    const item = WORLD_COUNTRY_BY_ID[selectedId];
    return item ? { mode: 'world', item } : null;
  }, [mode, selectedId]);

  const londonStats = useMemo(() => computeModeStats('london', state.records), [state.records]);
  const japanStats = useMemo(() => computeModeStats('japan', state.records), [state.records]);
  const europeStats = useMemo(() => computeModeStats('europe', state.records), [state.records]);
  const worldStats = useMemo(() => computeModeStats('world', state.records), [state.records]);
  const activeStats =
    mode === 'london'
      ? londonStats
      : mode === 'japan'
        ? japanStats
        : mode === 'europe'
          ? europeStats
          : worldStats;
  const boroughStats = useMemo(
    () => computeLondonBoroughStats(state.records),
    [state.records]
  );

  const coupleTitle = getCoupleTitle(
    londonStats.bothCount + japanStats.bothCount + europeStats.bothCount + worldStats.bothCount,
    londonStats.eitherCount +
      japanStats.eitherCount +
      europeStats.eitherCount +
      worldStats.eitherCount
  );

  if (booting || !unlockedPasscode || !vaultMeta) {
    return <div className="atlas-shell" />;
  }

  const switchMode = (next: MapMode) => {
    setMode(next);
    setSelectedId(null);
    setFlyTarget(null);
  };

  return (
    <div className="atlas-shell">
      {/* Unified Top Floating Stack */}
      <div className="hud-top-stack">
        <header className="top-bar">
          <div className="brand-pill">
            <img className="brand-mini-icon" src="./icon-192.png" alt="Voyage Atlas" />
            <div className="brand-title-col">
              <span className="brand-name">Voyage Atlas</span>
              <span className="brand-sub">{coupleTitle}</span>
            </div>
          </div>

          <nav className="mode-tabs" aria-label="地図の切り替え">
            <button
              type="button"
              className={`mode-tab ${mode === 'london' ? 'active' : ''}`}
              onClick={() => switchMode('london')}
            >
              <Landmark size={15} />
              ロンドン
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'japan' ? 'active' : ''}`}
              onClick={() => switchMode('japan')}
            >
              <Compass size={15} />
              日本
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'europe' ? 'active' : ''}`}
              onClick={() => switchMode('europe')}
            >
              <Map size={15} />
              ヨーロッパ
            </button>
            <button
              type="button"
              className={`mode-tab ${mode === 'world' ? 'active' : ''}`}
              onClick={() => switchMode('world')}
            >
              <Globe size={15} />
              世界
            </button>
          </nav>

          <div className="top-actions">
            <button
              type="button"
              className="icon-pill-btn"
              aria-label="スポットを探す"
              onClick={() => setExploreOpen(true)}
            >
              <Search size={16} />
              <span className="hide-mobile">探す</span>
            </button>

            <button
              type="button"
              className="icon-pill-btn"
              aria-label="共有と同期設定"
              onClick={() => setSyncModalOpen(true)}
            >
              <span className={`sync-dot ${syncStatus}`} />
              <Share2 size={15} />
              <span className="hide-mobile">
                {partnerOnline ? '共有中' : syncStatus === 'live' ? '同期ON' : '共有'}
              </span>
            </button>
          </div>
        </header>

        {/* Progress HUD Strip */}
        <div className="stats-hud">
          <span className="stat-chip">
            攻略{' '}
            <strong>
              {activeStats.eitherCount}/{activeStats.total}
            </strong>{' '}
            ({activeStats.percent}%)
          </span>
          <span className="stat-chip">
            <span className="dot-b" />
            2人 <strong>{activeStats.bothCount}</strong>
          </span>
          <span className="stat-chip">
            <span className="dot-k" />
            {state.profile.kaoriName} <strong>{activeStats.kaoriCount}</strong>
          </span>
          <span className="stat-chip">
            <span className="dot-m" />
            {state.profile.meName} <strong>{activeStats.meCount}</strong>
          </span>
          {activeStats.flaggedCount > 0 && (
            <span className="stat-chip">
              🚩 <strong>{activeStats.flaggedCount}</strong>
            </span>
          )}
        </div>

        {/* London Category Chips */}
        {mode === 'london' && (
          <div className="london-cat-strip">
            {(
              [
                ['all', 'すべて'],
                ['icon', '名所'],
                ['museum', '文化・美術'],
                ['market', '市場・食'],
                ['vibe', '街歩き'],
                ['park', '公園・郊外'],
              ] as Array<['all' | LondonCategory, string]>
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                className={`cat-chip ${londonCategory === cat ? 'active' : ''}`}
                onClick={() => setLondonCategory(cat)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Interactive SVG Map */}
      <InteractiveMap
        mode={mode}
        londonCategory={londonCategory}
        records={state.records}
        profile={state.profile}
        boroughStats={boroughStats}
        selectedId={selectedId}
        flyTarget={flyTarget}
        onSelectPlace={(id) => selectOnMap(id)}
        onGacha={handleGacha}
      />

      {/* Destination Info & Conquest Sheet */}
      <DestinationSheet
        destination={selectedDestination}
        record={selectedId ? state.records[selectedId] : undefined}
        profile={state.profile}
        boroughStats={boroughStats}
        onClose={() => setSelectedId(null)}
        onToggleVisit={handleToggleVisit}
        onToggleFlag={handleToggleFlag}
        onUpdateNote={handleUpdateNote}
      />

      {/* Search & Filter Directory */}
      <ExploreDrawer
        open={exploreOpen}
        mode={mode}
        records={state.records}
        profile={state.profile}
        onClose={() => setExploreOpen(false)}
        onPickPlace={(id) => selectAndFly(id)}
      />

      {/* Real-time Sync & Invite Modal */}
      <SyncModal
        open={syncModalOpen}
        syncStatus={syncStatus}
        syncError={syncError}
        partnerOnline={partnerOnline}
        actor={vaultMeta.actor}
        profile={state.profile}
        roomSalt={vaultMeta.roomSalt}
        passcode={unlockedPasscode}
        firebaseConfig={vaultMeta.firebaseConfig || null}
        state={state}
        onClose={() => setSyncModalOpen(false)}
        onSaveFirebaseConfig={(cfg: FirebaseConfigData | null) => {
          const updated: VaultMeta = {
            ...vaultMeta,
            firebaseConfig: cfg,
            firebaseMigrated: true,
          };
          saveVaultMeta(updated);
          setVaultMeta(updated);
        }}
        onUpdateProfile={(newProfile: ProfileSettings) => {
          commitState((prev) => ({ ...prev, profile: newProfile }));
          pushToast({
            id: `prof-${Date.now()}`,
            title: '表示名を更新しました',
            tone: 'info',
          });
        }}
        onChangeActor={(nextActor: Actor) => {
          const updated: VaultMeta = { ...vaultMeta, actor: nextActor };
          saveVaultMeta(updated);
          setVaultMeta(updated);
        }}
        onLoadSampleData={() => {
          const sample = createSampleState();
          commitState((prev) => ({
            profile: prev.profile,
            records: { ...sample.records, ...prev.records },
          }));
          setSyncModalOpen(false);
          pushToast({
            id: `sample-${Date.now()}`,
            title: '✨ サンプル旅データを読み込みました',
            tone: 'info',
          });
        }}
        onResetAllData={() => {
          commitState((prev) => ({ ...prev, records: {} }));
          setSelectedId(null);
          setSyncModalOpen(false);
          pushToast({
            id: `reset-${Date.now()}`,
            title: '記録をすべてリセットしました',
            tone: 'info',
          });
        }}
        onImportState={(imported: VoyageState) => {
          commitState((prev) => mergeStates(prev, imported));
          setSyncModalOpen(false);
          pushToast({
            id: `import-${Date.now()}`,
            title: 'JSONバックアップを取り込みました',
            tone: 'info',
          });
        }}
      />

      {/* Real-time Toasts */}
      <ToastBanner
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
};

export default App;
