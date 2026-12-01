import { Compass, X } from 'lucide-react';
import type { AppLanguage } from '../../data/types';
import { ONBOARDING_COPY } from './onboardingCopy';

interface OnboardingBannerProps {
  language: AppLanguage;
  onStart: () => void;
  onDismiss: () => void;
}

/**
 * Discreet, non-blocking editorial orientation strip displayed on first visit
 * while onboarding status is `pending`. Never blocks page clicks or navigation.
 */
export function OnboardingBanner({
  language,
  onStart,
  onDismiss,
}: OnboardingBannerProps) {
  const copy = ONBOARDING_COPY[language].banner;

  return (
    <aside
      aria-label={copy.regionAria}
      data-testid="workspace-onboarding-banner"
      className="shrink-0 oa-hairline-b bg-[#161311] px-4 sm:px-6 lg:px-10 py-2.5 text-white"
    >
      <div className="w-full max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <Compass
            size={15}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-[#CE826D] shrink-0 mt-0.5 sm:mt-0"
          />
          <div className="min-w-0 flex flex-col lg:flex-row lg:items-center lg:gap-2.5">
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#CE826D] shrink-0">
              {copy.eyebrow}
            </span>
            <p className="text-xs text-[#E0E0E0] leading-snug">
              {copy.message}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onStart}
            className="min-h-[44px] px-3.5 py-2 bg-[#A65D4A] hover:bg-[#B86B57] text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {copy.startCta}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] px-3 py-2 border border-white/16 bg-[#111111] hover:border-white/35 text-xs font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <X size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{copy.dismissCta}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
