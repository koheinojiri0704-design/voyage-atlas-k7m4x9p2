import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Download,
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
  state: VoyageState;
  onClose: () => void;
  onSaveFirebaseConfig: (cfg: FirebaseConfigData | null) => void;
  onUpdateProfile: (profile: ProfileSettings) => void;
  onChangeActor: (actor: Actor) => void;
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
  state,
  onClose,
  onSaveFirebaseConfig,
  onUpdateProfile,
  onChangeActor,
  onLoadSampleData,
  onResetAllData,
  onImportState,
}) => {
  const [fbText, setFbText] = useState(firebaseConfig?.databaseURL || '');
  const [fbError, setFbError] = useState<string | null>(null);
  const [copiedWhich, setCopiedWhich] = useState<string | null>(null);
  const [kaoriNameDraft, setKaoriNameDraft] = useState(profile.kaoriName);
  const [meNameDraft, setMeNameDraft] = useState(profile.meName);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setKaoriNameDraft(profile.kaoriName);
      setMeNameDraft(profile.meName);
      setFbText(firebaseConfig?.databaseURL || '');
      setFbError(null);
    }
  }, [open, profile.kaoriName, profile.meName, firebaseConfig?.databaseURL]);

  if (!open) return null;

  const partnerName = actor === 'me' ? profile.kaoriName : profile.meName;
  const inviteUrl = buildInviteUrl({
    roomSalt,
    firebaseConfig,
    passcode,
    includePasscode: true,
    actor: actor === 'me' ? 'kaori' : 'me',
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
          text: '2人の旅攻略マップへワンタップで参加してね！',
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
      setFbText(cfg.databaseURL);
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
          <h2 className="modal-title">共有・リアルタイム同期・設定</h2>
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
                    : '端末内保存＋同一ブラウザリアルタイムモード'}
            </h3>
            <p className="wizard-step" style={{ color: 'var(--muted)' }}>
              {syncStatus === 'live'
                ? partnerOnline
                  ? `🟢 ${partnerName} が現在オンラインで同じ地図を見ています！`
                  : `✨ ${partnerName} の操作はこの画面にリアルタイムで即反映されます。`
                : '別のスマホ同士（航平のiPhoneと香織のiPhoneなど）で自動同期するには、下の2ステップで Firebase の Realtime Database URL を1行貼るだけです。'}
            </p>
            {syncError && <div className="error-msg">{syncError}</div>}
          </div>

          {/* Invite Link for Partner */}
          <div className="sync-section">
            <h3>
              <Share2 size={16} />
              {partnerName} へ専用招待リンクを送る
            </h3>
            <div className={`sync-readiness-pill ${firebaseConfig?.databaseURL ? 'ready' : 'pending'}`}>
              {firebaseConfig?.databaseURL
                ? '☁️ クラウド同期付きの共有リンク準備OK'
                : '⚠️ 下の「Realtime Database URL」を貼って接続すると、2人のスマホ間で自動同期する共有リンクになります'}
            </div>
            <p className="wizard-step">
              パスワード入力は不要です。このリンクをLINE等で送るだけで、相手もワンタップで同じ地図を開けます（設定情報はURLの <code>#</code> 以降に埋め込まれ、サーバーには送信されません）。
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="primary-btn" onClick={handleShareInvite}>
                {copiedWhich === 'invite' ? <Check size={16} /> : <Copy size={16} />}
                {copiedWhich === 'invite' ? '招待リンクをコピーしました！' : '招待リンクを送る / コピー'}
              </button>
            </div>
          </div>

          {/* Firebase Realtime Setup Wizard (URL-only 2 steps) */}
          <div className="sync-section">
            <h3>
              <Cloud size={16} />
              無料リアルタイム共有ウィザード（Firebase RTDB・2ステップ）
            </h3>
            <div className="wizard-step">
              <strong>1. データベース作成＆ルール公開：</strong>{' '}
              <a
                href="https://console.firebase.google.com/"
                target="_blank"
                rel="noreferrer"
                style={{ color: 'var(--me)', fontWeight: 600 }}
              >
                Firebase Console
              </a>
              （例：<code>travel-map</code>）の左メニュー「構築 →{' '}
              <strong>Realtime Database</strong>」（※FirestoreではなくRealtime
              Database）→「データベースを作成」を実行したあと、「<strong>ルール</strong>」タブに下のJSONを貼り付けて「
              <strong>公開</strong>」を押します。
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
              <strong>2. URLを1行貼るだけ！：</strong> 「<strong>データ</strong>」タブの上部に表示されるURL（
              <code>https://...firebasedatabase.app</code> または <code>https://...firebaseio.com</code>
              ）をコピーして下に貼り付け、ボタンを押します。（※ウェブアプリ作成や{' '}
              <code>firebaseConfig</code> は不要ですが、丸ごと貼ってもURLを自動抽出します）
            </div>
            <textarea
              className="memo-textarea"
              style={{ minHeight: 62, fontFamily: 'monospace', fontSize: '0.76rem' }}
              value={fbText}
              onChange={(e) => setFbText(e.target.value)}
              placeholder="https://travel-map-xxxxx-default-rtdb.asia-southeast1.firebasedatabase.app"
            />
            {fbError && (
              <div className="error-msg" style={{ marginTop: 8 }}>
                {fbError}
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button type="button" className="primary-btn" onClick={handleSaveFirebase}>
                {copiedWhich === 'fb-saved' ? <Check size={16} /> : <Cloud size={16} />}
                {copiedWhich === 'fb-saved' ? '保存＆接続しました！' : '接続して共有リンクを作る'}
              </button>
              {firebaseConfig && (
                <button
                  type="button"
                  className="secondary-btn"
                  style={{ width: 'auto', flexShrink: 0 }}
                  onClick={() => {
                    setFbText('');
                    setFbError(null);
                    onSaveFirebaseConfig(null);
                  }}
                >
                  解除
                </button>
              )}
            </div>
            {syncStatus === 'live' && (
              <div className="sync-connected-banner">
                ✅ Firebase接続済み！上の「招待リンクを送る / コピー」をパートナーに送ってください
              </div>
            )}
          </div>

          {/* Profile & Privacy */}
          <div className="sync-section">
            <h3>
              <Shield size={16} />
              名前・この端末の設定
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
              style={{ marginBottom: 4 }}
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
