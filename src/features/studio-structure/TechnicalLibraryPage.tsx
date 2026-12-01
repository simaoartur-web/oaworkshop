import { LayoutGrid, Plus, Rows3, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useWorkspaceSession } from '../../app/WorkspaceSessionContext';
import { DEPARTMENTS } from '../../data/fixtures';
import type {
  CreateTechnicalReferenceInput,
  TechnicalLibraryCategory,
  TechnicalReferenceRecord,
} from '../../data/studioStructureTypes';
import type { DepartmentId } from '../../data/types';
import {
  FILTER_CONTROL_CLASS,
  FILTER_LABEL_CLASS,
  FilterBar,
} from '../../design-system/FilterBar';
import { PlateHeader } from '../../design-system/PlateHeader';
import { pickLocalized } from '../../locales';
import { useProjectLibrary } from '../project-library/useProjectLibrary';
import { STUDIO_STRUCTURE_I18N } from './i18n';
import {
  CATEGORY_SHORT_CODE,
  TechnicalCategoryPattern,
} from './library/TechnicalCategoryPattern';
import {
  TechnicalReferenceCard,
  type TechnicalLibraryViewMode,
} from './library/TechnicalReferenceCard';
import { TechnicalReferenceDetailPanel } from './library/TechnicalReferenceDetailPanel';
import { TechnicalReferenceDialog } from './TechnicalReferenceDialog';
import { useStudioStructure } from './useStudioStructure';

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const ALL_CATEGORIES: readonly TechnicalLibraryCategory[] = [
  'material',
  'constructive_system',
  'technical_study',
];

const VALID_DEPARTMENTS = new Set<DepartmentId>(
  Object.keys(DEPARTMENTS) as DepartmentId[],
);

export function TechnicalLibraryPage() {
  const { currentUser, language } = useWorkspaceSession();
  const { projects } = useProjectLibrary();
  const {
    technicalReferences,
    createTechnicalReference,
    getTechnicalReferenceById,
  } = useStudioStructure();
  const [searchParams, setSearchParams] = useSearchParams();
  const dict = STUDIO_STRUCTURE_I18N[language];

  const rawDeptParam = searchParams.get('dept');
  const departmentFilter: 'all' | DepartmentId =
    rawDeptParam && VALID_DEPARTMENTS.has(rawDeptParam as DepartmentId)
      ? (rawDeptParam as DepartmentId)
      : 'all';
  const rawProjectParam = searchParams.get('project')?.trim() ?? '';
  const projectFilter: string = rawProjectParam || 'all';

  const [categoryFilter, setCategoryFilter] = useState<
    'all' | TechnicalLibraryCategory
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<TechnicalLibraryViewMode>('catalog');
  const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
  const [isDesktopSplit, setIsDesktopSplit] = useState<boolean>(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return true;
    }
    return window.matchMedia('(min-width: 1280px)').matches;
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(min-width: 1280px)');
    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktopSplit(event.matches);
    };
    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
    };
  }, []);
  const [dismissedInvalidRef, setDismissedInvalidRef] = useState<string | null>(
    null,
  );
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  useEffect(() => {
    document.title = dict.library.pageTitle;
  }, [dict.library.pageTitle]);

  const rawUrlRef = searchParams.get('ref')?.trim() ?? '';
  const urlMatchedRef = useMemo(
    () => (rawUrlRef ? getTechnicalReferenceById(rawUrlRef) : null),
    [getTechnicalReferenceById, rawUrlRef],
  );
  const invalidUrlRef =
    rawUrlRef && !urlMatchedRef && dismissedInvalidRef !== rawUrlRef
      ? rawUrlRef
      : null;

  const clearUrlRefParam = useCallback(() => {
    setSearchParams(
      (prev) => {
        if (!prev.has('ref')) {
          return prev;
        }
        const next = new URLSearchParams(prev);
        next.delete('ref');
        return next;
      },
      { replace: true },
    );
  }, [setSearchParams]);

  const projectById = useMemo(() => {
    const map = new Map(projects.map((p) => [p.identity.id, p]));
    return map;
  }, [projects]);

  const categoryCounts = useMemo(() => {
    const counts: Record<TechnicalLibraryCategory, number> = {
      material: 0,
      constructive_system: 0,
      technical_study: 0,
    };
    for (const item of technicalReferences) {
      counts[item.category] += 1;
    }
    return counts;
  }, [technicalReferences]);

  const filteredReferences = useMemo(() => {
    const query = normalizeSearch(searchQuery);
    return technicalReferences.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      if (
        departmentFilter !== 'all' &&
        item.departmentId !== departmentFilter
      ) {
        return false;
      }
      if (
        projectFilter !== 'all' &&
        !item.relatedProjectIds.includes(projectFilter)
      ) {
        return false;
      }
      if (query) {
        const haystack = normalizeSearch(
          [
            item.code,
            item.title.pt,
            item.title.en,
            item.summary.pt,
            item.summary.en,
            item.technicalSpecs.pt,
            item.technicalSpecs.en,
            item.originRegion.pt,
            item.originRegion.en,
            item.standardsTag,
            item.referenceCitation.pt,
            item.referenceCitation.en,
          ].join(' '),
        );
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [
    categoryFilter,
    departmentFilter,
    projectFilter,
    searchQuery,
    technicalReferences,
  ]);

  const activeDetailItem = useMemo(
    () =>
      selectedDetailId
        ? (filteredReferences.find((item) => item.id === selectedDetailId) ??
          null)
        : null,
    [filteredReferences, selectedDetailId],
  );

  const handleToggleDetail = useCallback((item: TechnicalReferenceRecord) => {
    setSelectedDetailId((prev) => (prev === item.id ? null : item.id));
  }, []);

  const handleCreateReference = useCallback(
    (input: CreateTechnicalReferenceInput) => {
      createTechnicalReference(input);
      setLiveAnnouncement(dict.library.createdAnnouncement);
    },
    [createTechnicalReference, dict.library.createdAnnouncement],
  );

  const handleDepartmentFilterChange = (nextDept: 'all' | DepartmentId) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextDept === 'all') {
          next.delete('dept');
        } else {
          next.set('dept', nextDept);
        }
        return next;
      },
      { replace: true },
    );
  };

  const handleProjectFilterChange = (nextProject: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (nextProject === 'all' || !nextProject.trim()) {
          next.delete('project');
        } else {
          next.set('project', nextProject);
        }
        return next;
      },
      { replace: true },
    );
  };

  const handleResetFilters = () => {
    setCategoryFilter('all');
    setSearchQuery('');
    setSearchParams(
      (prev) => {
        if (!prev.has('dept') && !prev.has('project')) {
          return prev;
        }
        const next = new URLSearchParams(prev);
        next.delete('dept');
        next.delete('project');
        return next;
      },
      { replace: true },
    );
  };

  if (!currentUser) {
    return null;
  }

  const departmentEntries = Object.values(DEPARTMENTS);

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 space-y-6 text-white">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Canonical Plate Header with Top Registration CTA (R-14) */}
      <PlateHeader
        eyebrow={dict.library.eyebrow}
        title={dict.library.heading}
        subtitle={dict.library.subtitle}
        demoBadgeLabel={dict.common.localSavedBadge}
        actions={
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="min-h-[44px] px-4 py-2 bg-[#A65D4A] hover:bg-[#B86B57] text-xs font-medium uppercase tracking-[0.16em] text-white inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <Plus size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>{dict.library.newReferenceCta}</span>
          </button>
        }
      />

      {/* Metadata-only Architectural Notice */}
      <p className="text-xs text-[#CCCCCC] border-l-2 border-[#A65D4A] bg-[#141414] px-3.5 py-2.5">
        {dict.library.distinctNotice}
      </p>

      {/* Visual Editorial Category Index (MAT / SYS / EST) */}
      <section
        aria-label={dict.library.filters.categoryAria}
        data-testid="library-category-index"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        {ALL_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          const shortCode = CATEGORY_SHORT_CODE[cat];
          const count = categoryCounts[cat];
          return (
            <button
              key={cat}
              type="button"
              data-testid={`library-category-plate-${cat}`}
              onClick={() =>
                setCategoryFilter((prev) => (prev === cat ? 'all' : cat))
              }
              aria-pressed={active}
              className={`group text-left border overflow-hidden transition-colors cursor-pointer ${
                active
                  ? 'border-[#A65D4A] bg-[#181311]'
                  : 'border-white/12 bg-[#111111] hover:border-white/30'
              }`}
            >
              <div className="relative h-11 overflow-hidden oa-hairline-b bg-[#0A0A0A]">
                <TechnicalCategoryPattern
                  category={cat}
                  className="absolute inset-0"
                />
                <div className="relative z-10 h-full px-3.5 flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.16em]">
                  <span
                    className={`px-1.5 py-0.5 border font-semibold ${
                      active
                        ? 'border-[#A65D4A] bg-[#A65D4A] text-white'
                        : 'border-[#A65D4A]/65 bg-[#0D0D0D]/90 text-[#CE826D]'
                    }`}
                  >
                    {shortCode}
                  </span>
                  <span className="px-2 py-0.5 border border-white/14 bg-[#0D0D0D]/90 text-[10px] text-[#E0E0E0]">
                    {dict.library.sheetCountLabel(count)}
                  </span>
                </div>
              </div>
              <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-medium text-white tracking-wide">
                  {dict.categories[cat]}
                </span>
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 transition-colors ${
                    active ? 'bg-[#A65D4A]' : 'bg-white/15 group-hover:bg-white/35'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Invalid URL Deep-Link Notice */}
      {invalidUrlRef && (
        <div
          role="status"
          className="border border-[#A65D4A]/70 bg-[#1A1311] px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#F5F5F5]"
        >
          <p>
            {dict.library.spotlight.invalidNotice}{' '}
            <span className="font-mono text-[#E58573]">({invalidUrlRef})</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setDismissedInvalidRef(invalidUrlRef);
              clearUrlRefParam();
            }}
            aria-label={dict.common.clearHighlightAria}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/16 text-[#BDBDBD] hover:text-white cursor-pointer shrink-0"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Spotlight for ?ref=<id> */}
      {urlMatchedRef && (
        <section
          aria-labelledby="tech-ref-spotlight-heading"
          data-testid="tech-ref-spotlight"
          className="border border-[#A65D4A] bg-[#16110F] p-4 sm:p-5 space-y-2"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#CE826D]">
                {dict.library.spotlight.tag} · {urlMatchedRef.code}
              </p>
              <h2
                id="tech-ref-spotlight-heading"
                className="text-lg font-light text-white"
              >
                {pickLocalized(urlMatchedRef.title, language)}
              </h2>
              <p className="text-xs sm:text-sm text-[#CCCCCC]">
                {pickLocalized(urlMatchedRef.technicalSpecs, language)}
              </p>
            </div>
            <button
              type="button"
              onClick={clearUrlRefParam}
              aria-label={dict.common.clearHighlightAria}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center border border-white/18 text-[#BDBDBD] hover:text-white cursor-pointer shrink-0"
            >
              <X size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* Filter Bar with Category All Reset & Catalog / Compact View Switcher */}
      <FilterBar
        topSlot={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              aria-pressed={categoryFilter === 'all'}
              className={`min-h-[44px] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                categoryFilter === 'all'
                  ? 'border-[#A65D4A] bg-[#A65D4A] text-white'
                  : 'border-white/14 bg-[#101010] text-[#E0E0E0] hover:border-white/35'
              }`}
            >
              {dict.common.allOption}
            </button>

            <div
              role="group"
              aria-label={dict.library.viewSwitcherAria}
              className="inline-flex items-center border border-white/14 bg-[#101010]"
            >
              <button
                type="button"
                data-testid="library-view-catalog"
                onClick={() => setViewMode('catalog')}
                aria-pressed={viewMode === 'catalog'}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'catalog'
                    ? 'bg-[#A65D4A] text-white'
                    : 'text-[#D4D4D4] hover:text-white'
                }`}
              >
                <LayoutGrid size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>{dict.library.viewCatalogLabel}</span>
              </button>
              <button
                type="button"
                data-testid="library-view-compact"
                onClick={() => setViewMode('compact')}
                aria-pressed={viewMode === 'compact'}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.14em] inline-flex items-center gap-1.5 border-l border-white/14 transition-colors cursor-pointer ${
                  viewMode === 'compact'
                    ? 'bg-[#A65D4A] text-white'
                    : 'text-[#D4D4D4] hover:text-white'
                }`}
              >
                <Rows3 size={14} strokeWidth={1.5} aria-hidden="true" />
                <span>{dict.library.viewCompactLabel}</span>
              </button>
            </div>
          </div>
        }
        summaryText={`${dict.library.showingPrefix}: ${filteredReferences.length} / ${technicalReferences.length}`}
        hasActiveFilters={
          categoryFilter !== 'all' ||
          departmentFilter !== 'all' ||
          projectFilter !== 'all' ||
          searchQuery.trim().length > 0
        }
        resetLabel={dict.common.resetFilters}
        onReset={handleResetFilters}
        controlsGridClass="grid grid-cols-1 sm:grid-cols-3 gap-3"
        search={{
          id: 'library-filter-search',
          label: dict.library.filters.searchLabel,
          value: searchQuery,
          placeholder: dict.library.filters.searchPlaceholder,
          onChange: setSearchQuery,
        }}
      >
        <div>
          <label
            htmlFor="library-filter-department"
            className={FILTER_LABEL_CLASS}
          >
            {dict.library.filters.departmentLabel}
          </label>
          <select
            id="library-filter-department"
            value={departmentFilter}
            onChange={(e) =>
              handleDepartmentFilterChange(
                e.target.value as 'all' | DepartmentId,
              )
            }
            className={FILTER_CONTROL_CLASS}
          >
            <option value="all">{dict.common.allOption}</option>
            {departmentEntries.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.code} · {pickLocalized(dept.name, language)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="library-filter-project"
            className={FILTER_LABEL_CLASS}
          >
            {dict.library.filters.projectLabel}
          </label>
          <select
            id="library-filter-project"
            value={projectFilter}
            onChange={(e) => handleProjectFilterChange(e.target.value)}
            className={FILTER_CONTROL_CLASS}
          >
            <option value="all">{dict.common.allOption}</option>
            {projects.map((proj) => (
              <option key={proj.identity.id} value={proj.identity.id}>
                {proj.identity.code} ·{' '}
                {pickLocalized(proj.editorial.title, language)}
              </option>
            ))}
          </select>
        </div>
      </FilterBar>

      {/* Editorial Catalog / Compact Ledger + Contextual Full Technical Sheet */}
      {filteredReferences.length === 0 ? (
        <section
          role="status"
          className="border border-white/12 bg-[#141414] px-6 py-10 text-center space-y-3"
        >
          <h2 className="text-lg font-light text-white">
            {dict.library.emptyTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#BDBDBD] max-w-lg mx-auto">
            {dict.library.emptyBody}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="min-h-[44px] px-4 py-2 border border-white/18 bg-[#101010] hover:border-[#A65D4A] text-xs font-medium uppercase tracking-[0.14em] text-white cursor-pointer"
          >
            {dict.common.resetFilters}
          </button>
        </section>
      ) : activeDetailItem && isDesktopSplit ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div
            data-testid="technical-library-grid"
            className={`xl:col-span-7 ${
              viewMode === 'compact'
                ? 'space-y-2.5'
                : 'grid grid-cols-1 md:grid-cols-2 gap-4'
            }`}
          >
            {filteredReferences.map((item) => (
              <TechnicalReferenceCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                isHighlighted={urlMatchedRef?.id === item.id}
                isSelected={activeDetailItem.id === item.id}
                language={language}
                dict={dict}
                projectById={projectById}
                onSelectDetail={handleToggleDetail}
              />
            ))}
          </div>
          <div className="xl:col-span-5">
            <TechnicalReferenceDetailPanel
              item={activeDetailItem}
              language={language}
              dict={dict}
              projectById={projectById}
              mode="inline"
              onClose={() => setSelectedDetailId(null)}
            />
          </div>
        </div>
      ) : (
        <>
          <div
            data-testid="technical-library-grid"
            className={
              viewMode === 'compact'
                ? 'space-y-2.5'
                : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5'
            }
          >
            {filteredReferences.map((item) => (
              <TechnicalReferenceCard
                key={item.id}
                item={item}
                viewMode={viewMode}
                isHighlighted={urlMatchedRef?.id === item.id}
                isSelected={activeDetailItem?.id === item.id}
                language={language}
                dict={dict}
                projectById={projectById}
                onSelectDetail={handleToggleDetail}
              />
            ))}
          </div>
          {activeDetailItem && !isDesktopSplit && (
            <TechnicalReferenceDetailPanel
              item={activeDetailItem}
              language={language}
              dict={dict}
              projectById={projectById}
              mode="modal"
              onClose={() => setSelectedDetailId(null)}
            />
          )}
        </>
      )}

      <TechnicalReferenceDialog
        open={dialogOpen}
        projects={projects}
        defaultDepartmentId={
          departmentFilter === 'all' ? currentUser.departmentId : departmentFilter
        }
        language={language}
        onCreate={handleCreateReference}
        onClose={() => setDialogOpen(false)}
      />
    </div>
  );
}
