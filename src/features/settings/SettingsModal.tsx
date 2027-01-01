import { useEffect, useRef, useState } from 'react';
import { withBase } from '../../core/basePath';
import type { AppSettings } from './draftStorage';

interface SettingsModalProps {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onClearDraft: () => void;
  onClose: () => void;
}

function isOutsideRect(e: React.PointerEvent<HTMLDialogElement>, el: HTMLDialogElement): boolean {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

function readInitialDarkMode(): boolean {
  if (typeof document === 'undefined') return false;
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark') return true;
  if (attr === 'light') return false;
  try {
    return localStorage.getItem('kokoro_theme') === 'dark';
  } catch {
    return false;
  }
}

export function SettingsModal({
  settings,
  onUpdate,
  onClearDraft,
  onClose,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) {
      el.showModal();
    }
  }, []);

  function handleToggleDarkMode(): void {
    const next = darkMode ? 'light' : 'dark';
    setDarkMode(next === 'dark');
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', next);
    }
    try {
      localStorage.setItem('kokoro_theme', next);
    } catch {
      // Ignore storage restrictions
    }
  }

  function handlePrint(): void {
    onClose();
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      setTimeout(() => window.print(), 60);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="settings-modal-dialog"
      aria-labelledby="settings-modal-title"
      data-testid="settings-modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = dialogRef.current ? isOutsideRect(e, dialogRef.current) : false;
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && dialogRef.current && isOutsideRect(e, dialogRef.current)) {
          onClose();
        }
      }}
    >
      <div className="settings-modal">
        <header className="settings-modal__header">
          <h2 id="settings-modal-title">設定・データ管理</h2>
          <button type="button" className="sheet-close" onClick={onClose}>
            閉じる
          </button>
        </header>

        <div className="settings-list">
          <div className="setting-row">
            <span>夜ふかしダークモード</span>
            <button
              type="button"
              className={darkMode ? 'opt-btn opt-btn--active' : 'opt-btn'}
              data-testid="toggle-dark-mode"
              aria-pressed={darkMode}
              onClick={handleToggleDarkMode}
            >
              {darkMode ? '🌙 ダークON' : '☀️ ライト'}
            </button>
          </div>

          <label className="setting-row">
            <span>開封効果音（SE）を鳴らす</span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdate({ soundEnabled: e.target.checked })}
            />
          </label>

          <label className="setting-row">
            <span>ローカル自動誤字チェック</span>
            <input
              type="checkbox"
              checked={settings.proofreadEnabled}
              onChange={(e) => onUpdate({ proofreadEnabled: e.target.checked })}
            />
          </label>

          <label className="setting-row">
            <span>敬語・語尾の統一感チェック</span>
            <input
              type="checkbox"
              checked={settings.checkToneConsistency}
              onChange={(e) => onUpdate({ checkToneConsistency: e.target.checked })}
            />
          </label>
        </div>

        <div className="settings-section">
          <h3>印刷・紙の便箋として残す</h3>
          <p className="settings-note">
            はがき（100×148mm）やA5便箋として手紙だけをきれいに印刷・PDF保存できます。
          </p>
          <button
            type="button"
            className="opt-btn"
            data-testid="print-letter-btn"
            onClick={handlePrint}
          >
            🖨️ はがき / A5便箋を印刷
          </button>
        </div>

        <div className="settings-section">
          <p className="settings-note">
            下書きはお使いの端末内の IndexedDB に保存され、外部サーバーへ送信されません（iOS Safari の ITP により7日間アクセスがないと自動削除される場合があります）。
          </p>
          <button
            type="button"
            className="btn-danger-outline"
            onClick={() => {
              onClearDraft();
              onClose();
            }}
          >
            保存された下書きを削除してリセット
          </button>
        </div>

        <div className="settings-section">
          <h3>オープンソースライセンス</h3>
          <p className="settings-note">
            日本語形態素解析: kuromoji (Apache License 2.0) / IPADic・React・lz-string (MIT)・Klee One (SIL OFL 1.1)
          </p>
          <a href={withBase('/LICENSES.txt')} target="_blank" rel="noopener noreferrer" className="license-link">
            LICENSES.txt を開く
          </a>
        </div>
      </div>
    </dialog>
  );
}

export default SettingsModal;
