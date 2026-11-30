import type { TechnicalLibraryCategory } from '../../../data/studioStructureTypes';

interface TechnicalCategoryPatternProps {
  category: TechnicalLibraryCategory;
  className?: string;
}

export const CATEGORY_SHORT_CODE: Readonly<
  Record<TechnicalLibraryCategory, string>
> = Object.freeze({
  material: 'MAT',
  constructive_system: 'SYS',
  technical_study: 'EST',
});

/**
 * Pure minimalist architectural SVG drafting patterns for Technical Library plates.
 * Never simulates real photographs — uses authentic tectonic hatch, grid, and climate-vector motifs.
 */
export function TechnicalCategoryPattern({
  category,
  className = '',
}: TechnicalCategoryPatternProps) {
  if (category === 'material') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 64"
        preserveAspectRatio="none"
        className={`w-full h-full pointer-events-none ${className}`}
        fill="none"
      >
        <rect width="320" height="64" fill="#0B0A09" />
        {/* Architectural earth/stone diagonal section hatching */}
        <path
          d="M-16 64 L48 0 M16 64 L80 0 M48 64 L112 0 M80 64 L144 0 M112 64 L176 0 M144 64 L208 0 M176 64 L240 0 M208 64 L272 0 M240 64 L304 0 M272 64 L336 0"
          stroke="rgba(255,255,255,0.065)"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="44"
          x2="320"
          y2="44"
          stroke="rgba(166,93,74,0.45)"
          strokeWidth="1"
        />
        <rect
          x="14"
          y="40"
          width="8"
          height="8"
          stroke="#CE826D"
          strokeWidth="1"
          fill="#0B0A09"
        />
      </svg>
    );
  }

  if (category === 'constructive_system') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 320 64"
        preserveAspectRatio="none"
        className={`w-full h-full pointer-events-none ${className}`}
        fill="none"
      >
        <rect width="320" height="64" fill="#0A0B0C" />
        {/* Orthogonal constructive assembly grid & double section wall ticks */}
        <path
          d="M40 0 V64 M100 0 V64 M160 0 V64 M220 0 V64 M280 0 V64 M0 20 H320 M0 44 H320"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="32"
          x2="320"
          y2="32"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
          strokeDasharray="6 4"
        />
        <path
          d="M94 26 L106 38 M214 26 L226 38"
          stroke="#CE826D"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  // technical_study ('EST')
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 64"
      preserveAspectRatio="none"
      className={`w-full h-full pointer-events-none ${className}`}
      fill="none"
    >
      <rect width="320" height="64" fill="#0B0B0B" />
      {/* Solar / climate envelope analysis datum arcs */}
      <path
        d="M0 52 Q80 14 160 34 T320 20"
        stroke="rgba(206,130,109,0.42)"
        strokeWidth="1.2"
      />
      <path
        d="M0 58 Q96 28 180 42 T320 34"
        stroke="rgba(255,255,255,0.10)"
        strokeWidth="1"
        strokeDasharray="3 4"
      />
      <line
        x1="160"
        y1="0"
        x2="160"
        y2="64"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
      />
      <circle cx="160" cy="34" r="3" fill="#A65D4A" />
    </svg>
  );
}
