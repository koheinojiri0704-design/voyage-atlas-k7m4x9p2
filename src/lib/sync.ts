import { initializeApp, deleteApp, FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  getDatabase,
  ref,
  onValue,
  set,
  onDisconnect,
  Database,
  Unsubscribe,
} from 'firebase/database';
import {
  Actor,
  FirebaseConfigData,
  PlaceRecord,
  ProfileSettings,
  ToastItem,
  VoyageState,
} from '../data/types';
import { LONDON_LANDMARKS } from '../data/londonLandmarks';
import { EUROPE_CITIES } from '../data/europeCities';
import { WORLD_COUNTRY_BY_ID } from '../data/worldCountries';
import {
  decryptPayload,
  deriveRoomId,
  encodeUtf8Base64Url,
  decodeUtf8Base64Url,
  EncryptedEnvelope,
  encryptPayload,
  generateSalt,
  isEncryptedEnvelope,
} from './crypto';

export interface VaultMeta {
  roomSalt: string;
  actor: Actor;
  requireLockEachOpen: boolean;
  firebaseConfig?: FirebaseConfigData | null;
}

export interface InvitePayload {
  v: 1;
  s: string; // roomSalt
  fb?: FirebaseConfigData;
  p?: string; // optional passcode for 1-tap mode
}

export type SyncStatus = 'local' | 'connecting' | 'live' | 'error';

export const DEFAULT_PROFILE: ProfileSettings = {
  kaoriName: '香織',
  meName: '航平',
};

export function normalizeProfile(profile?: Partial<ProfileSettings> | null): ProfileSettings {
  const rawMe = profile?.meName?.trim();
  return {
    kaoriName: profile?.kaoriName?.trim() || DEFAULT_PROFILE.kaoriName,
    meName: !rawMe || rawMe === '僕' ? DEFAULT_PROFILE.meName : rawMe,
  };
}

const VAULT_META_KEY = 'va_vault_meta_v1';
const SESSION_PASS_KEY = 'va_session_pass_v1';
const CIPHER_PREFIX = 'va_cipher_v1_';
const BC_NAME = 'voyage-atlas-live-v1';
export const OPEN_ACCESS_KEY = 'voyage-atlas-open-k7m4x9p2';

export function createEmptyState(): VoyageState {
  return {
    records: {},
    profile: { ...DEFAULT_PROFILE },
  };
}

export function createSampleState(): VoyageState {
  const now = Date.now();
  return {
    profile: { ...DEFAULT_PROFILE },
    records: {
      // London samples (Red, Blue, Purple, Flags)
      'ldn-big-ben': { kaori: true, me: true, memo: '夕暮れのウェストミンスター橋から見た黄金のビッグ・ベン！', date: '2026-05', updatedAt: now - 10000 },
      'ldn-tower-bridge': { me: true, kaoriFlag: true, memo: '今度は2人でガラスの空中歩道を渡ろう', updatedAt: now - 9000 },
      'ldn-borough-market': { kaori: true, me: true, memo: 'トリュフチーズトースティ＆Monmouth Coffee最高だった', date: '2026-05', updatedAt: now - 8500 },
      'ldn-british-museum': { kaori: true, me: true, updatedAt: now - 8000 },
      'ldn-columbia-road': { kaori: true, meFlag: true, updatedAt: now - 7500 },
      'ldn-sky-garden': { kaoriFlag: true, meFlag: true, memo: '次の晴れの日曜の朝イチ予約チャレンジ！', updatedAt: now - 7000 },
      'ldn-kew-gardens': { me: true, updatedAt: now - 6500 },
      'ldn-greenwich': { kaori: true, me: true, memo: '本初子午線を2人でまたいで記念写真', updatedAt: now - 6000 },
      'ldn-portobello': { kaori: true, updatedAt: now - 5500 },

      // Europe fine-grained samples
      'eu-london': { kaori: true, me: true, updatedAt: now - 5000 },
      'eu-paris': { kaori: true, me: true, memo: 'ユーロスター週末旅！マレ地区のビストロとエッフェル塔', date: '2026-06', updatedAt: now - 4800 },
      'eu-saint-malo': { kaoriFlag: true, meFlag: true, memo: '城壁の海の街とガレットを食べに！', updatedAt: now - 4700 },
      'eu-rome': { kaori: true, meFlag: true, memo: '次は秋のローマ＆バチカンへ2人で', updatedAt: now - 4500 },
      'eu-barcelona': { me: true, kaoriFlag: true, updatedAt: now - 4000 },
      'eu-san-sebastian': { kaoriFlag: true, meFlag: true, memo: 'ピンチョス＆バスクチーズケーキ梯子旅！', updatedAt: now - 3800 },
      'eu-seville': { kaori: true, updatedAt: now - 3700 },
      'eu-amsterdam': { kaori: true, me: true, updatedAt: now - 3500 },
      'eu-utrecht': { me: true, updatedAt: now - 3400 },
      'eu-plitvice': { kaoriFlag: true, meFlag: true, memo: '朝7時の木道ウォーキング憧れ！', updatedAt: now - 3200 },
      'eu-santorini': { kaoriFlag: true, meFlag: true, memo: '絶対イアの断崖ホテルから夕日を一緒に見たい！', updatedAt: now - 3000 },
      'eu-lake-district': { me: true, kaoriFlag: true, updatedAt: now - 2700 },
      'eu-reykjavik': { kaoriFlag: true, meFlag: true, memo: '冬のオーロラ＆ブルーラグーン計画', updatedAt: now - 2500 },
      'eu-dubrovnik': { kaoriFlag: true, updatedAt: now - 2000 },

      // World + US States samples
      '392': { kaori: true, me: true, updatedAt: now - 1500 },
      '826': { kaori: true, me: true, updatedAt: now - 1400 },
      '250': { kaori: true, me: true, updatedAt: now - 1300 },
      '528': { kaori: true, me: true, updatedAt: now - 1200 },
      '380': { kaori: true, updatedAt: now - 1100 },
      '724': { me: true, updatedAt: now - 1000 },
      '410': { kaori: true, me: true, updatedAt: now - 900 },
      '158': { kaori: true, me: true, updatedAt: now - 800 },
      '764': { me: true, updatedAt: now - 700 },
      'us-NY': { kaori: true, me: true, memo: 'クリスマスのニューヨークとブルックリン橋！', updatedAt: now - 620 },
      'us-CA': { me: true, kaoriFlag: true, updatedAt: now - 600 },
      'us-HI': { kaoriFlag: true, meFlag: true, updatedAt: now - 580 },
      '300': { kaoriFlag: true, meFlag: true, updatedAt: now - 500 },
      '352': { kaoriFlag: true, meFlag: true, updatedAt: now - 400 },
    },
  };
}

export function getPlaceLabel(id: string): string {
  const ldn = LONDON_LANDMARKS.find((l) => l.id === id);
  if (ldn) return ldn.nameJa;
  const eu = EUROPE_CITIES.find((c) => c.id === id);
  if (eu) return eu.cityJa;
  const w = WORLD_COUNTRY_BY_ID[id];
  if (w) return `${w.flag} ${w.nameJa}`;
  return id;
}

export function mergeStates(local: VoyageState, remote: VoyageState): VoyageState {
  const mergedRecords: Record<string, PlaceRecord> = { ...local.records };
  for (const [id, rRec] of Object.entries(remote.records || {})) {
    const lRec = mergedRecords[id];
    if (!lRec || (rRec.updatedAt || 0) > (lRec.updatedAt || 0)) {
      mergedRecords[id] = rRec;
    }
  }

  const profile = normalizeProfile({
    kaoriName: remote.profile?.kaoriName || local.profile?.kaoriName,
    meName:
      remote.profile?.meName && remote.profile.meName !== '僕'
        ? remote.profile.meName
        : local.profile?.meName,
  });

  return { records: mergedRecords, profile };
}

export function diffRemoteEvents(
  prev: VoyageState,
  next: VoyageState,
  profile: ProfileSettings
): ToastItem[] {
  const events: ToastItem[] = [];
  const allIds = new Set([...Object.keys(prev.records), ...Object.keys(next.records)]);

  for (const id of allIds) {
    const p = prev.records[id] || { updatedAt: 0 };
    const n = next.records[id] || { updatedAt: 0 };
    if ((n.updatedAt || 0) <= (p.updatedAt || 0)) continue;

    const label = getPlaceLabel(id);
    const wasBoth = Boolean(p.kaori && p.me);
    const isBoth = Boolean(n.kaori && n.me);

    if (!wasBoth && isBoth) {
      events.push({
        id: `${id}-both-${n.updatedAt}`,
        title: `🟣「${label}」を2人で制覇！`,
        body: `${profile.kaoriName}＆${profile.meName}の足跡が重なりました`,
        tone: 'both',
      });
      continue;
    }

    if (!p.kaori && n.kaori) {
      events.push({
        id: `${id}-k-${n.updatedAt}`,
        title: `🔴 ${profile.kaoriName}が「${label}」を制覇！`,
        tone: 'kaori',
      });
    } else if (!p.me && n.me) {
      events.push({
        id: `${id}-m-${n.updatedAt}`,
        title: `🔵 ${profile.meName}が「${label}」を制覇！`,
        tone: 'me',
      });
    } else if (!p.kaoriFlag && n.kaoriFlag) {
      events.push({
        id: `${id}-kf-${n.updatedAt}`,
        title: `🚩 ${profile.kaoriName}が「${label}」に行きたい旗！`,
        tone: 'flag',
      });
    } else if (!p.meFlag && n.meFlag) {
      events.push({
        id: `${id}-mf-${n.updatedAt}`,
        title: `🚩 ${profile.meName}が「${label}」に行きたい旗！`,
        tone: 'flag',
      });
    }
  }

  return events.slice(0, 3);
}

export function loadVaultMeta(): VaultMeta | null {
  try {
    const raw = localStorage.getItem(VAULT_META_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as VaultMeta;
  } catch {
    return null;
  }
}

export function saveVaultMeta(meta: VaultMeta): void {
  localStorage.setItem(VAULT_META_KEY, JSON.stringify(meta));
}

export function loadSavedPasscode(requireLockEachOpen: boolean): string | null {
  try {
    if (requireLockEachOpen) {
      return sessionStorage.getItem(SESSION_PASS_KEY);
    }
    return localStorage.getItem(SESSION_PASS_KEY);
  } catch {
    return null;
  }
}

export function saveSessionPasscode(passcode: string, requireLockEachOpen: boolean): void {
  try {
    sessionStorage.setItem(SESSION_PASS_KEY, passcode);
    if (requireLockEachOpen) {
      localStorage.removeItem(SESSION_PASS_KEY);
    } else {
      localStorage.setItem(SESSION_PASS_KEY, passcode);
    }
  } catch {
    // Ignore storage quota issues
  }
}

export function clearSessionPasscode(): void {
  try {
    sessionStorage.removeItem(SESSION_PASS_KEY);
    localStorage.removeItem(SESSION_PASS_KEY);
  } catch {
    // Ignore
  }
}

export function loadLocalEnvelope(roomId: string): EncryptedEnvelope | null {
  try {
    const raw = localStorage.getItem(`${CIPHER_PREFIX}${roomId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isEncryptedEnvelope(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLocalEnvelope(roomId: string, envelope: EncryptedEnvelope): void {
  try {
    localStorage.setItem(`${CIPHER_PREFIX}${roomId}`, JSON.stringify(envelope));
  } catch {
    // Ignore
  }
}

export function parseInviteFromLocation(): InvitePayload | null {
  try {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#invite=')) return null;
    const raw = hash.slice('#invite='.length);
    if (!raw) return null;
    const jsonStr = decodeUtf8Base64Url(raw);
    const parsed = JSON.parse(jsonStr) as InvitePayload;
    if (!parsed || parsed.v !== 1 || typeof parsed.s !== 'string') return null;

    // Immediately scrub secret fragment from address bar & history
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return parsed;
  } catch {
    return null;
  }
}

export function buildInviteUrl(params: {
  roomSalt: string;
  firebaseConfig?: FirebaseConfigData | null;
  passcode?: string;
  includePasscode: boolean;
}): string {
  const payload: InvitePayload = {
    v: 1,
    s: params.roomSalt,
  };
  if (params.firebaseConfig) {
    payload.fb = params.firebaseConfig;
  }
  if (params.includePasscode && params.passcode) {
    payload.p = params.passcode;
  }
  const encoded = encodeUtf8Base64Url(JSON.stringify(payload));
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#invite=${encoded}`;
}

export function parseFirebaseConfig(input: string): FirebaseConfigData {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('設定テキストが空です');
  }

  let candidate = trimmed;
  // Extract object block if user pasted the entire JS snippet
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidate = candidate.slice(firstBrace, lastBrace + 1);
  }

  // Strip JS line comments
  candidate = candidate.replace(/^\s*\/\/.*$/gm, '');

  // Try direct JSON parse first
  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = JSON.parse(candidate);
  } catch {
    // Normalize JS object literal -> valid JSON
    const jsonLike = candidate
      .replace(/(['"])?([a-zA-Z0-9_]+)\1\s*:/g, '"$2":')
      .replace(/'([^'\\]*(\\.[^'\\]*)*)'/g, '"$1"')
      .replace(/,\s*([}\]])/g, '$1');
    parsed = JSON.parse(jsonLike);
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('オブジェクト形式を解析できませんでした');
  }

  const apiKey = String(parsed.apiKey || '').trim();
  const databaseURL = String(parsed.databaseURL || '').trim();
  const projectId = String(parsed.projectId || '').trim();

  if (!apiKey || !projectId) {
    throw new Error('apiKey と projectId が見つかりません');
  }
  if (!databaseURL) {
    throw new Error(
      'databaseURL が見つかりません。Firebase Console で Realtime Database を有効化した後の設定を貼り付けてください'
    );
  }

  return {
    apiKey,
    authDomain: parsed.authDomain ? String(parsed.authDomain) : undefined,
    databaseURL,
    projectId,
    storageBucket: parsed.storageBucket ? String(parsed.storageBucket) : undefined,
    messagingSenderId: parsed.messagingSenderId ? String(parsed.messagingSenderId) : undefined,
    appId: parsed.appId ? String(parsed.appId) : undefined,
  };
}

export function getSuggestedFirebaseRules(): string {
  return JSON.stringify(
    {
      rules: {
        '.read': false,
        '.write': false,
        rooms: {
          $roomId: {
            state: {
              '.read': true,
              '.write': true,
            },
            presence: {
              '.read': true,
              '.write': true,
            },
          },
        },
      },
    },
    null,
    2
  );
}

export class RealtimeSyncClient {
  private app: FirebaseApp | null = null;
  private db: Database | null = null;
  private unsubState: Unsubscribe | null = null;
  private unsubPresence: Unsubscribe | null = null;
  private bc: BroadcastChannel | null = null;
  private heartbeatTimer: number | null = null;
  private roomId = '';
  private passcode = '';
  private salt = '';
  private actor: Actor = 'me';
  private lastWrittenUpdatedAt = 0;

  constructor(
    private callbacks: {
      onRemoteState: (remote: VoyageState, source: 'firebase' | 'broadcast') => void;
      onStatusChange: (status: SyncStatus, errorMessage?: string) => void;
      onPartnerPresence: (online: boolean) => void;
    }
  ) {}

  async start(params: {
    passcode: string;
    salt: string;
    actor: Actor;
    firebaseConfig?: FirebaseConfigData | null;
  }): Promise<string> {
    this.stop();

    this.passcode = params.passcode;
    this.salt = params.salt;
    this.actor = params.actor;
    this.roomId = await deriveRoomId(params.passcode, params.salt);

    // 1. Setup local BroadcastChannel for instant multi-tab sync
    if (typeof BroadcastChannel !== 'undefined') {
      this.bc = new BroadcastChannel(BC_NAME);
      this.bc.onmessage = async (ev) => {
        const msg = ev.data;
        if (!msg || msg.roomId !== this.roomId || !isEncryptedEnvelope(msg.envelope)) return;
        if (msg.envelope.updatedAt <= this.lastWrittenUpdatedAt) return;
        try {
          const decrypted = await decryptPayload<VoyageState>(
            msg.envelope,
            this.passcode,
            this.salt
          );
          saveLocalEnvelope(this.roomId, msg.envelope);
          this.callbacks.onRemoteState(decrypted, 'broadcast');
        } catch {
          // Ignore foreign rooms
        }
      };
    }

    // 2. If no Firebase config, operate in local + BroadcastChannel mode
    if (!params.firebaseConfig) {
      this.callbacks.onStatusChange('local');
      this.callbacks.onPartnerPresence(false);
      return this.roomId;
    }

    // 3. Connect to Firebase Realtime Database
    this.callbacks.onStatusChange('connecting');
    try {
      const appName = `voyage-atlas-${this.roomId.slice(0, 8)}`;
      this.app = initializeApp(params.firebaseConfig, appName);

      // Try silent Anonymous Auth first, gracefully continue if disabled
      try {
        const auth = getAuth(this.app);
        await signInAnonymously(auth);
      } catch {
        // Acceptable when rules allow rooms/$roomId directly
      }

      this.db = getDatabase(this.app);
      const stateRef = ref(this.db, `rooms/${this.roomId}/state`);
      const presenceRoomRef = ref(this.db, `rooms/${this.roomId}/presence`);
      const myPresenceRef = ref(this.db, `rooms/${this.roomId}/presence/${this.actor}`);

      // Register presence with disconnect cleanup
      const writePresence = () => {
        if (!this.db) return;
        set(myPresenceRef, { online: true, ts: Date.now() }).catch(() => {});
      };
      onDisconnect(myPresenceRef).remove().catch(() => {});
      writePresence();
      this.heartbeatTimer = window.setInterval(writePresence, 45_000);

      this.unsubPresence = onValue(presenceRoomRef, (snap) => {
        const val = snap.val() as Record<string, { online?: boolean; ts?: number }> | null;
        const partnerKey: Actor = this.actor === 'me' ? 'kaori' : 'me';
        const partner = val?.[partnerKey];
        const isOnline = Boolean(partner?.online && Date.now() - (partner.ts || 0) < 120_000);
        this.callbacks.onPartnerPresence(isOnline);
      });

      this.unsubState = onValue(
        stateRef,
        async (snap) => {
          this.callbacks.onStatusChange('live');
          const val = snap.val();
          if (!val) return;
          if (!isEncryptedEnvelope(val)) return;
          if (val.updatedAt <= this.lastWrittenUpdatedAt) return;
          try {
            const decrypted = await decryptPayload<VoyageState>(val, this.passcode, this.salt);
            saveLocalEnvelope(this.roomId, val);
            this.callbacks.onRemoteState(decrypted, 'firebase');
          } catch {
            this.callbacks.onStatusChange(
              'error',
              'あいことばが異なるためクラウド上のデータを復号できませんでした'
            );
          }
        },
        (err) => {
          this.callbacks.onStatusChange('error', err.message || 'Firebase接続エラー');
        }
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Firebase初期化エラー';
      this.callbacks.onStatusChange('error', msg);
    }

    return this.roomId;
  }

  async pushState(state: VoyageState): Promise<void> {
    if (!this.roomId || !this.passcode || !this.salt) return;
    const ts = Date.now();
    this.lastWrittenUpdatedAt = ts;
    const envelope = await encryptPayload(state, this.passcode, this.salt, ts);
    saveLocalEnvelope(this.roomId, envelope);

    if (this.bc) {
      this.bc.postMessage({ roomId: this.roomId, envelope });
    }

    if (this.db) {
      const stateRef = ref(this.db, `rooms/${this.roomId}/state`);
      await set(stateRef, envelope);
    }
  }

  stop(): void {
    if (this.heartbeatTimer !== null) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.unsubState) {
      this.unsubState();
      this.unsubState = null;
    }
    if (this.unsubPresence) {
      this.unsubPresence();
      this.unsubPresence = null;
    }
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
    if (this.app) {
      const oldApp = this.app;
      this.app = null;
      this.db = null;
      deleteApp(oldApp).catch(() => {});
    }
  }
}

export function ensureRoomSalt(existing?: string | null): string {
  return existing && existing.length >= 8 ? existing : generateSalt(12);
}
