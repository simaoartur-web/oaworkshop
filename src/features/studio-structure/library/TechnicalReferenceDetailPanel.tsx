import { ArrowUpRight, X } from 'lucide-react';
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

interface TechnicalReferenceDetailPanelProps {
  item: TechnicalReferenceRecord;
  language: AppLanguage;
  dict: StudioStructureDictionary;
  projectById: ReadonlyMap<string, CanonicalProjectRecord>;
  onClose: () => void;
}

/**
 * Sticky contextual Technical Specification Sheet panel (R-14).
 * Displays full structured metadata without losing the active filter/list context.
 */
export function TechnicalReferenceDetailPanel({
  item,
  language,
  dict,
  projectById,
  onClose,
}: TechnicalReferenceDetailPanelProps) {
  const dept = DEPARTMENTS[item.departmentId];
  const categoryCode = CATEGORY_SHORT_CODE[item.category];

  return (
    <aside
      data-testid="technical-reference-detail-panel"
      aria-label={pickLocalized(item.title, language)}
      className="border border-[#A65D4A]/70 bg-[#111111] lg:sticky lg:top-6 overflow-hidden"
    >
      {/* Visual Plate Header */}
      <div className="relative h-16 overflow-hidden oa-hairline-b bg-[#090909]">
        <TechnicalCategoryPattern
          category={item.category}
          className="absolute inset-0"
        />
        <div className="relative z-10 h-full px-4 sm:px-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em]">
            <span className="px-1.5 py-0.5 border border-[#A65D4A] bg-[#0D0D0D]/90 text-[#CE826D] font-semibold">
              {categoryCode}
            </span>
            <span className="text-white font-semibold">{item.code}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.library.closeDetailAria}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/18 bg-[#0D0D0D]/90 text-[#E0E0E0] hover:text-white hover:border-[#A65D4A] transition-colors cursor-pointer"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Full Specification Content */}
      <div className="p-5 space-y-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#CE826D]">
            {dict.library.detailEyebrow} · {dict.categories[item.category]}
          </p>
          <h2 className="text-xl font-light text-white leading-snug">
            {pickLocalized(item.title, language)}
          </h2>
          <p className="text-xs sm:text-sm text-[#CCCCCC] leading-relaxed">
            {pickLocalized(item.summary, language)}
          </p>
        </div>

        <div className="border border-white/12 bg-[#0B0B0B] p-3.5 space-y-1">
          <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#CE826D]">
            {dict.library.card.specsLabel}
          </p>
          <p className="text-xs font-mono text-[#F0F0F0] leading-relaxed">
            {pickLocalized(item.technicalSpecs, language)}
          </p>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 oa-hairline-t text-xs">
          <div>
            <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
              {dict.library.card.standardsLabel}
            </dt>
            <dd className="mt-1 font-mono text-white">{item.standardsTag}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
              {dict.library.card.originLabel}
            </dt>
            <dd className="mt-1 text-[#E0E0E0]">
              {pickLocalized(item.originRegion, language)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
              {dict.library.card.citationLabel}
            </dt>
            <dd className="mt-1 text-[#D4D4D4]">
              {pickLocalized(item.referenceCitation, language)}
            </dd>
          </div>
        </dl>

        {/* Department & Related Projects */}
        <div className="pt-3 oa-hairline-t space-y-3">
          {dept && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
                {dict.library.filters.departmentLabel}
              </span>
              <Link
                to={`/workspace/departments?dept=${dept.id}`}
                className="min-h-[36px] px-2.5 py-1 border border-white/16 bg-[#141414] hover:border-[#A65D4A] text-[11px] font-mono uppercase tracking-[0.12em] text-white inline-flex items-center gap-1 transition-colors"
              >
                <span>
                  {dept.code} · {pickLocalized(dept.name, language)}
                </span>
                <ArrowUpRight size={12} strokeWidth={1.6} aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#BDBDBD]">
              {dict.library.card.relatedProjectsLabel}
            </p>
            {item.relatedProjectIds.length === 0 ? (
              <p className="text-xs text-[#9E9E9E]">
                {dict.library.card.noRelatedProjects}
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {item.relatedProjectIds.map((projId) => {
                  const proj = projectById.get(projId);
                  return (
                    <Link
                      key={projId}
                      to={`/workspace/projects/${projId}`}
                      className="min-h-[40px] px-3 py-1.5 border border-white/18 bg-[#141414] hover:border-[#A65D4A] text-xs font-mono text-white inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>
                        {proj
                          ? `${proj.identity.code} · ${pickLocalized(proj.editorial.title, language)}`
                          : projId}
                      </span>
                      <ArrowUpRight
                        size={12}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <p className="pt-3 oa-hairline-t text-[11px] text-[#9E9E9E] leading-relaxed">
          {dict.library.distinctNotice}
        </p>
      </div>
    </aside>
  );
}
