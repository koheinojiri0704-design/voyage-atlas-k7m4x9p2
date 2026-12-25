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
import { JAPAN_PREFECTURE_BY_ID } from '../data/japanPrefectures';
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
  firebaseMigrated?: boolean;
}

export interface InvitePayload {
  v: 1;
  s: string; // roomSalt
  fb?: FirebaseConfigData;
  p?: string; // optional passcode for 1-tap mode
  a?: Actor; // preferred actor for the recipient device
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
export const DEFAULT_FIREBASE_CONFIG: FirebaseConfigData = {
  databaseURL: 'https://travel-map-fe2de-default-rtdb.firebaseio.com',
};
export const DEFAULT_SHARED_ROOM_SALT = 'kaori-kohei-atlas-fe2de-v1';

export const LEGACY_WORLD_ID_MAP: Record<string, string> = {
  'jp-tohoku': 'jp-miyagi',
  'jp-kanto': 'jp-tokyo',
  'jp-chubu': 'jp-aichi',
  'jp-kansai': 'jp-kyoto',
  'jp-chugoku-shikoku': 'jp-hiroshima',
  'jp-kyushu': 'jp-fukuoka',
  '410': 'kr-seoul',
  '158': 'tw-north',
  '764': 'th-bangkok',
  '704': 'vn-north',
  '360': 'id-bali',
  '458': 'my-kl',
  '608': 'ph-cebu',
  '156': 'cn-shanghai',
  '356': 'in-delhi',
  '036': 'au-nsw',
  '554': 'nz-south',
  '124': 'ca-bc',
  '484': 'mx-cdmx',
  '076': 'br-rio',
  '032': 'ar-buenosaires',
  '604': 'pe-cusco',
  '152': 'cl-santiago',
  '710': 'za-capetown',
  '818': 'eg-cairo',
  '504': 'ma-south',
  '643': 'ru-west',
};

export function normalizeVoyageState(raw: VoyageState): VoyageState {
  const nextRecords: Record<string, PlaceRecord> = {};
  for (const [origId, rec] of Object.entries(raw.records || {})) {
    const id = LEGACY_WORLD_ID_MAP[origId] || origId;
    const prev = nextRecords[id];
    if (!prev) {
      nextRecords[id] = rec;
    } else {
      nextRecords[id] = {
        kaori: prev.kaori || rec.kaori,
        me: prev.me || rec.me,
        kaoriFlag: prev.kaoriFlag || rec.kaoriFlag,
        meFlag: prev.meFlag || rec.meFlag,
        memo: prev.memo || rec.memo,
        date: prev.date || rec.date,
        updatedAt: Math.max(prev.updatedAt || 0, rec.updatedAt || 0),
      };
    }
  }

  // Seed World '392' (Japan) from existing jp-* prefecture visits only when '392' is absent
  if (!nextRecords['392']) {
    let anyJpKaori = false;
    let anyJpMe = false;
    let maxJpUpdated = 0;
    for (const [id, rec] of Object.entries(nextRecords)) {
      if (!id.startsWith('jp-')) continue;
      if (rec.kaori) anyJpKaori = true;
      if (rec.me) anyJpMe = true;
      if (rec.kaori || rec.me) {
        maxJpUpdated = Math.max(maxJpUpdated, rec.updatedAt || 0);
      }
    }
    if (anyJpKaori || anyJpMe) {
      nextRecords['392'] = {
        kaori: anyJpKaori,
        me: anyJpMe,
        updatedAt: maxJpUpdated || Date.now(),
      };
    }
  }

  return {
    records: nextRecords,
    profile: normalizeProfile(raw.profile),
  };
}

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

      // World + Split Regions + Japan Prefectures + US States samples
      '392': { kaori: true, me: true, updatedAt: now - 1510 },
      'jp-tokyo': { kaori: true, me: true, updatedAt: now - 1500 },
      'jp-kyoto': { kaori: true, me: true, updatedAt: now - 1450 },
      '826': { kaori: true, me: true, updatedAt: now - 1400 },
      '250': { kaori: true, me: true, updatedAt: now - 1300 },
      '528': { kaori: true, me: true, updatedAt: now - 1200 },
      '380': { kaori: true, updatedAt: now - 1100 },
      '724': { me: true, updatedAt: now - 1000 },
      'kr-seoul': { kaori: true, me: true, updatedAt: now - 900 },
      'tw-north': { kaori: true, me: true, updatedAt: now - 800 },
      'th-bangkok': { me: true, updatedAt: now - 700 },
      'vn-central': { kaoriFlag: true, meFlag: true, memo: 'ホイアンのランタン夜市とダナン海辺ホテル！', updatedAt: now - 660 },
      'au-nsw': { kaoriFlag: true, updatedAt: now - 640 },
      'cn-shanghai': { meFlag: true, updatedAt: now - 630 },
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
  const jp = JAPAN_PREFECTURE_BY_ID[id];
  if (jp) return `🇯🇵 ${jp.nameJa}`;
  const eu = EUROPE_CITIES.find((c) => c.id === id);
  if (eu) return eu.cityJa;
  const w = WORLD_COUNTRY_BY_ID[id];
  if (w) return `${w.flag} ${w.nameJa}`;
  return id;
}

export function mergeStates(local: VoyageState, remote: VoyageState): VoyageState {
  const normLocal = normalizeVoyageState(local);
  const normRemote = normalizeVoyageState(remote);
  const mergedRecords: Record<string, PlaceRecord> = { ...normLocal.records };
  for (const [id, rRec] of Object.entries(normRemote.records || {})) {
    const lRec = mergedRecords[id];
    if (!lRec || (rRec.updatedAt || 0) > (lRec.updatedAt || 0)) {
      mergedRecords[id] = rRec;
    }
  }

  const profile = normalizeProfile({
    kaoriName: normRemote.profile?.kaoriName || normLocal.profile?.kaoriName,
    meName:
      normRemote.profile?.meName && normRemote.profile.meName !== '僕'
        ? normRemote.profile.meName
        : normLocal.profile?.meName,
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
  actor?: Actor;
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
  if (params.actor) {
    payload.a = params.actor;
  }
  const encoded = encodeUtf8Base64Url(JSON.stringify(payload));
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return `${baseUrl}#invite=${encoded}`;
}

export function parseFirebaseConfig(input: string): FirebaseConfigData {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('Realtime Database の URL または firebaseConfig を貼り付けてください');
  }

  const extractField = (key: string): string | undefined => {
    const m = trimmed.match(new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`));
    return m ? m[1].trim() : undefined;
  };

  const rtdbMatch = trimmed.match(
    /https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:firebaseio\.com|firebasedatabase\.app)/i
  );

  const apiKey = extractField('apiKey');
  const authDomain = extractField('authDomain');
  const projectId = extractField('projectId');
  const storageBucket = extractField('storageBucket');
  const messagingSenderId = extractField('messagingSenderId');
  const appId = extractField('appId');

  const rawDatabaseURL = (extractField('databaseURL') || rtdbMatch?.[0] || '')
    .trim()
    .replace(/\/+$/, '');

  const validRtdbUrl = /^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:firebaseio\.com|firebasedatabase\.app)$/i.test(
    rawDatabaseURL
  );

  if (!rawDatabaseURL || !validRtdbUrl) {
    if (projectId || apiKey) {
      throw new Error(
        '貼り付けた firebaseConfig に databaseURL が含まれていません。Firebaseの「構築 → Realtime Database → データ」タブの上部にある URL（https://〜.firebasedatabase.app または 〜.firebaseio.com）をそのままコピーして貼り付けてください。'
      );
    }
    throw new Error(
      'Realtime Database の URL（https://〜.firebasedatabase.app または 〜.firebaseio.com）が見つかりませんでした。Firestore ではなく「Realtime Database」の画面上部にあるURLをコピーしてください。'
    );
  }

  return {
    databaseURL: rawDatabaseURL,
    ...(apiKey ? { apiKey } : {}),
    ...(authDomain ? { authDomain } : {}),
    ...(projectId ? { projectId } : {}),
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
    ...(appId ? { appId } : {}),
  };
}

export function formatFirebaseError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  const lower = raw.toLowerCase();
  if (lower.includes('permission_denied') || lower.includes('permission denied')) {
    return 'Firebaseのセキュリティルールにより接続が拒否されました。「Realtime Database → ルール」タブに下のJSONルールを貼り付けて「公開」を押してください。';
  }
  if (lower.includes('timeout')) {
    return 'Firebaseに接続できませんでした。Realtime Databaseが作成済みか、URLに間違いがないか確認してください。';
  }
  if (lower.includes('invalid url') || lower.includes('databaseurl') || lower.includes('firebase url')) {
    return 'Realtime Database の URL 形式が正しくありません。';
  }
  return raw || 'Firebase接続エラー';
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

let firebaseAppSeq = 0;

export class RealtimeSyncClient {
  private app: FirebaseApp | null = null;
  private db: Database | null = null;
  private unsubState: Unsubscribe | null = null;
  private unsubPresence: Unsubscribe | null = null;
  private bc: BroadcastChannel | null = null;
  private heartbeatTimer: number | null = null;
  private connectTimer: number | null = null;
  private initialSyncDone = false;
  private roomId = '';
  private passcode = '';
  private salt = '';
  private actor: Actor = 'me';
  private lastWrittenUpdatedAt = 0;

  constructor(
    private callbacks: {
      onRemoteState: (
        remote: VoyageState | null,
        source: 'firebase-init' | 'firebase' | 'broadcast'
      ) => void;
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
    this.initialSyncDone = false;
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
    if (!params.firebaseConfig || !params.firebaseConfig.databaseURL) {
      this.callbacks.onStatusChange('local');
      this.callbacks.onPartnerPresence(false);
      return this.roomId;
    }

    // 3. Connect to Firebase Realtime Database
    this.callbacks.onStatusChange('connecting');
    this.connectTimer = window.setTimeout(() => {
      if (!this.initialSyncDone) {
        this.callbacks.onStatusChange('error', formatFirebaseError(new Error('TIMEOUT')));
      }
    }, 9000);

    try {
      const appName = `voyage-atlas-${++firebaseAppSeq}`;
      this.app = initializeApp(params.firebaseConfig, appName);

      // Try silent Anonymous Auth only when apiKey is supplied
      if (params.firebaseConfig.apiKey) {
        try {
          const auth = getAuth(this.app);
          await signInAnonymously(auth);
        } catch {
          // Acceptable when rules allow rooms/$roomId directly
        }
      }

      this.db = getDatabase(this.app, params.firebaseConfig.databaseURL);
      const stateRef = ref(this.db, `rooms/${this.roomId}/state`);
      const presenceRoomRef = ref(this.db, `rooms/${this.roomId}/presence`);
      const myPresenceRef = ref(this.db, `rooms/${this.roomId}/presence/${this.actor}`);

      // Register presence with disconnect cleanup
      const writePresence = () => {
        if (!this.db) return;
        set(myPresenceRef, { online: true, ts: Date.now() }).catch((err) => {
          const formatted = formatFirebaseError(err);
          if (formatted.includes('セキュリティルール')) {
            this.callbacks.onStatusChange('error', formatted);
          }
        });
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
          if (this.connectTimer !== null) {
            clearTimeout(this.connectTimer);
            this.connectTimer = null;
          }
          const isInit = !this.initialSyncDone;
          this.initialSyncDone = true;
          this.callbacks.onStatusChange('live');

          const val = snap.val();
          if (!val || !isEncryptedEnvelope(val)) {
            if (isInit) {
              this.callbacks.onRemoteState(null, 'firebase-init');
            }
            return;
          }
          if (!isInit && val.updatedAt <= this.lastWrittenUpdatedAt) return;
          try {
            const decrypted = await decryptPayload<VoyageState>(val, this.passcode, this.salt);
            saveLocalEnvelope(this.roomId, val);
            this.callbacks.onRemoteState(decrypted, isInit ? 'firebase-init' : 'firebase');
          } catch {
            this.callbacks.onStatusChange(
              'error',
              '招待元の設定と一致しないためクラウド上のデータを復号できませんでした'
            );
          }
        },
        (err) => {
          if (this.connectTimer !== null) {
            clearTimeout(this.connectTimer);
            this.connectTimer = null;
          }
          this.callbacks.onStatusChange('error', formatFirebaseError(err));
        }
      );
    } catch (err) {
      if (this.connectTimer !== null) {
        clearTimeout(this.connectTimer);
        this.connectTimer = null;
      }
      this.callbacks.onStatusChange('error', formatFirebaseError(err));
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
      try {
        await set(stateRef, envelope);
      } catch (err) {
        this.callbacks.onStatusChange('error', formatFirebaseError(err));
        throw err;
      }
    }
  }

  stop(): void {
    if (this.connectTimer !== null) {
      clearTimeout(this.connectTimer);
      this.connectTimer = null;
    }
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
