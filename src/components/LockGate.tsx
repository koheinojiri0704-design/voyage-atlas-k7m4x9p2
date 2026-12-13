import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { Actor } from '../data/types';
import { InvitePayload, VaultMeta } from '../lib/sync';

interface LockGateProps {
  existingMeta: VaultMeta | null;
  invitePayload: InvitePayload | null;
  onUnlock: (params: {
    passcode: string;
    actor: Actor;
    requireLockEachOpen: boolean;
    useSamplePreview?: boolean;
  }) => Promise<void>;
}

export const LockGate: React.FC<LockGateProps> = ({
  existingMeta,
  invitePayload,
  onUnlock,
}) => {
  const [actor, setActor] = useState<Actor>(
    invitePayload ? 'kaori' : existingMeta?.actor || 'me'
  );
  const [passcode, setPasscode] = useState(invitePayload?.p || '');
  const [showPass, setShowPass] = useState(false);
  const [requireLockEachOpen, setRequireLockEachOpen] = useState(
    existingMeta?.requireLockEachOpen ?? false
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isOneTapInvite = Boolean(invitePayload?.p);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = passcode.trim();
    if (trimmed.length < 3) {
      setError('あいことばは3文字以上で入力してください');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onUnlock({
        passcode: trimmed,
        actor,
        requireLockEachOpen,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'WRONG_PASSCODE') {
        setError('あいことばが一致しません（以前の保存データと異なるようです）');
      } else {
        setError(err instanceof Error ? err.message : 'ロック解除に失敗しました');
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePreviewDemo = async () => {
    setError(null);
    setBusy(true);
    try {
      await onUnlock({
        passcode: 'voyage-demo-2026',
        actor,
        requireLockEachOpen: false,
        useSamplePreview: true,
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="lock-screen">
      <div className="lock-card">
        <div className="lock-emblem">
          <img src="./icon-192.png" alt="Voyage Atlas" />
        </div>
        <h1 className="lock-title">Voyage Atlas</h1>
        <p className="lock-subtitle">
          {invitePayload
            ? '2人専用の旅パスポートへ招待されました。'
            : existingMeta
              ? 'あいことばを入力して2人の地図を開きます。'
              : '香織と航平の2人だけで世界・欧州・ロンドンを塗りつぶす秘密の旅マップ。'}
        </p>

        {invitePayload && (
          <div className="invite-banner">
            <Sparkles size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              {isOneTapInvite
                ? 'ワンタップ招待リンクを受け取りました！誰がこのスマホを使うか選んで地図を開けます。'
                : '同期ルームの設定を受け取りました！共有された「あいことば」を入力するとリアルタイムで繋がります。'}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <span className="field-label">この端末を使う人</span>
          <div className="actor-picker">
            <button
              type="button"
              className={`actor-option ${actor === 'me' ? 'selected-me' : ''}`}
              onClick={() => setActor('me')}
            >
              <span className="actor-dot me" />
              <span className="actor-name">航平（青）</span>
              <span className="actor-role-hint">青色ピン＆旗</span>
            </button>
            <button
              type="button"
              className={`actor-option ${actor === 'kaori' ? 'selected-kaori' : ''}`}
              onClick={() => setActor('kaori')}
            >
              <span className="actor-dot kaori" />
              <span className="actor-name">香織（赤）</span>
              <span className="actor-role-hint">赤色ピン＆旗</span>
            </button>
          </div>

          {!isOneTapInvite && (
            <>
              <label className="field-label" htmlFor="vault-passcode">
                2人の秘密のあいことば
              </label>
              <div className="pass-input-wrap">
                <input
                  id="vault-passcode"
                  type={showPass ? 'text' : 'password'}
                  className="text-input"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="例: london-kaori-2026"
                  autoComplete="current-password"
                  style={{ paddingRight: 40 }}
                />
                <button
                  type="button"
                  className="pass-toggle-btn"
                  aria-label={showPass ? '隠す' : '表示する'}
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </>
          )}

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={requireLockEachOpen}
              onChange={(e) => setRequireLockEachOpen(e.target.checked)}
            />
            <span>アプリを閉じるたびにあいことば入力を求める</span>
          </label>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="primary-btn" disabled={busy}>
            {isOneTapInvite ? <KeyRound size={18} /> : <Lock size={18} />}
            {busy
              ? '復号して開いています...'
              : invitePayload
                ? 'パスポートを開いて参加する'
                : existingMeta
                  ? 'ロック解除して地図を開く'
                  : 'このあいことばで始める'}
          </button>
        </form>

        {!existingMeta && !invitePayload && (
          <div style={{ marginTop: 10 }}>
            <button
              type="button"
              className="secondary-btn"
              onClick={handlePreviewDemo}
              disabled={busy}
            >
              <Sparkles size={15} />
              サンプル旅データ入りで試してみる
            </button>
          </div>
        )}

        <div className="privacy-foot">
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 1, color: '#10b981' }} />
          <span>
            すべての記録・メモはこの端末内でAES-GCM暗号化されます。URLを知っていても「あいことば」を知らない第三者は中身を見られません。
          </span>
        </div>
      </div>
    </div>
  );
};
