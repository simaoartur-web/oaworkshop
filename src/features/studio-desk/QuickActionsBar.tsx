import { ArrowUpRight, Eye, Filter } from 'lucide-react';
import type { DeskFilterScope } from '../../data/studioDeskTypes';
import type { StudioDeskDictionary } from './i18n';

interface QuickActionsBarProps {
  deskDict: StudioDeskDictionary;
  scope: DeskFilterScope;
  onScopeChange: (scope: DeskFilterScope) => void;
  onOpenNextPriority: () => void;
  hasNextOpenPriority: boolean;
  onInspectFeaturedBrief: () => void;
  hasFeaturedProject?: boolean;
  roleQuickLabel: string;
}

/**
 * Compact, single-tier Studio Desk workflow bar (R-06).
 * Eliminates the duplicate presentation-mode switcher (which lives directly in
 * ProjectOverviewPanel) and removes obsolete Phase 04/06 planned badges.
 */
export function QuickActionsBar({
  deskDict,
  scope,
  onScopeChange,
  onOpenNextPriority,
  hasNextOpenPriority,
  onInspectFeaturedBrief,
  hasFeaturedProject = true,
  roleQuickLabel,
}: QuickActionsBarProps) {
  const scopeOptions: { value: DeskFilterScope; label: string }[] = [
    { value: 'my_work', label: deskDict.quickActions.scopeMyWork },
    {
      value: 'role_focus',
      label: `${deskDict.quickActions.scopeRoleFocus} (${roleQuickLabel})`,
    },
    { value: 'all', label: deskDict.quickActions.scopeAll },
    { value: 'attention', label: deskDict.quickActions.scopeAttention },
  ];

  return (
    <section
      aria-label={deskDict.quickActions.barLabel}
      className="border border-white/12 bg-[#0D0D0D] px-4 sm:px-5 py-3 flex flex-col xl:flex-row xl:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenNextPriority}
          disabled={!hasNextOpenPriority}
          className={`min-h-[44px] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors ${
            hasNextOpenPriority
              ? 'bg-[#A65D4A] hover:bg-[#B86B57] text-white cursor-pointer'
              : 'border border-white/12 bg-[#161616] text-[#9E9E9E] cursor-not-allowed'
          }`}
        >
          <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" />
          <span>
            {hasNextOpenPriority
              ? deskDict.quickActions.openNextPriority
              : deskDict.quickActions.noOpenPriorities}
          </span>
        </button>

        <button
          type="button"
          onClick={onInspectFeaturedBrief}
          disabled={!hasFeaturedProject}
          className={`min-h-[44px] px-3.5 py-2 border text-xs font-medium uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors ${
            hasFeaturedProject
              ? 'border-white/18 bg-[#151515] hover:border-[#A65D4A] text-white cursor-pointer'
              : 'border-white/12 bg-[#141414] text-[#9E9E9E] cursor-not-allowed'
          }`}
        >
          <Eye size={14} strokeWidth={1.45} aria-hidden="true" />
          <span>
            {hasFeaturedProject
              ? deskDict.quickActions.openFeaturedBrief
              : deskDict.quickActions.noActiveFeaturedProject}
          </span>
        </button>
      </div>

      {/* Desk Personalization Scope Filter ('O meu trabalho' default first) */}
      <div
        role="group"
        aria-label={deskDict.quickActions.scopePrefix}
        className="flex flex-wrap items-center gap-1.5"
      >
        <span className="inline-flex items-center gap-1.5 pr-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#BDBDBD]">
          <Filter size={13} strokeWidth={1.4} aria-hidden="true" />
          <span>{deskDict.quickActions.scopePrefix}</span>
        </span>

        {scopeOptions.map((option) => {
          const active = scope === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onScopeChange(option.value)}
              aria-pressed={active}
              className={`min-h-[44px] px-3 py-1.5 text-xs tracking-[0.05em] border transition-colors cursor-pointer ${
                active
                  ? 'border-[#A65D4A] bg-[#A65D4A]/22 text-white font-medium'
                  : 'border-white/14 bg-[#141414] text-[#BDBDBD] hover:text-white hover:border-white/32'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
