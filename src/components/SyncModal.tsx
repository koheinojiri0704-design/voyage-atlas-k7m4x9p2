import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
  Lock,
  Share2,
  Shield,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { Actor, FirebaseConfigData, ProfileSettings, VoyageState } from '../data/types';
import {
  buildInviteUrl,
  getSuggestedFirebaseRules,
  parseFirebaseConfig,
  SyncStatus,
} from '../lib/sync';

interface SyncModalProps {
  open: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  partnerOnline: boolean;
  actor: Actor;
  profile: ProfileSettings;
  roomSalt: string;
  passcode: string;
  firebaseConfig: FirebaseConfigData | null;
  requireLockEachOpen: boolean;
  state: VoyageState;
  onClose: () => void;
  onSaveFirebaseConfig: (cfg: FirebaseConfigData | null) => void;
  onUpdateProfile: (profile: ProfileSettings) => void;
  onChangeActor: (actor: Actor) => void;
  onToggleRequireLock: (val: boolean) => void;
  onLockNow: () => void;
  onLoadSampleData: () => void;
  onResetAllData: () => void;
  onImportState: (imported: VoyageState) => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  open,
  syncStatus,
  syncError,
  partnerOnline,
  actor,
  profile,
  roomSalt,
  passcode,
  firebaseConfig,
  requireLockEachOpen,
  state,
  onClose,
  onSaveFirebaseConfig,
  onUpdateProfile,
  onChangeActor,
  onToggleRequireLock,
  onLockNow,
  onLoadSampleData,
  onResetAllData,
  onImportState,
}) => {
  const [fbText, setFbText] = useState(
    firebaseConfig ? JSON.stringify(firebaseConfig, null, 2) : ''
  );
  const [fbError, setFbError] = useState<string | null>(null);
  const [includePassInLink, setIncludePassInLink] = useState(false);
  const [copiedWhich, setCopiedWhich] = useState<string | null>(null);
  const [kaoriNameDraft, setKaoriNameDraft] = useState(profile.kaoriName);
  const [meNameDraft, setMeNameDraft] = useState(profile.meName);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setKaoriNameDraft(profile.kaoriName);
      setMeNameDraft(profile.meName);
    }
  }, [open, profile.kaoriName, profile.meName]);

  if (!open) return null;

  const partnerName = actor === 'me' ? profile.kaoriName : profile.meName;
  const inviteUrl = buildInviteUrl({
    roomSalt,
    firebaseConfig,
    passcode,
    includePasscode: includePassInLink,
  });

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhich(label);
      window.setTimeout(() => setCopiedWhich(null), 2200);
    } catch {
      // Fallback
    }
  };

  const handleShareInvite = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Voyage Atlas — 2人の旅マップ招待',
          text: includePassInLink
            ? '2人の旅攻略マップへ参加してね！'
            : '2人の旅攻略マップへの招待リンクだよ（あいことばでロック解除してね）',
          url: inviteUrl,
        });
        return;
      } catch {
        // User canceled or unsupported
      }
    }
    copyText(inviteUrl, 'invite');
  };

  const handleSaveFirebase = () => {
    setFbError(null);
    if (!fbText.trim()) {
      onSaveFirebaseConfig(null);
      return;
    }
    try {
      const cfg = parseFirebaseConfig(fbText);
      onSaveFirebaseConfig(cfg);
      setCopiedWhich('fb-saved');
      window.setTimeout(() => setCopiedWhich(null), 2200);
    } catch (err) {
      setFbError(err instanceof Error ? err.message : 'Firebase設定の形式が正しくありません');
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voyage-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as VoyageState;
        if (parsed && typeof parsed.records === 'object') {
          onImportState(parsed);
        }
      } catch {
        alert('バックアップJSONの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">共有・リアルタイム同期・プライバシー</h2>
          <button type="button" className="close-circle-btn" aria-label="閉じる" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Live Status Summary */}
          <div className="sync-section">
            <h3>
              <span className={`sync-dot ${syncStatus}`} />
              {syncStatus === 'live'
                ? 'Firebase リアルタイム共有が有効です'
                : syncStatus === 'connecting'
                  ? 'Firebase に接続しています...'
                  : syncStatus === 'error'
                    ? 'クラウド接続エラー'
                    : 'ローカル暗号化＋同一ブラウザリアルタイムモード'}
            </h3>
            <p className="wizard-step" style={{ color: 'var(--muted)' }}>
              {syncStatus === 'live'
                ? partnerOnline
                  ? `🟢 ${partnerName} が現在オンラインで同じ地図を見ています！`
                  : `✨ ${partnerName} の操作はこの画面にリアルタイムで即反映されます。`
                : '別のスマホ同士（あなたのiPhoneと香織のiPhone）でリアルタイム同期するには、下の3分ウィザードで無料の Firebase Realtime Database を1度だけ繋ぎます。'}
            </p>
            {syncError && <div className="error-msg">{syncError}</div>}
          </div>

          {/* Invite Link for Partner */}
          <div className="sync-section">
            <h3>
              <Share2 size={16} />
              {profile.kaoriName} へ専用招待リンクを送る
            </h3>
            <p className="wizard-step">
              招待設定は URL の <code>#</code> 以降（サーバーへ送信されない領域）に埋め込まれるため安全です。
            </p>
            <label className="checkbox-row" style={{ marginBottom: 10 }}>
              <input
                type="checkbox"
                checked={includePassInLink}
                onChange={(e) => setIncludePassInLink(e.target.checked)}
              />
              <span>
                ワンタップ参加にする（あいことばもリンクに含める ※安全なLINE等で送る時向け）
              </span>
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="primary-btn" onClick={handleShareInvite}>
                {copiedWhich === 'invite' ? <Check size={16} /> : <Copy size={16} />}
                {copiedWhich === 'invite' ? '招待リンクをコピーしました！' : '招待リンクを送る / コピー'}
              </button>
            </div>
          </div>

          {/* Firebase Realtime Setup Wizard */}
          <div className="sync-section">
            <h3>
              <Cloud size={16} />
              無料リアルタイム共有ウィザード（Firebase RTDB）
            </h3>
            <div className="wizard-step">
              <strong>1.</strong>{' '}
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--me)', fontWeight: 600 }}
              >
                Firebase Console
              </a>{' '}
              で無料プロジェクトを作成し、「構築 → Realtime Database → データベースを作成」を実行。
            </div>
            <div className="wizard-step">
              <strong>2.</strong> 「ルール」タブに以下を貼り付けて公開（ルート一覧を禁止し、2人のハッシュ化された秘密ルームだけ同期します。中身は全て端末内AES暗号文です）：
            </div>
            <pre className="code-snippet">{getSuggestedFirebaseRules()}</pre>
            <button
              type="button"
              className="secondary-btn"
              style={{ marginBottom: 12 }}
              onClick={() => copyText(getSuggestedFirebaseRules(), 'rules')}
            >
              {copiedWhich === 'rules' ? <Check size={15} /> : <Copy size={15} />}
              {copiedWhich === 'rules' ? 'ルールJSONをコピーしました' : 'セキュリティルールをコピー'}
            </button>

            <div className="wizard-step">
              <strong>3.</strong> 「プロジェクトの設定 → ウェブアプリ（&lt;/&gt;）」で表示される{' '}
              <code>firebaseConfig</code> を丸ごと下に貼り付けて保存！
            </div>
            <textarea
              className="memo-textarea"
              style={{ minHeight: 92, fontFamily: 'monospace', fontSize: '0.76rem' }}
              value={fbText}
              onChange={(e) => setFbText(e.target.value)}
              placeholder={'const firebaseConfig = {\n  apiKey: "...",\n  databaseURL: "https://...-default-rtdb.firebaseio.com",\n  projectId: "..."\n};'}
            />
            {fbError && (
              <div className="error-msg" style={{ marginTop: 8 }}>
                {fbError}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button type="button" className="primary-btn" onClick={handleSaveFirebase}>
                {copiedWhich === 'fb-saved' ? <Check size={16} /> : <Cloud size={16} />}
                {copiedWhich === 'fb-saved' ? '保存＆接続しました！' : 'この設定でリアルタイム同期する'}
              </button>
              {firebaseConfig && (
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ width: 'auto', flexShrink: 0 }}
                  onClick={() => {
                    setFbText('');
                    onSaveFirebaseConfig(null);
                  }}
                >
                  解除
                </button>
              )}
            </div>
          </div>

          {/* Profile & Privacy */}
          <div className="sync-section">
            <h3>
              <Shield size={16} />
              プライバシー・名前・この端末の設定
            </h3>

            <span className="field-label">この端末で操作中の担当者</span>
            <div className="actor-picker" style={{ marginBottom: 12 }}>
              <button
                type="button"
                className={`actor-option ${actor === 'me' ? 'selected-me' : ''}`}
                onClick={() => onChangeActor('me')}
              >
                <span className="actor-dot me" />
                <span className="actor-name">{profile.meName}（青）</span>
              </button>
              <button
                type="button"
                className={`actor-option ${actor === 'kaori' ? 'selected-kaori' : ''}`}
                onClick={() => onChangeActor('kaori')}
              >
                <span className="actor-dot kaori" />
                <span className="actor-name">{profile.kaoriName}（赤）</span>
              </button>
            </div>

            <div className="action-grid">
              <div>
                <label className="field-label">青色側の名前</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ height: 38 }}
                  value={meNameDraft}
                  onChange={(e) => setMeNameDraft(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">赤色側の名前</label>
                <input
                  type="text"
                  className="text-input"
                  style={{ height: 38 }}
                  value={kaoriNameDraft}
                  onChange={(e) => setKaoriNameDraft(e.target.value)}
                />
              </div>
            </div>
            <button
              type="button"
              className="secondary-btn"
              style={{ marginBottom: 12 }}
              onClick={() =>
                onUpdateProfile({
                  meName: meNameDraft.trim() || '航平',
                  kaoriName: kaoriNameDraft.trim() || '香織',
                })
              }
            >
              <UserCheck size={15} />
              表示名を保存（同期されます）
            </button>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={requireLockEachOpen}
                onChange={(e) => onToggleRequireLock(e.target.checked)}
              />
              <span>アプリを閉じるたびにあいことば入力を求める</span>
            </label>

            <button type="button" className="secondary-btn" onClick={onLockNow}>
              <Lock size={15} />
              今すぐ地図をロックする
            </button>
          </div>

          {/* Add to Home Screen Guide */}
          <div className="sync-section">
            <h3>
              <Smartphone size={16} />
              スマホのホーム画面にアプリとして保存する方法
            </h3>
            <p className="wizard-step">
              <strong>iPhone (Safari):</strong> 画面下の共有ボタン（□↑）→「ホーム画面に追加」をタップ。アイコン付きで全画面アプリのように起動します！
            </p>
            <p className="wizard-step">
              <strong>Android (Chrome):</strong> 右上メニュー（⋮）→「ホーム画面に追加」または「アプリをインストール」をタップ。
            </p>
          </div>

          {/* Backup & Sample Actions */}
          <div className="sync-section" style={{ marginBottom: 0 }}>
            <h3>バックアップ ＆ データ管理</h3>
            <div className="action-grid">
              <button type="button" className="secondary-btn" onClick={handleExportJson}>
                <Download size={15} />
                JSON書き出し
              </button>
              <label className="secondary-btn" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                JSON復元
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={handleImportFile}
                />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <button type="button" className="secondary-btn" onClick={onLoadSampleData}>
                <Sparkles size={15} />
                サンプル旅データを反映
              </button>
              {!confirmReset ? (
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ color: 'var(--kaori-deep)' }}
                  onClick={() => setConfirmReset(true)}
                >
                  <Trash2 size={15} />
                  全記録をリセット
                </button>
              ) : (
                <button
                  type="button"
                  className="primary-btn"
                  style={{ background: 'var(--kaori)', height: 42 }}
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                >
                  本当にリセットする
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
