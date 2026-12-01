export const ONBOARDING_STORAGE_KEY = 'oa_workspace_onboarding_v1';
export const ONBOARDING_UPDATED_EVENT = 'oa:onboarding-updated';
export const ONBOARDING_OPEN_REQUEST_EVENT = 'oa:onboarding-open-request';

export type OnboardingStatus = 'pending' | 'completed' | 'dismissed';

export interface OnboardingState {
  status: OnboardingStatus;
  updatedAt: string;
}

const VALID_STATUSES = new Set<OnboardingStatus>([
  'pending',
  'completed',
  'dismissed',
]);

function createDefaultState(): OnboardingState {
  return {
    status: 'pending',
    updatedAt: '',
  };
}

function emitOnboardingEvent(eventName: string): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(new CustomEvent(eventName));
}

export function loadOnboardingState(): OnboardingState {
  if (typeof window === 'undefined') {
    return createDefaultState();
  }
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    const parsed = JSON.parse(raw) as Partial<OnboardingState> | null;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.status !== 'string' ||
      !VALID_STATUSES.has(parsed.status as OnboardingStatus)
    ) {
      return createDefaultState();
    }
    return {
      status: parsed.status as OnboardingStatus,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return createDefaultState();
  }
}

export function saveOnboardingStatus(status: OnboardingStatus): OnboardingState {
  const next: OnboardingState = {
    status,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write errors in restricted browsing modes
    }
    emitOnboardingEvent(ONBOARDING_UPDATED_EVENT);
  }
  return next;
}

export function resetOnboardingState(): OnboardingState {
  const next = createDefaultState();
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors in restricted browsing modes
    }
    emitOnboardingEvent(ONBOARDING_UPDATED_EVENT);
  }
  return next;
}

export function requestOpenOnboardingGuide(): void {
  resetOnboardingState();
  emitOnboardingEvent(ONBOARDING_OPEN_REQUEST_EVENT);
}
