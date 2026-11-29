import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Info,
  Layers,
  Trash2,
} from 'lucide-react';
import { useMemo, useRef } from 'react';
import { pickLocalized } from '../../locales';
import { ArchitecturalModelViewer } from '../model-viewer/ArchitecturalModelViewer';
import { MODEL_ENGINE_I18N } from './i18n';
import {
  mapDemoCatalogEntriesToViewerSources,
  mapModelContextToViewerProjectContext,
  mapModelSourceToArchitecturalModelSource,
  mapValidationFailureToViewerErrorDetail,
  type ModelViewerIntegrationProps,
} from './modelViewerContract';

export function ModelEngineStageSlot({
  source,
  context,
  loadState,
  errorMessage,
  lastValidationFailure,
  availableDemoAssets,
  resolution,
  callbacks,
  immersive = false,
  onToggleImmersive,
  reduceMotion = false,
}: ModelViewerIntegrationProps) {
  const dict = MODEL_ENGINE_I18N[context.language];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const viewerProject = useMemo(
    () => mapModelContextToViewerProjectContext(context),
    [context],
  );
  const viewerModelSource = useMemo(
    () => mapModelSourceToArchitecturalModelSource(source, context),
    [source, context],
  );
  const viewerAvailableModels = useMemo(
    () => mapDemoCatalogEntriesToViewerSources(availableDemoAssets, context),
    [availableDemoAssets, context],
  );
  const viewerErrorDetail = useMemo(
    () => mapValidationFailureToViewerErrorDetail(lastValidationFailure),
    [lastValidationFailure],
  );

  return (
    <section
      aria-label={dict.stage.slotEyebrow}
      data-testid="model-engine-stage-slot"
      data-oa-model-stage-slot="true"
      data-oa-model-load-state={loadState}
      data-oa-model-origin={resolution.origin}
      data-immersive={String(immersive)}
      className={
        immersive
          ? 'bg-[#050505] space-y-2'
          : 'border border-white/14 bg-[#0D0D0D] p-3 sm:p-4 space-y-3'
      }
    >
      {/* Hidden accessible engine file input (always mounted for deterministic local uploads) */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        aria-label={dict.controls.fileInputAriaLabel}
        data-testid="model-engine-file-input"
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) {
            void callbacks.onSelectLocalFile(chosen);
          }
          event.target.value = '';
        }}
        className="sr-only"
      />

      {/* Compact Status & Contract Strip (hidden in immersive mode) */}
      {!immersive && (
        <div className="pb-2.5 oa-hairline-b flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              data-testid="model-engine-load-state-badge"
              className={`px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.14em] border ${
                loadState === 'ready'
                  ? 'border-[#A65D4A] bg-[#A65D4A]/18 text-white'
                  : loadState === 'error'
                    ? 'border-[#E58573] bg-[#24110E] text-[#F5C2B8]'
                    : 'border-white/18 bg-[#161616] text-[#D8D8D8]'
              }`}
            >
              {dict.stage.loadStates[loadState]}
            </span>

            <span className="px-2 py-0.5 text-[11px] font-mono uppercase tracking-[0.12em] border border-white/14 bg-[#141414] text-[#D8D8D8]">
              {dict.stage.availability[resolution.availabilityStatus]}
            </span>

            {source && (
              <span
                data-testid="model-engine-resolved-uri"
                className="text-[11px] font-mono text-[#9E9E9E] truncate max-w-[260px] sm:max-w-[420px]"
                title={source.url}
              >
                {source.fileName} · .{source.format} · {source.sizeLabel} ({source.url})
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-3.5 py-1.5 border border-[#A65D4A] bg-[#A65D4A] hover:bg-[#914E3D] text-xs font-medium uppercase tracking-[0.12em] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileUp size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>
                {resolution.sessionModel
                  ? dict.controls.replaceLocalFileCta
                  : dict.controls.selectLocalFileCta}
              </span>
            </button>

            {resolution.sessionModel && (
              <button
                type="button"
                onClick={callbacks.onClearLocalFile}
                className="min-h-[44px] px-3 py-1.5 border border-white/18 bg-[#151515] hover:border-white/40 text-xs font-medium uppercase tracking-[0.12em] text-[#E6E6E6] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>{dict.controls.clearSessionFileCta}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Validation or Viewer Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          data-testid="model-engine-error-alert"
          className="border border-[#A65D4A] bg-[#21100E] px-3.5 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#F5C2B8]"
        >
          <AlertTriangle
            size={18}
            strokeWidth={1.6}
            aria-hidden="true"
            className="text-[#E58573] shrink-0 mt-0.5"
          />
          <div className="space-y-0.5 flex-1">
            <p className="font-medium text-white">
              {dict.stage.slotErrorHeading}
            </p>
            <p className="leading-relaxed">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Integrated Real WebGL 3D Viewer — Protagonist First */}
      <ArchitecturalModelViewer
        project={viewerProject}
        modelSource={viewerModelSource}
        availableModels={viewerAvailableModels}
        language={context.language}
        reduceMotion={reduceMotion}
        embeddedInEngine
        immersive={immersive}
        onToggleImmersive={onToggleImmersive}
        externalErrorDetail={viewerErrorDetail}
        onModelLoaded={(loadedSource, telemetry) => {
          callbacks.onModelLoaded(
            {
              meshCount: telemetry.meshCount,
              triangleCount: telemetry.triangleCount,
              vertexCount: telemetry.vertexCount,
              materialCount: telemetry.materialCount,
            },
            `${loadedSource.id}::${loadedSource.url}`,
          );
        }}
        onModelError={(err) => {
          callbacks.onModelError(pickLocalized(err.message, context.language));
        }}
        onRequestSelectLocalFile={callbacks.onSelectLocalFile}
        onRequestClearModel={
          callbacks.onClearActiveModel ?? callbacks.onClearLocalFile
        }
        onRequestRestoreDemoModel={
          availableDemoAssets.length > 0
            ? callbacks.onRestoreDemoModel
            : undefined
        }
        onRetryRecovery={callbacks.onRetryRecovery}
        onSelectModelSource={(selected) => {
          callbacks.onSelectDemoAsset?.(selected.id);
        }}
      />

      {/* Compact Honest Provenance / Empty State Notice Below Stage (hidden in immersive mode) */}
      {!immersive && (
        <>
          {source && source.origin === 'demo-asset' && source.fictiveDisclaimer && (
            <div
              role="note"
              data-testid="model-engine-fictive-study-notice"
              className="border-l-2 border-[#A65D4A] border border-white/12 bg-[#141211] px-3.5 py-2.5 flex items-start gap-2.5 text-xs"
            >
              <Info
                size={15}
                strokeWidth={1.6}
                aria-hidden="true"
                className="text-[#CE826D] shrink-0 mt-0.5"
              />
              <p className="text-[#D8D8D8] leading-relaxed">
                <span className="font-medium text-white uppercase tracking-[0.12em] mr-2">
                  {dict.fictiveStudyBadge}:
                </span>
                {pickLocalized(source.fictiveDisclaimer, context.language)}
              </p>
            </div>
          )}

          {source && source.origin === 'session-file' && (
            <div
              role="status"
              data-testid="model-engine-session-file-notice"
              className="border-l-2 border-[#A65D4A] border border-white/12 bg-[#121614] px-3.5 py-2.5 flex items-start gap-2.5 text-xs"
            >
              <CheckCircle2
                size={15}
                strokeWidth={1.6}
                aria-hidden="true"
                className="text-[#CE826D] shrink-0 mt-0.5"
              />
              <p className="text-[#D8D8D8] leading-relaxed">
                <span className="font-medium text-white uppercase tracking-[0.12em] mr-2">
                  {dict.sessionModelBadge}:
                </span>
                {pickLocalized(resolution.statusMessage, context.language)}
              </p>
            </div>
          )}

          {!source && (
            <div
              data-testid="model-engine-empty-state"
              className="border border-dashed border-white/20 bg-[#121212] p-4 space-y-2"
            >
              <div className="flex items-start gap-3">
                <Layers
                  size={18}
                  strokeWidth={1.4}
                  aria-hidden="true"
                  className="text-[#CE826D] shrink-0 mt-0.5"
                />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-white">
                    {dict.stage.slotEmptyHeading}
                  </p>
                  <p className="text-xs text-[#CCCCCC] leading-relaxed">
                    {pickLocalized(resolution.statusMessage, context.language)}
                  </p>
                  <p className="text-xs text-[#9E9E9E] leading-relaxed">
                    {dict.stage.slotEmptyBody}
                  </p>
                </div>
              </div>
            </div>
          )}

          <p className="text-[11px] text-[#9E9E9E]">
            {dict.controls.supportedFormatsHint}
          </p>
        </>
      )}
    </section>
  );
}
