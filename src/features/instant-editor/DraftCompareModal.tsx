import { useEffect, useId, useRef, useState } from 'react';
import type { LetterState } from '../../core/letter';
import { convertCasualToPolitePreview } from '../../core/proofreaderMorph';
import { convertBodyPoliteness, convertBodyToLowPressure } from '../../core/suggestPoliteness';
import {
  deleteDraftFromVault,
  listPinnedFavorites,
  listSavedDrafts,
  pinFavorite,
  saveDraftToVault,
  unpinFavorite,
  type PinnedFavoriteEntry,
  type SavedDraftEntry,
} from '../settings/draftVault';

interface DraftCompareModalProps {
  open: boolean;
  state: LetterState;
  onClose: () => void;
  onApplyBody: (body: string) => void;
  onRestoreDraft: (draft: LetterState) => void;
  onApplyFavorite: (fav: PinnedFavoriteEntry) => void;
}

type ModalTab = 'compare' | 'vault' | 'pins';

function formatTime(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

function isOutsideRect(e: React.PointerEvent<HTMLDialogElement>, el: HTMLDialogElement): boolean {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

export function DraftCompareModal({
  open,
  state,
  onClose,
  onApplyBody,
  onRestoreDraft,
  onApplyFavorite,
}: DraftCompareModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const titleId = useId();
  const [tab, setTab] = useState<ModalTab>('compare');
  const [drafts, setDrafts] = useState<SavedDraftEntry[]>([]);
  const [pins, setPins] = useState<PinnedFavoriteEntry[]>([]);

  useEffect(() => {
    if (!open) return;
    const el = dialogRef.current;
    if (el && !el.open) {
      el.returnValue = '';
      el.showModal();
    }
    void listSavedDrafts().then(setDrafts);
    void listPinnedFavorites().then(setPins);
    return () => {
      if (el?.open) el.close();
    };
  }, [open]);

  if (!open) return null;

  const politeBody = convertBodyPoliteness(convertCasualToPolitePreview(state.body), 'polite');
  const quietBody = convertBodyToLowPressure(state.body);

  return (
    <dialog
      ref={dialogRef}
      className="draft-vault-dialog"
      data-testid="draft-vault-modal"
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onPointerDown={(e) => { pressedOutsideRef.current = dialogRef.current ? isOutsideRect(e, dialogRef.current) : false; }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && dialogRef.current && isOutsideRect(e, dialogRef.current)) onClose();
      }}
    >
      <div
        style={{
          width: '100%', maxWidth: 560, maxHeight: '84vh', overflowY: 'auto',
          background: '#fffdf9', borderRadius: 16, border: '1px solid var(--border, #e5ddd5)',
          padding: 16, display: 'flex', flexDirection: 'column', gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <strong id={titleId} style={{ fontSize: 15 }}>下書き比較 &amp; 保管庫</strong>
          <button type="button" className="mini-pill" onClick={onClose}>
            閉じる
          </button>
        </div>

        <div className="micro-scenes__filters" role="tablist">
          {([
            ['compare', 'A/B文面比較'],
            ['vault', `下書きVault (${drafts.length}/10)`],
            ['pins', `マイ定番 (${pins.length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={tab === key ? 'mini-filter mini-filter--active' : 'mini-filter'}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'compare' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
            <div className="scene-card" style={{ cursor: 'default' }}>
              <span className="scene-card__badge">A: 現在の文面</span>
              <p style={{ margin: '6px 0 0', fontSize: 12, whiteSpace: 'pre-wrap' }}>
                {state.body || '（本文が未入力です）'}
              </p>
            </div>
            <div className="scene-card" style={{ cursor: 'default' }}>
              <span className="scene-card__badge">B1: 丁寧版</span>
              <p style={{ margin: '6px 0', fontSize: 12, whiteSpace: 'pre-wrap' }}>
                {politeBody || '（本文が未入力です）'}
              </p>
              <button
                type="button"
                className="context-tip__btn"
                data-testid="apply-compare-polite"
                onClick={() => {
                  onApplyBody(politeBody);
                  onClose();
                }}
              >
                丁寧版を適用
              </button>
            </div>
            <div className="scene-card" style={{ cursor: 'default' }}>
              <span className="scene-card__badge">B2: 控えめ・低圧版</span>
              <p style={{ margin: '6px 0', fontSize: 12, whiteSpace: 'pre-wrap' }}>
                {quietBody || '（本文が未入力です）'}
              </p>
              <button
                type="button"
                className="context-tip__btn"
                data-testid="apply-compare-quiet"
                onClick={() => {
                  onApplyBody(quietBody);
                  onClose();
                }}
              >
                控えめ版を適用
              </button>
            </div>
          </div>
        )}

        {tab === 'vault' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn-compose-insert"
              data-testid="save-vault-btn"
              onClick={() => {
                void saveDraftToVault(state).then(setDrafts);
              }}
            >
              + 今の手紙を下書きVaultに保存（最大10件）
            </button>
            {drafts.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--muted, #6b625c)' }}>
                保存済みの下書きはまだありません。端末内(IndexedDB)に最大10件まで保管できます。
              </p>
            ) : (
              drafts.map((entry) => (
                <div
                  key={entry.id}
                  className="scene-card"
                  style={{ cursor: 'default', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>{entry.label}</div>
                    <div style={{ fontSize: 10, color: 'var(--muted, #6b625c)' }}>
                      {formatTime(entry.savedAt)} / {entry.state.body.slice(0, 28)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="mini-pill mini-pill--active"
                      onClick={() => {
                        onRestoreDraft(entry.state);
                        onClose();
                      }}
                    >
                      復元
                    </button>
                    <button
                      type="button"
                      className="mini-pill"
                      onClick={() => {
                        void deleteDraftFromVault(entry.id).then(setDrafts);
                      }}
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'pins' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              type="button"
              className="btn-compose-insert"
              data-testid="pin-favorite-btn"
              onClick={() => {
                void pinFavorite(state).then(setPins);
              }}
            >
              ★ 現在の便箋＆設定をマイ定番にピン留め
            </button>
            {pins.length === 0 ? (
              <p style={{ fontSize: 12, color: 'var(--muted, #6b625c)' }}>
                お気に入りの便箋・印鑑・追伸セットをピン留めしておくと次回すぐ呼び出せます。
              </p>
            ) : (
              pins.map((fav) => (
                <div
                  key={fav.id}
                  className="scene-card"
                  style={{ cursor: 'default', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>★ {fav.label}</div>
                    <div style={{ fontSize: 10, color: 'var(--muted, #6b625c)' }}>
                      {fav.style.shape} / {fav.style.envelopeRitual} / 印鑑:{fav.stamp}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="mini-pill mini-pill--active"
                      onClick={() => {
                        onApplyFavorite(fav);
                        onClose();
                      }}
                    >
                      適用
                    </button>
                    <button
                      type="button"
                      className="mini-pill"
                      onClick={() => {
                        void unpinFavorite(fav.id).then(setPins);
                      }}
                    >
                      解除
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
