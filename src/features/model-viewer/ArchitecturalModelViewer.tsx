import {
  ArrowLeft,
  Box,
  FolderOpen,
  Layers,
  PanelRightClose,
  PanelRightOpen,
  Trash2,
} from 'lucide-react';
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import type * as THREE from 'three';
import { formatStudioBaseLabel } from '../../utils/editorialFormatting';
import type {
  ArchitecturalModelSource,
  ArchitecturalModelViewerProps,
  LoadedModelTelemetry,
  ModelCameraPreset,
  ModelStageViewSettings,
  ModelViewerErrorDetail,
  ModelViewerStatus,
} from './contracts';
import {
  DEFAULT_DEMO_PROJECT_CONTEXT,
  DEFAULT_MAX_MODEL_FILE_SIZE_BYTES,
  OA_DEMO_MODEL_SOURCES,
} from './demoModels';
import {
  buildInvalidModelErrorDetail,
  buildWebGLUnavailableErrorDetail,
  detectWebGLSupport,
  disposeThreeObjectResources,
  parseGlbSceneAndTelemetry,
  validateLocalModelFileMetadata,
} from './glbInspector';
import { getModelViewerDictionary } from './i18n';
import { ModelInformationPanel } from './ModelInformationPanel';
import { ModelViewerControls } from './ModelViewerControls';
import { ModelViewerFallback } from './ModelViewerFallback';

// Lazy-load the WebGL / R3F stage so the 3D engine only mounts when needed
const loadModelViewerStage = () => import('./ModelViewerStage');
const LazyModelViewerStage = lazy(loadModelViewerStage);

const INITIAL_STAGE_SETTINGS: ModelStageViewSettings = {
  cameraPreset: 'isometric',
  showGrid: true,
  showAxes: false,
  wireframe: false,
  revisionCounter: 0,
  recenterCounter: 0,
  zoomDeltaCounter: 0,
  lastZoomDirection: null,
};

async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer();
  }
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error('FileReader did not return an ArrayBuffer.'));
      }
    };
    reader.onerror = () =>
      reject(reader.error ?? new Error('Failed to read local file.'));
    reader.readAsArrayBuffer(file);
  });
}

export function ArchitecturalModelViewer({
  project = DEFAULT_DEMO_PROJECT_CONTEXT,
  modelSource,
  availableModels,
  language = 'pt',
  reduceMotion = false,
  externalLoading = false,
  externalErrorDetail = null,
  maxFileSizeBytes = DEFAULT_MAX_MODEL_FILE_SIZE_BYTES,
  webglAvailableOverride,
  onModelLoaded,
  onModelError,
  onLocalFileSelected,
  onRequestSelectLocalFile,
  onRequestClearModel,
  onRequestRestoreDemoModel,
  onRetryRecovery,
  onSelectModelSource,
  onCameraPresetChange,
  onSceneDisposed,
  onBackToDossier,
  onBackToProjects,
  immersive: controlledImmersive,
  onToggleImmersive,
  embeddedInEngine = false,
  className = '',
}: ArchitecturalModelViewerProps) {
  const dict = getModelViewerDictionary(language);
  const fileInputId = useId();
  const inspectorPanelId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [internalImmersive, setInternalImmersive] = useState(false);
  const isImmersive =
    controlledImmersive !== undefined ? controlledImmersive : internalImmersive;
  const handleToggleImmersive = useCallback(() => {
    if (onToggleImmersive) {
      onToggleImmersive();
    } else {
      setInternalImmersive((prev) => !prev);
    }
  }, [onToggleImmersive]);

  const [inspectorOpen, setInspectorOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  );

  // Exit immersive mode on Escape key for clean keyboard accessibility
  useEffect(() => {
    if (!isImmersive || typeof window === 'undefined') {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleToggleImmersive();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isImmersive, handleToggleImmersive]);

  // Keep R3F ResizeObserver in sync when inspector column collapses/expands
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [inspectorOpen, isImmersive]);

  const resolvedAvailableModels = useMemo<readonly ArchitecturalModelSource[]>(() => {
    if (availableModels !== undefined) {
      return availableModels;
    }
    if (modelSource === null) {
      return [];
    }
    return OA_DEMO_MODEL_SOURCES;
  }, [availableModels, modelSource]);

  const isControlledByHost = Boolean(
    onRequestSelectLocalFile ||
      onRequestClearModel ||
      onRequestRestoreDemoModel,
  );

  const initialSource =
    modelSource === undefined
      ? resolvedAvailableModels[0] ?? null
      : modelSource;

  const [internalSource, setInternalSource] =
    useState<ArchitecturalModelSource | null>(initialSource);
  const [hasUserOverriddenSource, setHasUserOverriddenSource] = useState(false);

  const activeSource = isControlledByHost
    ? (modelSource ?? null)
    : modelSource !== undefined && !hasUserOverriddenSource
      ? modelSource
      : internalSource;

  const [webglCheckRevision, setWebglCheckRevision] = useState(0);
  const webglSupported = useMemo(
    () =>
      detectWebGLSupport(webglAvailableOverride, {
        forceRecheck: webglCheckRevision > 0,
      }),
    [webglAvailableOverride, webglCheckRevision],
  );

  const [status, setStatus] = useState<ModelViewerStatus>(() => {
    if (!webglSupported) {
      return 'webgl_unavailable';
    }
    if (externalErrorDetail) {
      return externalErrorDetail.status;
    }
    if (externalLoading) {
      return 'loading';
    }
    return initialSource ? 'loading' : 'empty';
  });
  const [errorDetail, setErrorDetail] = useState<ModelViewerErrorDetail | null>(
    () =>
      !webglSupported
        ? buildWebGLUnavailableErrorDetail('WebGL context creation returned null.')
        : externalErrorDetail ?? null,
  );
  const [loadedScene, setLoadedScene] = useState<THREE.Group | null>(null);
  const [loadedSource, setLoadedSource] =
    useState<ArchitecturalModelSource | null>(null);
  const [telemetry, setTelemetry] = useState<LoadedModelTelemetry | null>(null);
  const [isContextLost, setIsContextLost] = useState(false);
  const [loadAttemptCounter, setLoadAttemptCounter] = useState(0);
  const [stageResetKey, setStageResetKey] = useState(0);
  const [stageSettings, setStageSettings] = useState<ModelStageViewSettings>(
    INITIAL_STAGE_SETTINGS,
  );

  // Keep references to the active Three.js scene, local ArrayBuffer cache, and ObjectURL for cleanup
  const activeSceneRef = useRef<THREE.Group | null>(null);
  const localBufferByUrlRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const activeObjectUrlRef = useRef<string | null>(null);
  const activeSourceRef = useRef<ArchitecturalModelSource | null>(activeSource);
  const telemetryRef = useRef<LoadedModelTelemetry | null>(null);
  const isContextLostRef = useRef(isContextLost);
  const onSceneDisposedRef = useRef(onSceneDisposed);
  const onModelLoadedRef = useRef(onModelLoaded);
  const onModelErrorRef = useRef(onModelError);
  const onRetryRecoveryRef = useRef(onRetryRecovery);

  const activeSourceKey = activeSource
    ? `${activeSource.id}::${activeSource.url}::${activeSource.format}::${activeSource.fileSizeBytes}`
    : null;

  useEffect(() => {
    activeSourceRef.current = activeSource;
    telemetryRef.current = telemetry;
    isContextLostRef.current = isContextLost;
    onSceneDisposedRef.current = onSceneDisposed;
    onModelLoadedRef.current = onModelLoaded;
    onModelErrorRef.current = onModelError;
    onRetryRecoveryRef.current = onRetryRecovery;
  }, [
    activeSource,
    telemetry,
    isContextLost,
    onSceneDisposed,
    onModelLoaded,
    onModelError,
    onRetryRecovery,
  ]);

  const releaseCurrentScene = useCallback(() => {
    if (activeSceneRef.current) {
      const summary = disposeThreeObjectResources(activeSceneRef.current);
      activeSceneRef.current = null;
      onSceneDisposedRef.current?.(summary);
    }
  }, []);

  const revokeActiveObjectUrl = useCallback(() => {
    if (activeObjectUrlRef.current) {
      localBufferByUrlRef.current.delete(activeObjectUrlRef.current);
      if (
        typeof URL !== 'undefined' &&
        typeof URL.revokeObjectURL === 'function' &&
        activeObjectUrlRef.current.startsWith('blob:')
      ) {
        try {
          URL.revokeObjectURL(activeObjectUrlRef.current);
        } catch {
          // Ignore revoke errors in synthetic test environments
        }
      }
      activeObjectUrlRef.current = null;
    }
  }, []);

  // Dispose GPU geometries/materials/textures, local buffers, and ObjectURLs when component unmounts
  useEffect(() => {
    const localBuffers = localBufferByUrlRef.current;
    return () => {
      releaseCurrentScene();
      revokeActiveObjectUrl();
      localBuffers.clear();
    };
  }, [releaseCurrentScene, revokeActiveObjectUrl]);

  // Core model loading effect: fetches or reads buffer, parses with GLTFLoader asynchronously
  useEffect(() => {
    let cancelled = false;

    async function runLoadCycle() {
      await Promise.resolve();
      if (cancelled) return;

      if (!webglSupported) {
        releaseCurrentScene();
        setLoadedScene(null);
        setLoadedSource(null);
        setTelemetry(null);
        setIsContextLost(false);
        const webglErr = buildWebGLUnavailableErrorDetail(
          'WebGL context creation returned null.',
        );
        setErrorDetail(webglErr);
        setStatus('webgl_unavailable');
        onModelErrorRef.current?.(webglErr);
        return;
      }

      if (externalErrorDetail) {
        // Keep the mounted Canvas/scene intact when WebGL lost context so browser restoration
        // or controlled retry recovery can succeed without tearing down the stage unexpectedly.
        if (
          isContextLostRef.current &&
          externalErrorDetail.status === 'webgl_unavailable'
        ) {
          setErrorDetail(externalErrorDetail);
          setStatus('webgl_unavailable');
          return;
        }
        releaseCurrentScene();
        setLoadedScene(null);
        setLoadedSource(null);
        setTelemetry(null);
        setIsContextLost(false);
        setErrorDetail(externalErrorDetail);
        setStatus(externalErrorDetail.status);
        return;
      }

      if (externalLoading) {
        setStatus('loading');
        return;
      }

      const sourceToLoad = activeSourceRef.current;
      if (!sourceToLoad) {
        releaseCurrentScene();
        setLoadedScene(null);
        setLoadedSource(null);
        setTelemetry(null);
        setIsContextLost(false);
        setErrorDetail(null);
        setStatus('empty');
        return;
      }

      setIsContextLost(false);
      setStatus('loading');
      setErrorDetail(null);

      // Overlap ModelViewerStage + vendor-r3f chunk download with .glb/.gltf fetch and parse
      // strictly inside /model when WebGL is supported (0 B impact outside /model).
      void loadModelViewerStage().catch(() => {
        // Stage chunk failures are surfaced cleanly when Suspense mounts LazyModelViewerStage.
      });

      try {
        const encodedEmbeddedGltf = sourceToLoad.embeddedGltfJson
          ? new TextEncoder().encode(sourceToLoad.embeddedGltfJson)
          : null;
        let buffer =
          sourceToLoad.arrayBuffer ??
          (encodedEmbeddedGltf
            ? encodedEmbeddedGltf.buffer.slice(
                encodedEmbeddedGltf.byteOffset,
                encodedEmbeddedGltf.byteOffset + encodedEmbeddedGltf.byteLength,
              )
            : undefined) ??
          localBufferByUrlRef.current.get(sourceToLoad.url);
        if (!buffer) {
          const response = await fetch(sourceToLoad.url);
          if (!response.ok) {
            throw buildInvalidModelErrorDetail(
              sourceToLoad.fileName,
              'corrupt',
              `HTTP ${response.status} while fetching ${sourceToLoad.url}`,
            );
          }
          buffer = await response.arrayBuffer();
        }

        if (cancelled) return;

        if (buffer.byteLength > maxFileSizeBytes) {
          const err: ModelViewerErrorDetail = {
            status: 'error_too_large',
            fileName: sourceToLoad.fileName,
            title: {
              pt: getModelViewerDictionary('pt').states.errorTooLargeTitle,
              en: getModelViewerDictionary('en').states.errorTooLargeTitle,
            },
            message: {
              pt: getModelViewerDictionary('pt').states.errorTooLargeBody,
              en: getModelViewerDictionary('en').states.errorTooLargeBody,
            },
            nextAction: {
              pt: getModelViewerDictionary('pt').states.errorTooLargeNextAction,
              en: getModelViewerDictionary('en').states.errorTooLargeNextAction,
            },
          };
          throw err;
        }

        const parsed = await parseGlbSceneAndTelemetry(buffer, sourceToLoad);
        if (cancelled) {
          disposeThreeObjectResources(parsed.scene);
          return;
        }

        // Release previous model GPU resources before swapping in the new scene
        releaseCurrentScene();
        activeSceneRef.current = parsed.scene;
        setLoadedScene(parsed.scene);
        setLoadedSource(sourceToLoad);
        setTelemetry(parsed.telemetry);
        setIsContextLost(false);
        setErrorDetail(null);
        setStatus('loaded');
        setStageSettings((prev) => ({
          ...prev,
          cameraPreset: 'isometric',
          revisionCounter: prev.revisionCounter + 1,
        }));
        onModelLoadedRef.current?.(sourceToLoad, parsed.telemetry);
      } catch (err) {
        if (cancelled) return;
        releaseCurrentScene();
        setLoadedScene(null);
        setLoadedSource(null);
        setTelemetry(null);
        setIsContextLost(false);

        const structuredError: ModelViewerErrorDetail =
          err &&
          typeof err === 'object' &&
          'status' in err &&
          'title' in err &&
          'message' in err
            ? (err as ModelViewerErrorDetail)
            : buildInvalidModelErrorDetail(
                sourceToLoad.fileName,
                'corrupt',
                err instanceof Error ? err.message : 'Unknown model load failure.',
              );

        setErrorDetail(structuredError);
        setStatus(structuredError.status);
        onModelErrorRef.current?.(structuredError);
      }
    }

    void runLoadCycle();

    return () => {
      cancelled = true;
    };
  }, [
    activeSourceKey,
    externalErrorDetail,
    externalLoading,
    loadAttemptCounter,
    maxFileSizeBytes,
    releaseCurrentScene,
    webglSupported,
  ]);

  const hasRestorableDemo =
    Boolean(onRequestRestoreDemoModel) || resolvedAvailableModels.length > 0;
  const canRetryCurrentOrDemo = hasRestorableDemo || Boolean(activeSource);

  const handleSelectBuiltInModel = (source: ArchitecturalModelSource) => {
    if (isControlledByHost) {
      onSelectModelSource?.(source);
      return;
    }
    revokeActiveObjectUrl();
    setHasUserOverriddenSource(true);
    setInternalSource(source);
    onSelectModelSource?.(source);
  };

  const handleRestoreDemoModel = () => {
    const recoveringStage =
      isContextLost || status === 'webgl_unavailable' || status === 'error_invalid';
    if (webglAvailableOverride === undefined) {
      setWebglCheckRevision((prev) => prev + 1);
    }
    if (recoveringStage) {
      setStageResetKey((prev) => prev + 1);
    }
    setIsContextLost(false);
    setErrorDetail(null);
    setLoadAttemptCounter((prev) => prev + 1);
    onRetryRecoveryRef.current?.();

    if (onRequestRestoreDemoModel) {
      onRequestRestoreDemoModel();
      return;
    }
    const fallbackDemo = resolvedAvailableModels[0] ?? null;
    if (!fallbackDemo) {
      return;
    }
    revokeActiveObjectUrl();
    setHasUserOverriddenSource(true);
    setInternalSource({ ...fallbackDemo });
    onSelectModelSource?.(fallbackDemo);
  };

  const handleRetryRecovery = () => {
    const recoveringStage =
      isContextLost ||
      status === 'webgl_unavailable' ||
      status === 'error_invalid' ||
      status === 'error_format' ||
      status === 'error_too_large';
    if (webglAvailableOverride === undefined) {
      setWebglCheckRevision((prev) => prev + 1);
    }
    if (recoveringStage) {
      setStageResetKey((prev) => prev + 1);
    }
    setIsContextLost(false);
    setErrorDetail(null);
    onRetryRecoveryRef.current?.();

    // When recovering from WebGL context loss (or a transient demo load failure), retry the active
    // source in place without wiping session files; if a local file itself failed validation/parsing,
    // restore the demonstrative model.
    const shouldRetryActiveInPlace =
      Boolean(activeSource) &&
      !externalErrorDetail &&
      (isContextLost ||
        status === 'webgl_unavailable' ||
        activeSource?.origin === 'demo');

    if (shouldRetryActiveInPlace) {
      setLoadAttemptCounter((prev) => prev + 1);
      return;
    }

    if (onRequestRestoreDemoModel) {
      onRequestRestoreDemoModel();
      return;
    }
    const fallbackDemo = resolvedAvailableModels[0] ?? null;
    if (!fallbackDemo) {
      setLoadAttemptCounter((prev) => prev + 1);
      return;
    }
    revokeActiveObjectUrl();
    setHasUserOverriddenSource(true);
    setInternalSource({ ...fallbackDemo });
    setLoadAttemptCounter((prev) => prev + 1);
    onSelectModelSource?.(fallbackDemo);
  };

  const handleClearModel = () => {
    if (onRequestClearModel) {
      onRequestClearModel();
      return;
    }
    revokeActiveObjectUrl();
    setHasUserOverriddenSource(true);
    setInternalSource(null);
  };

  const handleTriggerLocalFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleLocalFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    if (onRequestSelectLocalFile) {
      await onRequestSelectLocalFile(file);
      return;
    }

    const metaCheck = validateLocalModelFileMetadata(file, maxFileSizeBytes);
    if (!metaCheck.valid) {
      releaseCurrentScene();
      setLoadedScene(null);
      setLoadedSource(null);
      setTelemetry(null);
      setIsContextLost(false);
      setErrorDetail(metaCheck.error);
      setStatus(metaCheck.error.status);
      onModelErrorRef.current?.(metaCheck.error);
      return;
    }

    try {
      const buffer = await readFileAsArrayBuffer(file);
      revokeActiveObjectUrl();

      if (
        typeof URL === 'undefined' ||
        typeof URL.createObjectURL !== 'function'
      ) {
        throw new Error('Browser URL.createObjectURL API is unavailable.');
      }
      const objectUrl = URL.createObjectURL(file);
      if (
        typeof objectUrl !== 'string' ||
        !objectUrl.trim().startsWith('blob:')
      ) {
        throw new Error(
          'URL.createObjectURL returned an invalid temporary blob: URL.',
        );
      }

      activeObjectUrlRef.current = objectUrl;
      localBufferByUrlRef.current.set(objectUrl, buffer);

      const localSource: ArchitecturalModelSource = {
        id: `local-${Date.now()}`,
        code: 'LOCAL-GLTF',
        title: {
          pt: `${file.name} (Pré-visualização local)`,
          en: `${file.name} (Local preview)`,
        },
        subtitle: {
          pt: 'Ficheiro carregado temporariamente na memória deste navegador.',
          en: 'File loaded temporarily in this browser memory.',
        },
        url: objectUrl,
        fileName: file.name,
        format: metaCheck.format,
        origin: 'local_temporary',
        fileSizeBytes: file.size,
        versionLabel:
          language === 'en' ? 'Temporary local session' : 'Sessão local temporária',
        authorLabel:
          language === 'en' ? 'Local browser selection' : 'Selecção local no navegador',
        declaredUnit: null,
        declaredScale: null,
        licenseNote: {
          pt: 'Visualização temporária local neste navegador. O ficheiro não foi enviado nem guardado num servidor.',
          en: 'Temporary local preview in this browser. The file was neither uploaded nor stored on a server.',
        },
        isDemoModel: false,
      };

      setHasUserOverriddenSource(true);
      setInternalSource(localSource);
      onLocalFileSelected?.(file, localSource);
    } catch (err) {
      const readErr = buildInvalidModelErrorDetail(
        file.name,
        'corrupt',
        err instanceof Error ? err.message : 'Could not read local file.',
      );
      releaseCurrentScene();
      setLoadedScene(null);
      setLoadedSource(null);
      setTelemetry(null);
      setIsContextLost(false);
      setErrorDetail(readErr);
      setStatus('error_invalid');
      onModelErrorRef.current?.(readErr);
    }
  };

  const handleSelectCameraPreset = (preset: ModelCameraPreset) => {
    setStageSettings((prev) => ({
      ...prev,
      cameraPreset: preset,
      recenterCounter: prev.recenterCounter + 1,
    }));
    onCameraPresetChange?.(preset);
  };

  const handleRecenterModel = () => {
    setStageSettings((prev) => ({
      ...prev,
      recenterCounter: prev.recenterCounter + 1,
    }));
  };

  const handleResetInitialView = () => {
    setStageSettings((prev) => ({
      ...prev,
      cameraPreset: 'isometric',
      revisionCounter: prev.revisionCounter + 1,
      recenterCounter: prev.recenterCounter + 1,
    }));
    onCameraPresetChange?.('isometric');
  };

  const handleZoomIn = () => {
    setStageSettings((prev) => ({
      ...prev,
      zoomDeltaCounter: prev.zoomDeltaCounter + 1,
      lastZoomDirection: 'in',
    }));
  };

  const handleZoomOut = () => {
    setStageSettings((prev) => ({
      ...prev,
      zoomDeltaCounter: prev.zoomDeltaCounter + 1,
      lastZoomDirection: 'out',
    }));
  };

  const handleWebGLContextLost = useCallback(() => {
    setIsContextLost(true);
    const lostErr = buildWebGLUnavailableErrorDetail(
      'WebGL context lost event triggered by browser/GPU.',
    );
    setErrorDetail(lostErr);
    setStatus('webgl_unavailable');
    onModelErrorRef.current?.(lostErr);
  }, []);

  const handleWebGLContextRestored = useCallback(() => {
    setIsContextLost(false);
    setErrorDetail(null);
    onRetryRecoveryRef.current?.();
    if (activeSceneRef.current && telemetryRef.current) {
      setStatus('loaded');
      setStageSettings((prev) => ({
        ...prev,
        revisionCounter: prev.revisionCounter + 1,
      }));
      if (activeSourceRef.current) {
        onModelLoadedRef.current?.(activeSourceRef.current, telemetryRef.current);
      }
    } else {
      setLoadAttemptCounter((prev) => prev + 1);
    }
  }, []);

  const handleStageRenderError = useCallback(
    (err: Error) => {
      releaseCurrentScene();
      setLoadedScene(null);
      setLoadedSource(null);
      setTelemetry(null);
      setIsContextLost(false);
      const isWebglErr = /webgl|context/i.test(err.message);
      const detail = isWebglErr
        ? buildWebGLUnavailableErrorDetail(err.message)
        : buildInvalidModelErrorDetail(
            activeSourceRef.current?.fileName ?? '3d-stage',
            'corrupt',
            err.message,
          );
      setErrorDetail(detail);
      setStatus(detail.status);
      onModelErrorRef.current?.(detail);
    },
    [releaseCurrentScene],
  );

  const controlsDisabled = status !== 'loaded' || !loadedScene || isContextLost;

  const hasFatalExternalError = Boolean(
    externalErrorDetail &&
      !(isContextLost && externalErrorDetail.status === 'webgl_unavailable'),
  );
  const hasMountedStage = Boolean(
    webglSupported &&
      !hasFatalExternalError &&
      loadedSource &&
      loadedScene &&
      telemetry,
  );
  const keepStageMounted =
    hasMountedStage &&
    (status === 'loaded' || status === 'loading' || isContextLost);

  const showInspectorColumn = !isImmersive && inspectorOpen;

  const controlsElement = (
    <ModelViewerControls
      language={language}
      activePreset={stageSettings.cameraPreset}
      showGrid={stageSettings.showGrid}
      showAxes={stageSettings.showAxes}
      wireframe={stageSettings.wireframe}
      disabled={controlsDisabled}
      floating={keepStageMounted}
      immersive={isImmersive}
      onToggleImmersive={handleToggleImmersive}
      onSelectPreset={handleSelectCameraPreset}
      onRecenter={handleRecenterModel}
      onResetInitialView={handleResetInitialView}
      onZoomIn={handleZoomIn}
      onZoomOut={handleZoomOut}
      onToggleGrid={() =>
        setStageSettings((prev) => ({
          ...prev,
          showGrid: !prev.showGrid,
        }))
      }
      onToggleAxes={() =>
        setStageSettings((prev) => ({
          ...prev,
          showAxes: !prev.showAxes,
        }))
      }
      onToggleWireframe={() =>
        setStageSettings((prev) => ({
          ...prev,
          wireframe: !prev.wireframe,
        }))
      }
    />
  );

  return (
    <section
      aria-label={dict.header.eyebrow}
      data-testid="architectural-model-viewer"
      data-viewer-status={status}
      data-immersive={String(isImmersive)}
      className={`w-full bg-[#050505] text-white overflow-x-hidden ${
        embeddedInEngine
          ? 'space-y-3'
          : 'max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5 space-y-3.5'
      } ${className}`}
    >
      {/* Hidden accessible file input for local .glb / .gltf inspection */}
      <input
        ref={fileInputRef}
        id={fileInputId}
        type="file"
        accept=".glb,.gltf"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleLocalFileChange}
        data-testid="model-viewer-file-input"
        className="sr-only"
        aria-label={dict.panel.selectLocalFileCta}
      />

      {/* Contextual Project & Model Desk Header (hidden in immersive mode; compact utility strip when embedded in ModelEngine) */}
      {!isImmersive &&
        (embeddedInEngine ? (
          <div className="bg-[#111111] border border-white/10 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            {/* Model Source Switcher & Local File Trigger */}
            <div className="flex flex-wrap items-center gap-1.5">
              {resolvedAvailableModels.map((item) => {
                const isSelected = activeSource?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectBuiltInModel(item)}
                    className={`min-h-[44px] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#A65D4A] border-[#A65D4A] text-white'
                        : 'bg-[#181818] border-white/15 text-[#E0E0E0] hover:border-[#A65D4A]'
                    }`}
                  >
                    <Box size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>{item.code}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleTriggerLocalFilePicker}
                className="min-h-[44px] px-3 py-1.5 bg-[#181818] hover:border-[#A65D4A] border border-white/20 text-xs font-medium uppercase tracking-[0.12em] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FolderOpen size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>{dict.header.uploadLocalButton}</span>
              </button>

              {activeSource && (
                <button
                  type="button"
                  onClick={handleClearModel}
                  className="min-h-[44px] px-3 py-1.5 bg-[#141414] hover:border-white/35 border border-white/12 text-xs font-medium uppercase tracking-[0.12em] text-[#BDBDBD] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>{dict.header.clearModelButton}</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeSource && (
                <span
                  data-testid="header-model-origin-badge"
                  className={`hidden sm:inline-flex px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.14em] border ${
                    activeSource.origin === 'local_temporary'
                      ? 'border-[#CE826D] bg-[#221612] text-[#CE826D]'
                      : 'border-white/15 bg-[#181818] text-[#E0E0E0]'
                  }`}
                >
                  {activeSource.origin === 'local_temporary'
                    ? dict.header.localBadge
                    : activeSource.isDemoModel
                      ? dict.header.demoBadge
                      : dict.header.referenceBadge}
                </span>
              )}

              <button
                type="button"
                aria-expanded={inspectorOpen}
                aria-controls={inspectorPanelId}
                data-testid="model-viewer-inspector-toggle"
                onClick={() => setInspectorOpen((prev) => !prev)}
                className={`min-h-[44px] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  inspectorOpen
                    ? 'bg-[#222222] border-[#A65D4A] text-white'
                    : 'bg-[#181818] border-white/15 text-[#E0E0E0] hover:border-[#A65D4A]'
                }`}
              >
                {inspectorOpen ? (
                  <PanelRightClose size={14} strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <PanelRightOpen size={14} strokeWidth={1.6} aria-hidden="true" />
                )}
                <span>{dict.controls.toggleInspector}</span>
              </button>
            </div>
          </div>
        ) : (
          <header className="bg-[#111111] border border-white/10 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {onBackToDossier && (
                  <button
                    type="button"
                    onClick={onBackToDossier}
                    className="min-h-[44px] px-3.5 py-2 bg-[#181818] hover:border-[#A65D4A] border border-white/15 text-xs font-medium uppercase tracking-[0.14em] text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>{dict.header.backToDossier}</span>
                  </button>
                )}
                {onBackToProjects && (
                  <button
                    type="button"
                    onClick={onBackToProjects}
                    className="min-h-[44px] px-3.5 py-2 bg-[#141414] hover:border-white/35 border border-white/12 text-xs font-medium uppercase tracking-[0.14em] text-[#BDBDBD] inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>{dict.header.backToProjects}</span>
                  </button>
                )}
                <span className="text-[11px] font-mono uppercase tracking-[0.20em] text-[#CE826D] px-1">
                  {dict.header.eyebrow}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeSource && (
                  <span
                    data-testid="header-model-origin-badge"
                    className={`px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.14em] border ${
                      activeSource.origin === 'local_temporary'
                        ? 'border-[#CE826D] bg-[#221612] text-[#CE826D]'
                        : 'border-white/15 bg-[#181818] text-[#E0E0E0]'
                    }`}
                  >
                    {activeSource.origin === 'local_temporary'
                      ? dict.header.localBadge
                      : activeSource.isDemoModel
                        ? dict.header.demoBadge
                        : dict.header.referenceBadge}
                  </span>
                )}
                {project.publicationStatusLabel && (
                  <span className="px-2.5 py-1 text-[11px] font-mono uppercase tracking-[0.14em] border border-white/12 bg-[#181818] text-[#BDBDBD]">
                    {project.publicationStatusLabel[language]}
                  </span>
                )}
                <button
                  type="button"
                  aria-expanded={inspectorOpen}
                  aria-controls={inspectorPanelId}
                  data-testid="model-viewer-inspector-toggle"
                  onClick={() => setInspectorOpen((prev) => !prev)}
                  className={`min-h-[44px] px-3 py-1.5 text-xs font-medium uppercase tracking-[0.12em] border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    inspectorOpen
                      ? 'bg-[#222222] border-[#A65D4A] text-white'
                      : 'bg-[#181818] border-white/15 text-[#E0E0E0] hover:border-[#A65D4A]'
                  }`}
                >
                  {inspectorOpen ? (
                    <PanelRightClose size={14} strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <PanelRightOpen size={14} strokeWidth={1.6} aria-hidden="true" />
                  )}
                  <span>{dict.controls.toggleInspector}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-[0.16em] text-[#9E9E9E]">
                  <span className="text-white font-semibold">{project.code}</span>
                  {project.studioBase && (
                    <span>· {formatStudioBaseLabel(project.studioBase, language)}</span>
                  )}
                  {project.discipline && (
                    <span className="text-[#CE826D]">
                      · {project.discipline[language]}
                    </span>
                  )}
                  {project.phase && <span>· {project.phase[language]}</span>}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-light text-white tracking-tight">
                  {activeSource
                    ? activeSource.title[language]
                    : project.title[language]}
                </h1>
                <p className="text-xs sm:text-sm text-[#BDBDBD] leading-relaxed">
                  {activeSource
                    ? activeSource.subtitle[language]
                    : project.subtitle?.[language]}
                </p>
              </div>

              {/* Model Source Switcher & Local File Trigger */}
              <div className="flex flex-wrap items-center gap-2">
                {resolvedAvailableModels.map((item) => {
                  const isSelected = activeSource?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectBuiltInModel(item)}
                      className={`min-h-[44px] px-3 py-2 text-xs font-medium uppercase tracking-[0.12em] border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#A65D4A] border-[#A65D4A] text-white'
                          : 'bg-[#181818] border-white/15 text-[#E0E0E0] hover:border-[#A65D4A]'
                      }`}
                    >
                      <Box size={14} strokeWidth={1.6} aria-hidden="true" />
                      <span>{item.code}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleTriggerLocalFilePicker}
                  className="min-h-[44px] px-3.5 py-2 bg-[#181818] hover:border-[#A65D4A] border border-white/20 text-xs font-medium uppercase tracking-[0.12em] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FolderOpen size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>{dict.header.uploadLocalButton}</span>
                </button>

                {activeSource && (
                  <button
                    type="button"
                    onClick={handleClearModel}
                    className="min-h-[44px] px-3 py-2 bg-[#141414] hover:border-white/35 border border-white/12 text-xs font-medium uppercase tracking-[0.12em] text-[#BDBDBD] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>{dict.header.clearModelButton}</span>
                  </button>
                )}
              </div>
            </div>
          </header>
        ))}

      {/* Spatial Exploration Grid: Full-width or 8/4 split with Collapsible Technical Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div
          className={`${showInspectorColumn ? 'lg:col-span-8' : 'lg:col-span-12'} space-y-2.5 min-w-0`}
        >
          {keepStageMounted && loadedSource && loadedScene && telemetry ? (
            <div className="relative">
              <div
                inert={status === 'loading' || isContextLost ? true : undefined}
                aria-hidden={isContextLost ? 'true' : undefined}
                className={isContextLost ? 'invisible pointer-events-none' : undefined}
              >
                <Suspense
                  fallback={
                    <ModelViewerFallback
                      status="loading"
                      language={language}
                      project={project}
                    />
                  }
                >
                  <LazyModelViewerStage
                    language={language}
                    source={loadedSource}
                    scene={loadedScene}
                    telemetry={telemetry}
                    settings={stageSettings}
                    reduceMotion={reduceMotion}
                    immersive={isImmersive}
                    stageResetKey={stageResetKey}
                    onWebGLContextLost={handleWebGLContextLost}
                    onWebGLContextRestored={handleWebGLContextRestored}
                    onStageRenderError={handleStageRenderError}
                  />
                </Suspense>
              </div>

              {/* Compact Floating Architectural Control Bar Anchored Over Stage */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20">
                {controlsElement}
              </div>

              {status === 'loading' && (
                <div
                  data-testid="model-viewer-loading-overlay"
                  className="absolute inset-0 z-30 bg-[#050505]/80 backdrop-blur-[1px]"
                >
                  <ModelViewerFallback
                    status="loading"
                    language={language}
                    project={project}
                  />
                </div>
              )}

              {isContextLost && (
                <div className="absolute inset-0 z-30">
                  <ModelViewerFallback
                    status="webgl_unavailable"
                    language={language}
                    errorDetail={errorDetail}
                    project={project}
                    onRestoreDemoModel={
                      canRetryCurrentOrDemo ? handleRetryRecovery : undefined
                    }
                    onTriggerLocalFilePicker={handleTriggerLocalFilePicker}
                    onBackToDossier={onBackToDossier}
                  />
                </div>
              )}
            </div>
          ) : (
            <>
              {controlsElement}
              <ModelViewerFallback
                status={status === 'loaded' ? 'loading' : status}
                language={language}
                errorDetail={errorDetail}
                project={project}
                onRestoreDemoModel={
                  canRetryCurrentOrDemo ? handleRetryRecovery : undefined
                }
                onTriggerLocalFilePicker={handleTriggerLocalFilePicker}
                onBackToDossier={onBackToDossier}
              />
            </>
          )}
        </div>

        {showInspectorColumn && (
          <div id={inspectorPanelId} className="lg:col-span-4 min-w-0">
            <ModelInformationPanel
              language={language}
              status={status}
              source={activeSource}
              telemetry={telemetry}
              onTriggerLocalFilePicker={handleTriggerLocalFilePicker}
              onRestoreDemoModel={
                hasRestorableDemo ? handleRestoreDemoModel : undefined
              }
              isShowingLocalFile={activeSource?.origin === 'local_temporary'}
            />
          </div>
        )}
      </div>

      {/* Loaded Architectural Nodes Strip (hidden in immersive mode) */}
      {!isImmersive && status === 'loaded' && telemetry && telemetry.nodeNames.length > 0 && (
        <footer className="bg-[#111111] border border-white/10 px-4 py-2.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#CE826D] inline-flex items-center gap-1.5 mr-1">
            <Layers size={12} strokeWidth={1.6} aria-hidden="true" />
            <span>
              {language === 'en' ? 'SCENE ELEMENTS' : 'ELEMENTOS VOLUMÉTRICOS'}:
            </span>
          </span>
          {telemetry.nodeNames.slice(0, 12).map((nodeName) => (
            <span
              key={nodeName}
              className="px-2 py-0.5 bg-[#181818] border border-white/10 font-mono text-[11px] text-[#BDBDBD]"
            >
              {nodeName}
            </span>
          ))}
        </footer>
      )}
    </section>
  );
}

export default ArchitecturalModelViewer;
