import {
  ArrowLeft,
  ChevronDown,
  Compass,
  LogOut,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWorkspaceSession } from '../../app/WorkspaceSessionContext';
import { DEMO_USERS } from '../../data/fixtures';
import { PROJECT_LIBRARY_STORAGE_KEY } from '../../data/projectLibraryRepository';
import { STORAGE_KEYS } from '../../data/sessionRepository';
import { STUDIO_DESK_STORAGE_KEY } from '../../data/studioDeskFixtures';
import { LanguageToggle } from '../../design-system/LanguageToggle';
import { PlateHeader } from '../../design-system/PlateHeader';
import { pickLocalized } from '../../locales';
import { formatStudioBaseLabel } from '../../utils/editorialFormatting';
import {
  loadOnboardingState,
  ONBOARDING_STORAGE_KEY,
  ONBOARDING_UPDATED_EVENT,
  requestOpenOnboardingGuide,
  type OnboardingStatus,
} from '../onboarding/onboardingState';
import { SHELL_STORAGE_KEYS } from '../workspace-shell/shellDemoState';
import { useOptionalWorkspaceShellUi } from '../workspace-shell/shellUiContext';

const LOCAL_DIAGNOSTIC_KEYS = [
  STORAGE_KEYS.SESSION,
  STORAGE_KEYS.PREFERENCES,
  SHELL_STORAGE_KEYS.NOTIFICATIONS,
  SHELL_STORAGE_KEYS.RAIL_COMPACT,
  STUDIO_DESK_STORAGE_KEY,
  PROJECT_LIBRARY_STORAGE_KEY,
  ONBOARDING_STORAGE_KEY,
] as const;

export function WorkspaceSettingsPage() {
  const {
    currentUser,
    preferences,
    language,
    t,
    setLanguage,
    setSkipWelcomeOnLogin,
    setReduceMotionOverride,
    switchRole,
    signOut,
    resetAllDemoData,
  } = useWorkspaceSession();
  const shellUi = useOptionalWorkspaceShellUi();
  const navigate = useNavigate();
  const skipLabelId = useId();
  const skipDescId = useId();
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus>(
    () => loadOnboardingState().status,
  );

  useEffect(() => {
    document.title = t.shell.settings.pageTitle;
  }, [t.shell.settings.pageTitle]);

  useEffect(() => {
    const syncStatus = () => {
      setOnboardingStatus(loadOnboardingState().status);
    };
    window.addEventListener(ONBOARDING_UPDATED_EVENT, syncStatus);
    return () => {
      window.removeEventListener(ONBOARDING_UPDATED_EVENT, syncStatus);
    };
  }, []);

  if (!currentUser) {
    return null;
  }

  const onboardingStatusLabel =
    onboardingStatus === 'completed'
      ? t.shell.settings.onboardingStatusCompleted
      : onboardingStatus === 'dismissed'
        ? t.shell.settings.onboardingStatusDismissed
        : t.shell.settings.onboardingStatusPending;

  const handleResetDemo = () => {
    resetAllDemoData();
    navigate('/login', { replace: true });
  };

  const handleSignOut = () => {
    signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-10 space-y-8">
      <PlateHeader
        eyebrow={t.shell.settings.eyebrow}
        title={t.shell.settings.heading}
        subtitle={t.shell.settings.description}
        demoBadgeLabel={t.common.localSavedBadge}
        actions={
          <Link
            to="/workspace"
            className="min-h-[44px] px-4 py-2 border border-white/16 bg-[#141414] hover:border-[#A65D4A] text-xs font-medium uppercase tracking-[0.16em] text-[#E0E0E0] hover:text-white inline-flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={14} strokeWidth={1.4} aria-hidden="true" />
            <span>{t.shell.availability.returnToDeskAction}</span>
          </Link>
        }
      />

      {/* Interface Preferences Matrix */}
      <section
        aria-labelledby="settings-interface-heading"
        className="border border-white/14 bg-[#141414] divide-y divide-white/10"
      >
        <div className="px-5 sm:px-7 py-4 bg-[#101010]">
          <h2
            id="settings-interface-heading"
            className="text-xs font-medium uppercase tracking-[0.20em] text-white"
          >
            {t.shell.settings.interfaceSection}
          </h2>
        </div>

        {/* Skip /welcome — Accessible Switch consistent with sibling 44px controls */}
        <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span
              id={skipLabelId}
              className="block text-sm font-medium text-white"
            >
              {t.shell.settings.welcomeToggleTitle}
            </span>
            <p id={skipDescId} className="text-xs text-[#BDBDBD]">
              {t.shell.settings.welcomeToggleDesc}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={preferences.skipWelcomeOnLogin}
            aria-labelledby={skipLabelId}
            aria-describedby={skipDescId}
            onClick={() =>
              setSkipWelcomeOnLogin(!preferences.skipWelcomeOnLogin)
            }
            className={`min-h-[44px] px-3.5 border inline-flex items-center gap-3 transition-colors cursor-pointer shrink-0 ${
              preferences.skipWelcomeOnLogin
                ? 'border-[#A65D4A] bg-[#181311] text-white'
                : 'border-white/14 bg-[#0D0D0D] text-[#BDBDBD] hover:text-white hover:border-white/28'
            }`}
          >
            <span
              aria-hidden="true"
              className={`relative inline-flex h-5 w-9 items-center border transition-colors ${
                preferences.skipWelcomeOnLogin
                  ? 'border-[#CE826D] bg-[#A65D4A]'
                  : 'border-white/20 bg-[#1B1B1B]'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 bg-white transition-transform ${
                  preferences.skipWelcomeOnLogin
                    ? 'translate-x-[17px]'
                    : 'translate-x-[2px]'
                }`}
              />
            </span>
            <span className="text-xs font-mono uppercase tracking-[0.14em]">
              {preferences.skipWelcomeOnLogin
                ? t.shell.settings.welcomeToggleOn
                : t.shell.settings.welcomeToggleOff}
            </span>
          </button>
        </div>

        {/* Reduced motion */}
        <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-medium text-white">
              {t.shell.settings.motionTitle}
            </h3>
            <p className="text-xs text-[#BDBDBD]">
              {t.shell.settings.motionDesc}
            </p>
          </div>

          <div
            role="group"
            aria-label={t.shell.settings.motionTitle}
            className="inline-flex border border-white/14 bg-[#0D0D0D] shrink-0"
          >
            <button
              type="button"
              onClick={() => setReduceMotionOverride('system')}
              aria-pressed={preferences.reduceMotionOverride === 'system'}
              className={`min-h-[44px] px-3.5 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                preferences.reduceMotionOverride === 'system'
                  ? 'bg-[#A65D4A] text-white'
                  : 'text-[#BDBDBD] hover:text-white'
              }`}
            >
              {t.shell.settings.motionSystemBtn}
            </button>
            <button
              type="button"
              onClick={() => setReduceMotionOverride('reduce')}
              aria-pressed={preferences.reduceMotionOverride === 'reduce'}
              className={`min-h-[44px] px-3.5 border-l border-white/12 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                preferences.reduceMotionOverride === 'reduce'
                  ? 'bg-[#A65D4A] text-white'
                  : 'text-[#BDBDBD] hover:text-white'
              }`}
            >
              {t.shell.settings.motionReduceBtn}
            </button>
          </div>
        </div>

        {/* Rail state on desktop */}
        {shellUi && (
          <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-white">
                {t.shell.settings.railTitle}
              </h3>
              <p className="text-xs text-[#BDBDBD]">
                {t.shell.settings.railDesc}
              </p>
            </div>

            <div
              role="group"
              aria-label={t.shell.settings.railTitle}
              className="inline-flex border border-white/14 bg-[#0D0D0D] shrink-0"
            >
              <button
                type="button"
                onClick={() => shellUi.setRailCompact(false)}
                aria-pressed={!shellUi.railCompact}
                className={`min-h-[44px] px-3.5 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  !shellUi.railCompact
                    ? 'bg-[#A65D4A] text-white'
                    : 'text-[#BDBDBD] hover:text-white'
                }`}
              >
                {t.shell.settings.railExpandedBtn}
              </button>
              <button
                type="button"
                onClick={() => shellUi.setRailCompact(true)}
                aria-pressed={shellUi.railCompact}
                className={`min-h-[44px] px-3.5 border-l border-white/12 text-xs uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  shellUi.railCompact
                    ? 'bg-[#A65D4A] text-white'
                    : 'text-[#BDBDBD] hover:text-white'
                }`}
              >
                {t.shell.settings.railCompactBtn}
              </button>
            </div>
          </div>
        )}

        {/* Studio Onboarding Guide Restart */}
        <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-medium text-white">
                {t.shell.settings.onboardingTitle}
              </h3>
              <span
                data-testid="settings-onboarding-status"
                className="text-[10px] font-mono uppercase tracking-[0.14em] px-2 py-0.5 border border-white/14 bg-[#101010] text-[#CE826D]"
              >
                {onboardingStatusLabel}
              </span>
            </div>
            <p className="text-xs text-[#BDBDBD]">
              {t.shell.settings.onboardingDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={requestOpenOnboardingGuide}
            className="min-h-[44px] px-4 py-2 border border-[#A65D4A]/70 bg-[#181311] hover:border-[#CE826D] text-xs font-medium uppercase tracking-[0.14em] text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Compass size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.shell.settings.onboardingRestartBtn}</span>
          </button>
        </div>

        {/* Language (compact row explicitly linked to top-bar PT | EN) */}
        <div className="px-5 sm:px-7 py-4 bg-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-[#E0E0E0]">
              {t.shell.settings.languageTitle}
            </h3>
            <p className="text-xs text-[#9E9E9E]">
              {t.shell.settings.languageDesc}
            </p>
          </div>
          <LanguageToggle
            language={language}
            onChange={setLanguage}
            ptAriaLabel={t.common.switchToPt}
            enAriaLabel={t.common.switchToEn}
          />
        </div>
      </section>

      {/* Active Demo Profile Simulator */}
      <section
        aria-labelledby="settings-roles-heading"
        className="border border-white/12 bg-[#141414] p-5 sm:p-7 space-y-4"
      >
        <h2
          id="settings-roles-heading"
          className="text-xs font-medium uppercase tracking-[0.20em] text-white"
        >
          {t.workspaceGate.switchRoleHeading}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {DEMO_USERS.map((item) => {
            const active = item.id === currentUser.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchRole(item.role)}
                aria-pressed={active}
                className={`min-h-[54px] p-3 text-left border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#A65D4A] bg-[#A65D4A]/16 text-white'
                    : 'border-white/12 bg-[#101010] text-[#BDBDBD] hover:text-white hover:border-white/30'
                }`}
              >
                <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#CE826D]">
                  {item.code} · {formatStudioBaseLabel(item.studioBase, language)}
                </span>
                <span className="mt-0.5 block text-xs font-medium text-white truncate">
                  {item.name}
                </span>
                <span className="mt-0.5 block text-[11px] text-[#BDBDBD] truncate">
                  {pickLocalized(item.roleLabel, language)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Collapsible Local Technical Diagnostics (<details>) */}
      <details
        data-testid="settings-technical-diagnostics"
        className="group border border-white/12 bg-[#0E0E0E]"
      >
        <summary className="min-h-[48px] px-5 sm:px-7 py-3.5 flex items-center justify-between gap-3 cursor-pointer list-none select-none hover:bg-[#141414] transition-colors">
          <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#E0E0E0]">
            <ShieldCheck
              size={15}
              strokeWidth={1.4}
              className="text-[#A65D4A] shrink-0"
              aria-hidden="true"
            />
            <span>{t.shell.settings.storageAuditTitle}</span>
          </span>
          <span className="flex items-center gap-2 text-[11px] font-mono text-[#BDBDBD] shrink-0">
            <span className="tabular-nums">
              {LOCAL_DIAGNOSTIC_KEYS.length}{' '}
              {t.shell.settings.storageKeysCountSuffix}
            </span>
            <ChevronDown
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
              className="transition-transform group-open:rotate-180"
            />
          </span>
        </summary>

        <div className="px-5 sm:px-7 pb-5 pt-3 border-t border-white/10 space-y-3">
          <p className="text-xs text-[#E6E6E6]">
            {t.shell.settings.storageZeroPassword}
          </p>
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#B8B8B8]">
              {t.shell.settings.activeStorageKeysLabel}
            </p>
            <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs font-mono text-[#BDBDBD]">
              {LOCAL_DIAGNOSTIC_KEYS.map((key) => (
                <li
                  key={key}
                  className="border border-white/10 bg-[#141414] px-3 py-2 break-all"
                >
                  {key}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </details>

      {/* Clearly Separated Session & Destructive Demo Reset Zone */}
      <section
        aria-labelledby="settings-session-actions-heading"
        data-testid="settings-session-actions"
        className="border border-[#A65D4A]/35 bg-[#120F0E] p-5 sm:p-7 space-y-4"
      >
        <div className="space-y-1">
          <h2
            id="settings-session-actions-heading"
            className="text-xs font-medium uppercase tracking-[0.20em] text-white"
          >
            {t.shell.settings.storageResetTitle}
          </h2>
          <p className="text-xs text-[#CCCCCC]">
            {t.shell.settings.storageResetScopeNote}
          </p>
        </div>

        <div className="pt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[44px] px-4 py-2.5 border border-white/18 bg-[#141414] hover:border-[#A65D4A] text-xs font-medium uppercase tracking-[0.16em] text-[#E0E0E0] hover:text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut size={14} strokeWidth={1.4} aria-hidden="true" />
            <span>{t.common.logout}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="min-h-[44px] px-4 py-2.5 border border-[#A65D4A]/60 bg-[#1A1210] hover:border-[#E58573] text-xs font-medium uppercase tracking-[0.16em] text-[#F0D6CE] hover:text-[#E58573] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw size={14} strokeWidth={1.4} aria-hidden="true" />
            <span>{t.common.resetDemoData}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
