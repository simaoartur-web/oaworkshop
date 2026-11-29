import {
  Axis3d,
  Box,
  Focus,
  Grid3x3,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useState } from 'react';
import type { AppLanguage } from '../../data/types';
import type { ModelCameraPreset } from './contracts';
import { getModelViewerDictionary } from './i18n';

export interface ModelViewerControlsProps {
  language?: AppLanguage;
  activePreset: ModelCameraPreset;
  showGrid: boolean;
  showAxes: boolean;
  wireframe: boolean;
  disabled?: boolean;
  floating?: boolean;
  immersive?: boolean;
  onToggleImmersive?: () => void;
  onSelectPreset: (preset: ModelCameraPreset) => void;
  onRecenter: () => void;
  onResetInitialView: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleGrid: () => void;
  onToggleAxes: () => void;
  onToggleWireframe: () => void;
}

export function ModelViewerControls({
  language = 'pt',
  activePreset,
  showGrid,
  showAxes,
  wireframe,
  disabled = false,
  floating = false,
  immersive = false,
  onToggleImmersive,
  onSelectPreset,
  onRecenter,
  onResetInitialView,
  onZoomIn,
  onZoomOut,
  onToggleGrid,
  onToggleAxes,
  onToggleWireframe,
}: ModelViewerControlsProps) {
  const dict = getModelViewerDictionary(language);
  const [showHelp, setShowHelp] = useState(false);

  const cameraButtons: Array<{
    id: ModelCameraPreset;
    label: string;
    shortLabel: string;
  }> = [
    {
      id: 'isometric',
      label: dict.controls.isometricView,
      shortLabel: dict.controls.isometricShort,
    },
    {
      id: 'top',
      label: dict.controls.topView,
      shortLabel: dict.controls.topShort,
    },
    {
      id: 'front',
      label: dict.controls.frontView,
      shortLabel: dict.controls.frontShort,
    },
    {
      id: 'side',
      label: dict.controls.sideView,
      shortLabel: dict.controls.sideShort,
    },
  ];

  return (
    <div
      data-testid="model-viewer-controls"
      data-floating={String(floating)}
      className={`w-full border border-white/15 ${
        floating ? 'bg-[#0A0A0A]/95' : 'bg-[#111111]'
      }`}
    >
      {showHelp && (
        <div
          data-testid="model-viewer-help-drawer"
          className="px-3.5 py-2.5 bg-[#141414] border-b border-white/12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs text-[#E0E0E0]"
        >
          <div className="sm:col-span-2 lg:col-span-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#CE826D]">
              {dict.controls.helpTitle}
            </p>
          </div>
          <p className="leading-relaxed text-[#BDBDBD]">{dict.controls.helpRotate}</p>
          <p className="leading-relaxed text-[#BDBDBD]">{dict.controls.helpZoom}</p>
          <p className="leading-relaxed text-[#BDBDBD]">{dict.controls.helpPan}</p>
          <p className="leading-relaxed text-[#BDBDBD]">{dict.controls.helpKeyboard}</p>
        </div>
      )}

      <div
        role="toolbar"
        aria-label={dict.controls.toolbarLabel}
        className="p-1.5 flex flex-nowrap items-center justify-between gap-1.5 overflow-x-auto"
      >
        {/* Camera Presets */}
        <div
          role="group"
          aria-label={dict.controls.cameraGroupLabel}
          className="flex flex-nowrap items-center gap-1 shrink-0"
        >
          {cameraButtons.map((btn) => {
            const isActive = activePreset === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                disabled={disabled}
                aria-pressed={isActive}
                aria-label={btn.label}
                title={btn.label}
                onClick={() => onSelectPreset(btn.id)}
                className={`min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-[11px] font-mono font-medium uppercase tracking-[0.12em] border transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                  isActive
                    ? 'bg-[#A65D4A] border-[#A65D4A] text-white'
                    : 'bg-[#181818] border-white/12 text-[#E0E0E0] hover:border-[#A65D4A]'
                }`}
              >
                <span>{btn.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <span aria-hidden="true" className="h-5 w-px bg-white/12 shrink-0" />

        {/* Framing & Zoom Controls */}
        <div
          role="group"
          aria-label={dict.controls.actionsGroupLabel}
          className="flex flex-nowrap items-center gap-1 shrink-0"
        >
          <button
            type="button"
            disabled={disabled}
            onClick={onRecenter}
            aria-label={dict.controls.recenterModel}
            title={dict.controls.recenterModel}
            className="min-h-[44px] min-w-[44px] px-2.5 py-1.5 bg-[#181818] border border-white/12 hover:border-[#A65D4A] text-[11px] font-medium uppercase tracking-[0.10em] text-[#E0E0E0] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Focus size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden xl:inline">{dict.controls.recenterModel}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onResetInitialView}
            aria-label={dict.controls.resetInitialView}
            title={dict.controls.resetInitialView}
            className="min-h-[44px] min-w-[44px] px-2.5 py-1.5 bg-[#181818] border border-white/12 hover:border-[#A65D4A] text-[11px] font-medium uppercase tracking-[0.10em] text-[#E0E0E0] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RotateCcw size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden 2xl:inline">{dict.controls.resetInitialView}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onZoomIn}
            aria-label={dict.controls.zoomIn}
            title={dict.controls.zoomIn}
            className="min-h-[44px] min-w-[44px] px-2 py-1.5 bg-[#181818] border border-white/12 hover:border-[#A65D4A] text-xs font-medium text-[#E0E0E0] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ZoomIn size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onZoomOut}
            aria-label={dict.controls.zoomOut}
            title={dict.controls.zoomOut}
            className="min-h-[44px] min-w-[44px] px-2 py-1.5 bg-[#181818] border border-white/12 hover:border-[#A65D4A] text-xs font-medium text-[#E0E0E0] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ZoomOut size={16} strokeWidth={1.6} aria-hidden="true" />
          </button>
        </div>

        <span aria-hidden="true" className="h-5 w-px bg-white/12 shrink-0" />

        {/* Spatial Overlays, Help & Immersive */}
        <div
          role="group"
          aria-label={dict.controls.spatialGroupLabel}
          className="flex flex-nowrap items-center gap-1 shrink-0"
        >
          <button
            type="button"
            disabled={disabled}
            aria-pressed={showGrid}
            aria-label={dict.controls.toggleGrid}
            title={dict.controls.toggleGrid}
            onClick={onToggleGrid}
            className={`min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.10em] border transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
              showGrid
                ? 'bg-[#222222] border-[#A65D4A] text-white'
                : 'bg-[#181818] border-white/12 text-[#BDBDBD] hover:border-white/30'
            }`}
          >
            <Grid3x3 size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden md:inline">{dict.controls.toggleGrid}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            aria-pressed={showAxes}
            aria-label={dict.controls.toggleAxes}
            title={dict.controls.toggleAxes}
            onClick={onToggleAxes}
            className={`min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.10em] border transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
              showAxes
                ? 'bg-[#222222] border-[#A65D4A] text-white'
                : 'bg-[#181818] border-white/12 text-[#BDBDBD] hover:border-white/30'
            }`}
          >
            <Axis3d size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden md:inline">{dict.controls.toggleAxes}</span>
          </button>

          <button
            type="button"
            disabled={disabled}
            aria-pressed={wireframe}
            aria-label={dict.controls.toggleWireframe}
            title={dict.controls.toggleWireframe}
            onClick={onToggleWireframe}
            className={`min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.10em] border transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
              wireframe
                ? 'bg-[#222222] border-[#A65D4A] text-white'
                : 'bg-[#181818] border-white/12 text-[#BDBDBD] hover:border-white/30'
            }`}
          >
            <Box size={15} strokeWidth={1.6} aria-hidden="true" />
            <span className="hidden lg:inline">{dict.controls.toggleWireframe}</span>
          </button>

          <button
            type="button"
            aria-expanded={showHelp}
            aria-label={dict.controls.toggleHelp}
            title={dict.controls.toggleHelp}
            onClick={() => setShowHelp((prev) => !prev)}
            className={`min-h-[44px] min-w-[44px] px-2 py-1.5 text-[11px] font-medium uppercase tracking-[0.10em] border transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
              showHelp
                ? 'bg-[#222222] border-[#A65D4A] text-white'
                : 'bg-[#181818] border-white/12 text-[#E0E0E0] hover:border-white/30'
            }`}
          >
            <HelpCircle size={15} strokeWidth={1.6} aria-hidden="true" />
          </button>

          {onToggleImmersive && (
            <button
              type="button"
              aria-pressed={immersive}
              aria-label={
                immersive
                  ? dict.controls.exitImmersive
                  : dict.controls.enterImmersive
              }
              title={
                immersive
                  ? dict.controls.exitImmersive
                  : dict.controls.enterImmersive
              }
              data-testid="model-viewer-immersive-toggle"
              onClick={onToggleImmersive}
              className={`min-h-[44px] min-w-[44px] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.10em] border transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                immersive
                  ? 'bg-[#A65D4A] border-[#A65D4A] text-white'
                  : 'bg-[#181818] border-white/15 text-white hover:border-[#A65D4A]'
              }`}
            >
              {immersive ? (
                <Minimize2 size={15} strokeWidth={1.6} aria-hidden="true" />
              ) : (
                <Maximize2 size={15} strokeWidth={1.6} aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {immersive
                  ? dict.controls.exitImmersive
                  : dict.controls.enterImmersive}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
