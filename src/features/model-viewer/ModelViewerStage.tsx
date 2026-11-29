import { OrbitControls } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { AppLanguage } from '../../data/types';
import type {
  ArchitecturalModelSource,
  LoadedModelTelemetry,
  ModelStageViewSettings,
} from './contracts';
import {
  computeCameraPoseForPreset,
  type CameraPose,
} from './glbInspector';
import { getModelViewerDictionary } from './i18n';
import { ModelViewerErrorBoundary } from './ModelViewerErrorBoundary';

export interface ModelViewerStageProps {
  language?: AppLanguage;
  source: ArchitecturalModelSource;
  scene: THREE.Group;
  telemetry: LoadedModelTelemetry;
  settings: ModelStageViewSettings;
  reduceMotion?: boolean;
  /** Immersive stage mode maximizes canvas viewport height. */
  immersive?: boolean;
  /** Controlled reset epoch — increment only for explicit ErrorBoundary / WebGL recovery remounts. */
  stageResetKey?: number;
  onWebGLContextLost?: () => void;
  onWebGLContextRestored?: () => void;
  onStageRenderError?: (error: Error) => void;
}

interface StageControllerProps {
  scene: THREE.Group;
  telemetry: LoadedModelTelemetry;
  settings: ModelStageViewSettings;
  onWebGLContextLost?: () => void;
  onWebGLContextRestored?: () => void;
}

function resolveStageRenderProfile(reduceMotion: boolean): {
  economical: boolean;
  dpr: number | [number, number];
  maxDpr: number;
  antialias: boolean;
} {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowCores =
    typeof navigator !== 'undefined' &&
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency > 0 &&
    navigator.hardwareConcurrency <= 4;
  const navWithMemory =
    typeof navigator !== 'undefined'
      ? (navigator as Navigator & { deviceMemory?: number })
      : null;
  const lowMemory =
    typeof navWithMemory?.deviceMemory === 'number' &&
    navWithMemory.deviceMemory > 0 &&
    navWithMemory.deviceMemory <= 4;
  const economical = Boolean(
    reduceMotion || prefersReducedMotion || lowCores || lowMemory,
  );

  return {
    economical,
    dpr: economical ? 1 : [1, 1.5],
    maxDpr: economical ? 1 : 1.5,
    antialias: !economical,
  };
}

function applyPoseToThreeCamera(
  cam: THREE.Camera,
  pose: CameraPose,
  controls: OrbitControlsImpl | null,
): void {
  cam.up.set(pose.up[0], pose.up[1], pose.up[2]);
  cam.position.set(pose.position[0], pose.position[1], pose.position[2]);
  if ((cam as THREE.PerspectiveCamera).isPerspectiveCamera) {
    const persp = cam as THREE.PerspectiveCamera;
    Object.assign(persp, { near: pose.near, far: pose.far });
    persp.updateProjectionMatrix();
  }
  if (controls) {
    controls.target.set(pose.target[0], pose.target[1], pose.target[2]);
    controls.update();
  } else {
    cam.lookAt(pose.target[0], pose.target[1], pose.target[2]);
  }
}

function StageSceneController({
  scene,
  telemetry,
  settings,
  onWebGLContextLost,
  onWebGLContextRestored,
}: StageControllerProps) {
  const getThreeState = useThree((state) => state.get);
  const invalidate = useThree((state) => state.invalidate);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const onWebGLContextLostRef = useRef(onWebGLContextLost);
  const onWebGLContextRestoredRef = useRef(onWebGLContextRestored);

  useEffect(() => {
    onWebGLContextLostRef.current = onWebGLContextLost;
    onWebGLContextRestoredRef.current = onWebGLContextRestored;
  }, [onWebGLContextLost, onWebGLContextRestored]);

  // Attach WebGL context loss/restore listeners to the underlying canvas without churning on parent callback identity
  useEffect(() => {
    let isDisposing = false;
    const { gl } = getThreeState();
    const canvas = gl.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (!isDisposing) {
        onWebGLContextLostRef.current?.();
      }
    };
    const handleContextRestored = () => {
      if (isDisposing) return;
      onWebGLContextRestoredRef.current?.();
      invalidate();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);
    return () => {
      isDisposing = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored, false);
    };
  }, [getThreeState, invalidate]);

  // Dispose Three.js render lists when swapping scenes or tearing down
  useEffect(() => {
    return () => {
      const { gl } = getThreeState();
      gl.renderLists?.dispose();
    };
  }, [getThreeState, scene]);

  // Apply wireframe mode to all materials in the loaded scene
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        if ('wireframe' in mat) {
          Object.assign(mat, {
            wireframe: settings.wireframe,
            needsUpdate: true,
          });
        }
      }
    });
    invalidate();
  }, [scene, settings.wireframe, invalidate]);

  // Apply camera preset, auto-fit bounds, recenter, or reset view
  useEffect(() => {
    const pose = computeCameraPoseForPreset(
      settings.cameraPreset,
      telemetry.boundingRadius,
      telemetry.dimensions.height,
    );
    const { camera } = getThreeState();
    applyPoseToThreeCamera(camera, pose, controlsRef.current);
    invalidate();
  }, [
    getThreeState,
    invalidate,
    scene,
    telemetry.boundingRadius,
    telemetry.dimensions.height,
    settings.cameraPreset,
    settings.recenterCounter,
    settings.revisionCounter,
  ]);

  // Apply explicit zoom button steps (+ / -) for non-gesture accessibility
  useEffect(() => {
    if (settings.zoomDeltaCounter === 0 || !settings.lastZoomDirection) {
      return;
    }
    const { camera } = getThreeState();
    const target = controlsRef.current
      ? controlsRef.current.target.clone()
      : new THREE.Vector3(0, telemetry.dimensions.height * 0.38, 0);

    const offset = camera.position.clone().sub(target);
    const minDistance = Math.max(telemetry.boundingRadius * 0.35, 1.0);
    const maxDistance = Math.max(telemetry.boundingRadius * 8.0, 80.0);
    const factor = settings.lastZoomDirection === 'in' ? 0.8 : 1.25;
    const nextLength = THREE.MathUtils.clamp(
      offset.length() * factor,
      minDistance,
      maxDistance,
    );

    if (offset.lengthSq() > 0.0001) {
      offset.setLength(nextLength);
      camera.position.copy(target).add(offset);
      camera.updateProjectionMatrix();
      controlsRef.current?.update();
      invalidate();
    }
  }, [
    getThreeState,
    invalidate,
    settings.zoomDeltaCounter,
    settings.lastZoomDirection,
    telemetry.boundingRadius,
    telemetry.dimensions.height,
  ]);

  const gridSize = useMemo(() => {
    const span = Math.max(
      telemetry.dimensions.width,
      telemetry.dimensions.depth,
      16,
    );
    return Math.ceil(span * 1.8);
  }, [telemetry.dimensions.width, telemetry.dimensions.depth]);

  const gridArgs = useMemo<[number, number, string, string]>(
    () => [
      gridSize,
      Math.min(Math.max(Math.round(gridSize), 16), 40),
      '#A65D4A',
      '#222222',
    ],
    [gridSize],
  );

  const axesSize = useMemo(
    () => Math.max(Number((telemetry.boundingRadius * 0.75).toFixed(1)), 4),
    [telemetry.boundingRadius],
  );

  const axesArgs = useMemo<[number]>(() => [axesSize], [axesSize]);

  const minDistance = Math.max(telemetry.boundingRadius * 0.35, 1.0);
  const maxDistance = Math.max(telemetry.boundingRadius * 8.0, 80.0);

  return (
    <>
      <color attach="background" args={['#050505']} />

      {/* Neutral Architectural Studio Lighting — no heavy shadows or bloom */}
      <hemisphereLight args={['#F5EFE6', '#1B1A18', 0.95]} />
      <directionalLight position={[18, 28, 22]} intensity={1.35} color="#FFFBF5" />
      <directionalLight position={[-16, 14, -14]} intensity={0.55} color="#D8E2EB" />
      <directionalLight position={[0, 12, -20]} intensity={0.35} color="#EBD4C8" />

      {settings.showGrid && (
        <gridHelper args={gridArgs} position={[0, -0.01, 0]} />
      )}

      {settings.showAxes && (
        <axesHelper args={axesArgs} position={[0, 0.02, 0]} />
      )}

      <primitive object={scene} dispose={null} />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping={false}
        enablePan
        enableZoom
        enableRotate
        minDistance={minDistance}
        maxDistance={maxDistance}
        onChange={() => invalidate()}
      />
    </>
  );
}

export function ModelViewerStage({
  language = 'pt',
  source,
  scene,
  telemetry,
  settings,
  reduceMotion = false,
  immersive = false,
  stageResetKey = 0,
  onWebGLContextLost,
  onWebGLContextRestored,
  onStageRenderError,
}: ModelViewerStageProps) {
  const dict = getModelViewerDictionary(language);
  const canRenderCanvas = useMemo(() => {
    return (
      typeof window !== 'undefined' &&
      typeof window.ResizeObserver !== 'undefined' &&
      !(typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent))
    );
  }, []);

  const renderProfile = useMemo(
    () => resolveStageRenderProfile(reduceMotion),
    [reduceMotion],
  );

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const handleCanvasCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      rendererRef.current = gl;
    },
    [],
  );

  // Release cached global Three.js entries and render lists when the stage unmounts
  useEffect(() => {
    return () => {
      rendererRef.current?.renderLists?.dispose();
      rendererRef.current = null;
      THREE.Cache.clear();
    };
  }, [stageResetKey]);

  // Trigger clean R3F ResizeObserver sync when immersive viewport layout changes
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [immersive]);

  const activePose = useMemo(
    () =>
      computeCameraPoseForPreset(
        settings.cameraPreset,
        telemetry.boundingRadius,
        telemetry.dimensions.height,
      ),
    [settings.cameraPreset, telemetry.boundingRadius, telemetry.dimensions.height],
  );

  const presetLabel =
    settings.cameraPreset === 'top'
      ? dict.controls.topView
      : settings.cameraPreset === 'front'
        ? dict.controls.frontView
        : settings.cameraPreset === 'side'
          ? dict.controls.sideView
          : dict.controls.isometricView;

  return (
    <div
      role="region"
      aria-label={dict.stage.ariaLabel}
      data-testid="model-viewer-stage"
      data-model-code={source.code}
      data-camera-preset={settings.cameraPreset}
      data-camera-position={activePose.position.join(',')}
      data-grid-visible={String(settings.showGrid)}
      data-axes-visible={String(settings.showAxes)}
      data-wireframe={String(settings.wireframe)}
      data-recenter-count={String(settings.recenterCounter)}
      data-revision-count={String(settings.revisionCounter)}
      data-zoom-count={String(settings.zoomDeltaCounter)}
      data-dpr-cap={String(renderProfile.maxDpr)}
      data-power-preference="default"
      data-preserve-drawing-buffer="false"
      data-immersive={String(immersive)}
      className={`relative w-full bg-[#050505] border border-white/10 overflow-hidden select-none ${
        immersive
          ? 'h-[calc(100dvh-132px)] min-h-[480px]'
          : 'h-[420px] sm:h-[520px] lg:h-[600px] xl:h-[640px]'
      }`}
    >
      <p className="sr-only" aria-live="polite">
        {`${dict.stage.activeCameraBadge}: ${presetLabel}. ${
          settings.showGrid ? dict.stage.gridStateOn : dict.stage.gridStateOff
        }. ${
          settings.showAxes ? dict.stage.axesStateOn : dict.stage.axesStateOff
        }. ${
          settings.wireframe ? dict.stage.wireframeStateOn : dict.stage.wireframeStateOff
        }.`}
      </p>

      {/* Top Overlay: Active Camera & Spatial Mode */}
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            data-testid="stage-active-camera-badge"
            className="px-2.5 py-1 bg-[#111111]/90 border border-white/15 text-[11px] font-mono uppercase tracking-[0.14em] text-white"
          >
            {dict.stage.activeCameraBadge}: {presetLabel}
          </span>
          <span className="px-2 py-1 bg-[#111111]/85 border border-white/10 text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
            {settings.showGrid ? dict.stage.gridStateOn : dict.stage.gridStateOff}
          </span>
          {settings.showAxes && (
            <span className="px-2 py-1 bg-[#111111]/85 border border-white/10 text-[10px] font-mono uppercase tracking-[0.14em] text-[#CE826D]">
              {dict.stage.axesStateOn}
            </span>
          )}
          {settings.wireframe && (
            <span className="px-2 py-1 bg-[#111111]/85 border border-[#A65D4A]/60 text-[10px] font-mono uppercase tracking-[0.14em] text-[#CE826D]">
              {dict.stage.wireframeStateOn}
            </span>
          )}
        </div>

        <span className="px-2.5 py-1 bg-[#111111]/90 border border-white/15 text-[10px] font-mono uppercase tracking-[0.16em] text-[#BDBDBD]">
          {source.code} · {telemetry.meshCount} MESHES
        </span>
      </div>

      {/* Interactive R3F Canvas — Fills 100% stage container across 375/768/1440px, On-Demand, DPR <= 1.5 */}
      {canRenderCanvas && (
        <div className="absolute inset-0 h-full w-full">
          <ModelViewerErrorBoundary
            resetKey={stageResetKey}
            onError={(err) => onStageRenderError?.(err)}
          >
            <Canvas
              key={stageResetKey}
              className="block h-full w-full"
              style={{ width: '100%', height: '100%', display: 'block' }}
              frameloop="demand"
              dpr={renderProfile.dpr}
              resize={{ scroll: false, debounce: { scroll: 0, resize: 50 } }}
              camera={{
                position: activePose.position,
                fov: 42,
                near: activePose.near,
                far: activePose.far,
              }}
              gl={{
                antialias: renderProfile.antialias,
                powerPreference: 'default',
                preserveDrawingBuffer: false,
              }}
              onCreated={handleCanvasCreated}
            >
              <StageSceneController
                scene={scene}
                telemetry={telemetry}
                settings={settings}
                onWebGLContextLost={onWebGLContextLost}
                onWebGLContextRestored={onWebGLContextRestored}
              />
            </Canvas>
          </ModelViewerErrorBoundary>
        </div>
      )}

      {/* Provenance Watermark positioned cleanly above floating controls dock */}
      <div className="pointer-events-none absolute bottom-[68px] left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
        <span
          data-testid="stage-provenance-watermark"
          className="px-2.5 py-1 bg-[#111111]/90 border border-white/12 text-[10px] font-mono uppercase tracking-[0.16em] text-[#CE826D]"
        >
          {source.origin === 'local_temporary'
            ? dict.stage.localTemporaryWatermark
            : dict.stage.demoWatermark}
        </span>
        <span className="hidden sm:inline-block px-2 py-1 bg-[#111111]/80 border border-white/10 text-[10px] font-mono uppercase tracking-[0.14em] text-[#9E9E9E]">
          {dict.stage.onDemandRenderingNote}
        </span>
      </div>
    </div>
  );
}

export default ModelViewerStage;
