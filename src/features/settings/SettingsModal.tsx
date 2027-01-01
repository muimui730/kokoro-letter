import { useEffect, useId, useRef, useState } from 'react';
import { withBase } from '../../core/basePath';
import type { LetterState } from '../../core/letterTypes';
import { ConfirmDialog } from '../instant-editor/ConfirmDialog';
import { exportDraftJson, parseImportedDraftJson } from './draftPortability';
import type { AppSettings } from './draftStorage';

interface SettingsModalProps {
  settings: AppSettings;
  onUpdate: (patch: Partial<AppSettings>) => void;
  onClearDraft: () => void;
  onClose: () => void;
  currentState?: LetterState;
  onImportDraft?: (draft: LetterState) => void;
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
  currentState,
  onImportDraft,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const importInputId = useId();
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);
  const [importStatus, setImportStatus] = useState<string>('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) {
      el.returnValue = '';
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

  function handleExportDraft(): void {
    if (!currentState) {
      setImportStatus('保存できる下書きが見つかりませんでした。');
      return;
    }
    exportDraftJson(currentState);
    setImportStatus('下書きをJSONファイルとして保存しました。');
  }

  async function handleImportFileChange(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const rawText = await file.text();
      const result = parseImportedDraftJson(rawText);
      if (!result.ok) {
        setImportStatus(`読み込み失敗：${result.error}`);
        return;
      }
      onImportDraft?.(result.draft);
      setImportStatus('JSONから下書きを読み込みました。');
    } catch {
      setImportStatus('ファイルの読み込みに失敗しました。');
    }
  }

  return (
    <>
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
          <h3>下書きのバックアップ・移行（JSON）</h3>
          <p className="settings-note">
            下書きはお使いの端末内の IndexedDB に保存され、外部サーバーへ送信されません（iOS Safari の ITP により7日間アクセスがないと自動削除される場合があります）。
          </p>
          <div className="sheet-grid">
            <button
              type="button"
              className="opt-btn"
              data-testid="export-draft-json"
              disabled={!currentState}
              onClick={handleExportDraft}
            >
              下書きをJSONで保存
            </button>
            <label htmlFor={importInputId} className="opt-btn">
              JSONから下書きを読み込む
            </label>
            <input
              id={importInputId}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              data-testid="import-draft-json"
              onChange={(e) => void handleImportFileChange(e)}
            />
          </div>
          <p className="settings-note" role="status" aria-live="polite" data-testid="import-draft-status">
            {importStatus}
          </p>
          <button
            type="button"
            className="btn-danger-outline"
            onClick={() => setConfirmClearOpen(true)}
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
    <ConfirmDialog
      open={confirmClearOpen}
      title="保存された下書きを削除しますか？"
      description="端末内に自動保存されている下書きデータが削除されます。この操作は元に戻せません。"
      confirmLabel="削除してリセット"
      cancelLabel="キャンセル"
      onCancel={() => setConfirmClearOpen(false)}
      onConfirm={() => {
        setConfirmClearOpen(false);
        onClearDraft();
        onClose();
      }}
    />
    </>
  );
}

export default SettingsModal;
