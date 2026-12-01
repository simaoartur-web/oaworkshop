import { ArrowUpRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEPARTMENTS } from '../../../data/fixtures';
import type { CanonicalProjectRecord } from '../../../data/projectLibraryTypes';
import type { TechnicalReferenceRecord } from '../../../data/studioStructureTypes';
import type { AppLanguage } from '../../../data/types';
import { pickLocalized } from '../../../locales';
import type { StudioStructureDictionary } from '../i18n';
import {
  CATEGORY_SHORT_CODE,
  TechnicalCategoryPattern,
} from './TechnicalCategoryPattern';

export type TechnicalLibraryViewMode = 'catalog' | 'compact';

interface TechnicalReferenceCardProps {
  item: TechnicalReferenceRecord;
  viewMode: TechnicalLibraryViewMode;
  isHighlighted: boolean;
  isSelected: boolean;
  language: AppLanguage;
  dict: StudioStructureDictionary;
  projectById: ReadonlyMap<string, CanonicalProjectRecord>;
  onSelectDetail: (item: TechnicalReferenceRecord) => void;
}

export function TechnicalReferenceCard({
  item,
  viewMode,
  isHighlighted,
  isSelected,
  language,
  dict,
  projectById,
  onSelectDetail,
}: TechnicalReferenceCardProps) {
  const dept = DEPARTMENTS[item.departmentId];
  const categoryCode = CATEGORY_SHORT_CODE[item.category];
  const isEmphasized = isSelected || isHighlighted;

  if (viewMode === 'compact') {
    return (
      <article
        data-testid={`tech-ref-card-${item.id}`}
        data-view-mode="compact"
        className={`border p-3.5 sm:px-4 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
          isEmphasized
            ? 'border-[#A65D4A] bg-[#181311]'
            : 'border-white/12 bg-[#111111] hover:border-white/28'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em]">
            <span className="px-1.5 py-0.5 border border-[#A65D4A]/60 bg-[#A65D4A]/14 text-[#CE826D] font-semibold">
              {categoryCode}
            </span>
            <span className="text-white font-semibold">{item.code}</span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span className="text-[#BDBDBD]">{item.standardsTag}</span>
            {dept && (
              <>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#9E9E9E]">{dept.code}</span>
              </>
            )}
          </div>

          <h2 className="text-sm sm:text-base font-medium text-white leading-snug">
            {pickLocalized(item.title, language)}
          </h2>

          <p className="text-xs text-[#BDBDBD] line-clamp-1">
            {pickLocalized(item.originRegion, language)} —{' '}
            {pickLocalized(item.summary, language)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {item.relatedProjectIds.map((projId) => {
            const proj = projectById.get(projId);
            return (
              <Link
                key={projId}
                to={`/workspace/projects/${projId}`}
                className="min-h-[44px] px-2.5 py-2 border border-white/16 bg-[#141414] hover:border-[#A65D4A] text-[11px] font-mono uppercase tracking-[0.12em] text-white inline-flex items-center gap-1 transition-colors"
              >
                <span>{proj ? proj.identity.code : projId}</span>
                <ArrowUpRight size={12} strokeWidth={1.6} aria-hidden="true" />
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectDetail(item)}
            aria-pressed={isSelected}
            className={`min-h-[44px] px-3 py-2 border text-[11px] font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              isSelected
                ? 'border-[#A65D4A] bg-[#A65D4A] text-white'
                : 'border-white/18 bg-[#161616] hover:border-[#A65D4A] text-[#E0E0E0] hover:text-white'
            }`}
          >
            <FileText size={12} strokeWidth={1.5} aria-hidden="true" />
            <span>{dict.library.openDetailCta}</span>
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      data-testid={`tech-ref-card-${item.id}`}
      data-view-mode="catalog"
      className={`border flex flex-col justify-between transition-colors ${
        isEmphasized
          ? 'border-[#A65D4A] bg-[#181311]'
          : 'border-white/12 bg-[#111111] hover:border-white/26'
      }`}
    >
      <div>
        {/* Architectural Drafting Header Strip */}
        <div className="relative h-12 sm:h-14 overflow-hidden oa-hairline-b bg-[#0A0A0A]">
          <TechnicalCategoryPattern
            category={item.category}
            className="absolute inset-0"
          />
          <div className="relative z-10 h-full px-3.5 sm:px-4 flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.14em]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-1.5 py-0.5 border border-[#A65D4A]/70 bg-[#0D0D0D]/90 text-[#CE826D] font-semibold shrink-0">
                {categoryCode}
              </span>
              <span className="text-white font-semibold truncate">
                {item.code}
              </span>
            </div>
            <span className="px-2 py-0.5 border border-white/16 bg-[#0D0D0D]/90 text-[10px] text-[#E0E0E0] whitespace-nowrap shrink-0">
              {item.origin === 'local-created'
                ? dict.library.card.localCreatedBadge
                : dict.library.card.seedReferenceBadge}
            </span>
          </div>
        </div>

        {/* Structured Technical Body */}
        <div className="p-3.5 sm:p-5 space-y-3 sm:space-y-3.5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
              <span>{dict.categories[item.category]}</span>
              {dept && (
                <>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span className="text-[#CE826D]">{dept.code}</span>
                </>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-light text-white leading-snug">
              {pickLocalized(item.title, language)}
            </h2>
            <p className="text-xs sm:text-sm text-[#CCCCCC] leading-relaxed line-clamp-2">
              {pickLocalized(item.summary, language)}
            </p>
          </div>

          {/* Key Metadata Strip: Standards & Origin/Climate */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 oa-hairline-t text-xs">
            <div className="border border-white/10 bg-[#0D0D0D] px-3 py-2">
              <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
                {dict.library.card.standardsLabel}
              </dt>
              <dd className="mt-0.5 font-mono text-[#F0F0F0] break-words">
                {item.standardsTag}
              </dd>
            </div>
            <div className="border border-white/10 bg-[#0D0D0D] px-3 py-2">
              <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
                {dict.library.card.originLabel}
              </dt>
              <dd className="mt-0.5 text-[#E0E0E0]">
                {pickLocalized(item.originRegion, language)}
              </dd>
            </div>
          </dl>

          {/* Compact Technical Spec Excerpt */}
          <div className="pt-2 oa-hairline-t text-xs">
            <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#CE826D]">
              {dict.library.card.specsLabel}
            </p>
            <p className="mt-0.5 font-mono text-[#D8D8D8] leading-relaxed line-clamp-2">
              {pickLocalized(item.technicalSpecs, language)}
            </p>
          </div>
        </div>
      </div>

      {/* Footer: Related Projects + Inspect Detail Sheet (>= 44px touch targets) */}
      <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-[#0C0C0C] oa-hairline-t flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {item.relatedProjectIds.length === 0 ? (
            <span className="text-[11px] text-[#9E9E9E]">
              {dict.library.card.noRelatedProjects}
            </span>
          ) : (
            item.relatedProjectIds.map((projId) => {
              const proj = projectById.get(projId);
              return (
                <Link
                  key={projId}
                  to={`/workspace/projects/${projId}`}
                  className="min-h-[44px] px-2.5 py-2 border border-white/18 bg-[#141414] hover:border-[#A65D4A] text-[11px] font-mono uppercase tracking-[0.12em] text-white inline-flex items-center gap-1 transition-colors"
                >
                  <span>{proj ? proj.identity.code : projId}</span>
                  <ArrowUpRight size={12} strokeWidth={1.6} aria-hidden="true" />
                </Link>
              );
            })
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectDetail(item)}
          aria-pressed={isSelected}
          className={`min-h-[44px] px-3 py-2 border text-[11px] font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
            isSelected
              ? 'border-[#A65D4A] bg-[#A65D4A] text-white'
              : 'border-white/18 bg-[#141414] hover:border-[#A65D4A] text-[#E0E0E0] hover:text-white'
          }`}
        >
          <FileText size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>{dict.library.openDetailCta}</span>
        </button>
      </div>
    </article>
  );
}
