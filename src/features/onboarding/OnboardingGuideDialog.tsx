import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { useCallback, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { AppLanguage, DemoUser } from '../../data/types';
import { useDialogFocusTrap } from '../../design-system/useDialogFocusTrap';
import { formatStudioBaseLabel } from '../../utils/editorialFormatting';
import { ONBOARDING_COPY } from './onboardingCopy';

interface OnboardingGuideDialogProps {
  open: boolean;
  language: AppLanguage;
  currentUser: DemoUser | null;
  onComplete: () => void;
  onDismiss: () => void;
}

/**
 * Interactive 4-step native O+A orientation dialog (`ADR-008` compliant):
 * portal, `useDialogFocusTrap`, `inert` background neutralization, Escape to close,
 * opener focus restoration, reduced-motion safe, responsive 375/768/1440px, 100% PT/EN.
 */
export function OnboardingGuideDialog({
  open,
  language,
  currentUser,
  onComplete,
  onDismiss,
}: OnboardingGuideDialogProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const titleId = useId();
  const descId = useId();
  const portalRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const primaryActionRef = useRef<HTMLButtonElement | null>(null);

  const handleDismiss = useCallback(() => {
    setStepIndex(0);
    onDismiss();
  }, [onDismiss]);

  const handleComplete = useCallback(() => {
    setStepIndex(0);
    onComplete();
  }, [onComplete]);

  useDialogFocusTrap({
    open,
    containerRef: dialogRef,
    portalRef,
    initialFocusRef: primaryActionRef,
    onClose: handleDismiss,
  });

  if (!open) {
    return null;
  }

  const copy = ONBOARDING_COPY[language].dialog;
  const totalSteps = copy.steps.length;
  const currentStep = copy.steps[stepIndex] ?? copy.steps[0];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === totalSteps - 1;
  const roleTip = currentUser ? copy.roleTips[currentUser.role] : null;

  return createPortal(
    <div
      ref={portalRef}
      data-oa-dialog-portal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-3 sm:px-4 py-4 sm:py-6"
      onClick={handleDismiss}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        data-testid="onboarding-guide-dialog"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-xl max-h-[90dvh] overflow-y-auto border border-white/18 bg-[#111111] p-5 sm:p-7 text-white shadow-2xl focus:outline-none space-y-5"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 oa-hairline-b">
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] font-mono uppercase tracking-[0.20em] text-[#CE826D]">
              {copy.eyebrow}
            </p>
            <h2
              id={titleId}
              className="text-xl sm:text-2xl font-light tracking-tight text-white"
            >
              {currentStep.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={copy.closeAria}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/14 text-[#BDBDBD] hover:text-white hover:border-white/30 transition-colors cursor-pointer shrink-0"
          >
            <X size={18} strokeWidth={1.3} aria-hidden="true" />
          </button>
        </div>

        {/* 4-Step Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.16em]">
            <span className="text-[#CE826D]">{currentStep.stepCode}</span>
            <span className="text-[#BDBDBD]">
              {copy.stepOfLabel(stepIndex + 1, totalSteps)}
            </span>
          </div>
          <div
            aria-hidden="true"
            className="grid grid-cols-4 gap-1.5"
          >
            {copy.steps.map((step, index) => (
              <span
                key={step.stepCode}
                className={`h-1 ${
                  index <= stepIndex ? 'bg-[#A65D4A]' : 'bg-white/14'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Step Body */}
        <div id={descId} className="space-y-4 text-sm leading-relaxed text-[#E0E0E0]">
          <p>{currentStep.summary}</p>

          {isFirstStep && currentUser && roleTip && (
            <div
              data-testid="onboarding-role-tip"
              className="border-l-2 border-[#A65D4A] bg-[#171311] px-3.5 py-2.5 space-y-1"
            >
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#CE826D]">
                {copy.roleContextLabel} · {currentUser.code} ·{' '}
                {formatStudioBaseLabel(currentUser.studioBase, language)}
              </p>
              <p className="text-xs text-[#E6E6E6] leading-relaxed">{roleTip}</p>
            </div>
          )}

          <ul className="space-y-2">
            {currentStep.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 border border-white/10 bg-[#151515] px-3.5 py-2.5 text-xs sm:text-sm text-[#DEDEDE]"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 bg-[#CE826D] shrink-0"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer Controls */}
        <div className="pt-4 oa-hairline-t flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleDismiss}
            className="min-h-[44px] px-3.5 py-2 border border-white/16 bg-[#0E0E0E] hover:border-white/35 text-xs font-medium uppercase tracking-[0.14em] text-[#BDBDBD] hover:text-white transition-colors cursor-pointer"
          >
            {copy.dismissBtn}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isFirstStep}
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              className="min-h-[44px] px-3.5 py-2 border border-white/16 bg-[#141414] hover:border-[#A65D4A] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium uppercase tracking-[0.14em] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{copy.previousBtn}</span>
            </button>

            {isLastStep ? (
              <button
                ref={primaryActionRef}
                type="button"
                onClick={handleComplete}
                className="min-h-[44px] px-4 py-2 bg-[#A65D4A] hover:bg-[#B86B57] text-xs font-medium uppercase tracking-[0.16em] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Check size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>{copy.finishBtn}</span>
              </button>
            ) : (
              <button
                ref={primaryActionRef}
                type="button"
                onClick={() =>
                  setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1))
                }
                className="min-h-[44px] px-4 py-2 bg-[#A65D4A] hover:bg-[#B86B57] text-xs font-medium uppercase tracking-[0.16em] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{copy.nextBtn}</span>
                <ArrowRight size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
