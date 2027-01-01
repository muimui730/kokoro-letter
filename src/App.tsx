import { lazy, Suspense, useCallback, useState } from 'react';
import { FALLBACK_ROUTE, FALLBACK_TEMPLATE } from './core/defaultRoute';
import { withBase } from './core/basePath';
import { appendPhraseToBody, type LetterState, type LetterTemplate } from './core/letter';
import type { SeoRouteMeta } from './core/seoRoutes';
import { QuickControls } from './features/instant-editor/QuickControls';
import { EditorPanel } from './features/instant-editor/EditorPanel';
import { useLetterStudio } from './features/instant-editor/useLetterStudio';
import { LetterCanvas } from './features/preview/LetterCanvas';
import { ShareBar } from './features/share/ShareBar';
import { useRouteSeo } from './features/seo/useRouteSeo';
import { ReceivedBanner } from './features/settings/ReceivedBanner';

const CustomizeSheet = lazy(() => import('./features/instant-editor/CustomizeSheet'));
const SettingsModal = lazy(() => import('./features/settings/SettingsModal'));
const EnvelopeOverlay = lazy(() =>
  import('./features/preview/EnvelopeOverlay').then((m) => ({ default: m.EnvelopeOverlay }))
);
const CorruptedUrlView = lazy(() =>
  import('./features/preview/CorruptedUrlView').then((m) => ({ default: m.CorruptedUrlView }))
);

interface AppProps {
  initialRoute?: SeoRouteMeta;
  initialTemplate?: LetterTemplate;
}

export function App({
  initialRoute = FALLBACK_ROUTE,
  initialTemplate = FALLBACK_TEMPLATE,
}: AppProps) {
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const studio = useLetterStudio(initialTemplate);

  const onHydrateShared = useCallback(
    (shared: LetterState) => {
      setCustomizeOpen(false);
      studio.handleHydrateShared(shared);
    },
    [studio.handleHydrateShared]
  );

  const onCorruptedUrl = useCallback(() => {
    setCustomizeOpen(false);
    studio.handleCorruptedUrl();
  }, [studio.handleCorruptedUrl]);

  useRouteSeo(initialRoute.title, onHydrateShared, onCorruptedUrl);

  return (
    <div className="page-shell">
      <header className="hero">
        <div className="hero__top">
          <div className="hero__brand">
            <span className="hero__badge">登録不要・完全無料</span>
            <span className="hero__logo">
              <img src={withBase('/favicon.svg')} alt="" width="18" height="18" />
              こころレター
            </span>
          </div>
          <div className="hero__tools">
            <button
              type="button"
              className="btn-hero-demo"
              data-testid="hero-demo-envelope"
              onClick={studio.previewEnvelope}
            >
              封筒を開いて体験
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="効果音ミュート切替"
              aria-pressed={!studio.settings.soundEnabled}
              onClick={() => studio.updateSettings({ soundEnabled: !studio.settings.soundEnabled })}
            >
              {studio.settings.soundEnabled ? '🔊' : '🔇'}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="基本設定"
              data-testid="open-settings"
              onClick={() => setSettingsOpen(true)}
            >
              ⚙
            </button>
          </div>
        </div>
        <h1 className="hero__title">{initialRoute.h1}</h1>
        <p className="hero__lead">{initialRoute.lead}</p>
        <p className="hero__trust" aria-label="安心ポイント">
          登録不要 · 有効期限なし · 広告ゼロ · 外部AI送信なし
        </p>
      </header>

      <main className="workspace">
        {studio.viewMode === 'corrupted' && (
          <Suspense fallback={null}>
            <CorruptedUrlView onStartNew={studio.resetToWrite} />
          </Suspense>
        )}

        {studio.viewMode === 'envelope' && (
          <Suspense fallback={null}>
            <EnvelopeOverlay
              toName={studio.state.toName}
              envelopeColor={studio.state.style.envelopeColor}
              ritual={studio.state.style.envelopeRitual}
              muted={!studio.settings.soundEnabled}
              onToggleMute={() =>
                studio.updateSettings({ soundEnabled: !studio.settings.soundEnabled })
              }
              onOpened={studio.finishEnvelopeOpen}
            />
          </Suspense>
        )}

        {(studio.viewMode === 'write' || studio.viewMode === 'received') && (
          <>
            <ReceivedBanner
              visible={studio.viewMode === 'received'}
              onQuickReply={studio.startQuickReply}
              onReset={studio.resetToWrite}
            />

            {studio.viewMode === 'write' && (
              <QuickControls
                recipient={studio.state.recipient}
                mood={studio.state.mood}
                onSelectRecipient={studio.selectRecipient}
                onSelectMood={studio.selectMood}
                onAppendClosing={(phrase) =>
                  studio.patchState({ body: appendPhraseToBody(studio.state.body, phrase, 'end') })
                }
                onPickRandom={studio.pickRandomTemplate}
                onOpenCustomize={() => setCustomizeOpen(true)}
              />
            )}

            <div className="workspace__grid">
              <div className="workspace__primary">
                <LetterCanvas
                  state={studio.state}
                  readOnly={studio.viewMode === 'received'}
                  selectedStampId={studio.selectedStampId}
                  onSelectStamp={studio.setSelectedStampId}
                  onMoveStamp={studio.moveStamp}
                  onScaleStamp={studio.scaleStamp}
                  onRotateStamp={studio.rotateStamp}
                  onRemoveStamp={studio.removeStamp}
                  onPreviewEnvelope={studio.previewEnvelope}
                />
                <ShareBar state={studio.state} routePath={withBase('/')} />
              </div>

              {studio.viewMode === 'write' && (
                <div className="workspace__secondary">
                  <EditorPanel
                    state={studio.state}
                    proofreadEnabled={studio.settings.proofreadEnabled}
                    checkToneConsistency={studio.settings.checkToneConsistency}
                    canUndo={studio.canUndo}
                    onPatch={studio.patchState}
                    onFixContrast={(textColor) => studio.updateStyle({ textColor })}
                    onInsertPhrase={(phrase, pos) =>
                      studio.patchState({ body: appendPhraseToBody(studio.state.body, phrase, pos) })
                    }
                    onApplyPreset={studio.applyLetterPreset}
                    onUndo={studio.undoLetterEdit}
                    onResetDraft={studio.resetToWrite}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {customizeOpen && (
        <Suspense fallback={null}>
          <CustomizeSheet
            style={studio.state.style}
            stamps={studio.state.stamps}
            selectedStampId={studio.selectedStampId}
            onUpdateStyle={studio.updateStyle}
            onAddStamp={studio.addStamp}
            onSelectStamp={studio.setSelectedStampId}
            onScaleStamp={studio.scaleStamp}
            onRotateStamp={studio.rotateStamp}
            onRemoveStamp={studio.removeStamp}
            onClose={() => setCustomizeOpen(false)}
          />
        </Suspense>
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            settings={studio.settings}
            onUpdate={studio.updateSettings}
            onClearDraft={studio.resetToWrite}
            onClose={() => setSettingsOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
