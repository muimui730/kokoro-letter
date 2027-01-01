import { useEffect, useRef } from 'react';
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

export function SettingsModal({
  settings,
  onUpdate,
  onClearDraft,
  onClose,
}: SettingsModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) {
      el.showModal();
    }
  }, []);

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
            日本語形態素解析: kuromoji (Apache License 2.0) / IPADic・React・lz-string (MIT)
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
