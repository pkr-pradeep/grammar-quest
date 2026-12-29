/**
 * ============================================================================
 * GRAMMAR QUEST — SHARED TILED FLOOR VISUAL PRIMITIVES
 * ============================================================================
 * Single source of truth for the encaustic tiled-floor motif shared across
 * the Lessons explorer and the Home dashboard:
 *  - TileGroutFloor: recessed #D9CCA6 grout grid with 6px bottom lip
 *  - TileCornerPattern: decorative concentric quarter-circle SVG arcs
 *  - TileInnerFrame: 1.5px inset decorative frame
 *  - TileIconChip: tilted white icon chip with subtle bottom shadow
 *  - TileStickerPill: tilted status/callout pill
 *  - GroupTileIcon: Lucide icon switcher driven by CurriculumGroupIconKey
 * ============================================================================
 */

import React from 'react';
import {
  Blocks,
  Clock,
  Link2,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import type { CurriculumGroupIconKey } from '../../content/curriculumCatalog';

export const GroupTileIcon: React.FC<{
  iconKey: CurriculumGroupIconKey;
  className?: string;
}> = ({ iconKey, className = 'w-[18px] h-[18px]' }) => {
  switch (iconKey) {
    case 'blocks':
      return <Blocks className={className} strokeWidth={2.2} aria-hidden="true" />;
    case 'clock':
      return <Clock className={className} strokeWidth={2.2} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={2.2} aria-hidden="true" />;
    case 'link':
      return <Link2 className={className} strokeWidth={2.2} aria-hidden="true" />;
    case 'megaphone':
      return <Megaphone className={className} strokeWidth={2.2} aria-hidden="true" />;
  }
};

export interface TileGroutFloorProps {
  children: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  gridClassName?: string;
}

export const TileGroutFloor: React.FC<TileGroutFloorProps> = ({
  children,
  ariaLabel,
  className = '',
  gridClassName = 'grid-cols-2',
}) => (
  <div
    aria-label={ariaLabel}
    className={[
      'bg-[#D9CCA6] dark:bg-[#2A3350] p-[3px] rounded-[22px] overflow-hidden gq-floor-grout',
      className,
    ]
      .filter(Boolean)
      .join(' ')}
  >
    <div
      className={[
        'grid gap-[3px] rounded-[19px] overflow-hidden',
        gridClassName,
      ].join(' ')}
    >
      {children}
    </div>
  </div>
);

export interface TileCornerPatternProps {
  anchor?: 'bottom-right' | 'top-left';
  isLightBg?: boolean;
  strokeColor?: string;
  strokeOpacity?: number;
}

export const TileCornerPattern: React.FC<TileCornerPatternProps> = ({
  anchor = 'bottom-right',
  isLightBg = false,
  strokeColor,
  strokeOpacity,
}) => {
  const isTopLeft = anchor === 'top-left';
  const cx = isTopLeft ? 0 : 180;
  const cy = isTopLeft ? 0 : 160;
  const resolvedStroke = strokeColor ?? (isLightBg ? '#1B2559' : '#FFFFFF');
  const resolvedOpacity = strokeOpacity ?? (isLightBg ? 0.13 : 0.2);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 160"
      preserveAspectRatio={isTopLeft ? 'xMinYMin slice' : 'xMaxYMax slice'}
      className="pointer-events-none absolute inset-0 w-full h-full"
    >
      <g
        fill="none"
        stroke={resolvedStroke}
        strokeOpacity={resolvedOpacity}
        strokeWidth="2.4"
      >
        <circle cx={cx} cy={cy} r="46" />
        <circle cx={cx} cy={cy} r="72" />
        <circle cx={cx} cy={cy} r="98" />
        <circle cx={cx} cy={cy} r="124" />
      </g>
    </svg>
  );
};

export interface TileInnerFrameProps {
  isLightBg?: boolean;
  className?: string;
}

export const TileInnerFrame: React.FC<TileInnerFrameProps> = ({
  isLightBg = false,
  className,
}) => (
  <span
    aria-hidden="true"
    className={[
      'pointer-events-none absolute inset-[6px] border-[1.5px]',
      className ??
        [
          'rounded-[6px]',
          isLightBg ? 'border-[#1B2559]/28' : 'border-white/35',
        ].join(' '),
    ].join(' ')}
  />
);

export interface TileIconChipProps {
  iconKey: CurriculumGroupIconKey;
  color: string;
  size?: 'md' | 'lg';
  className?: string;
}

export const TileIconChip: React.FC<TileIconChipProps> = ({
  iconKey,
  color,
  size = 'md',
  className = '',
}) => (
  <span
    aria-hidden="true"
    className={[
      'bg-white flex items-center justify-center shrink-0 -rotate-4 shadow-[0_2px_0_rgba(15,20,45,0.16)]',
      size === 'lg' ? 'w-11 h-11 rounded-[12px]' : 'w-9 h-9 rounded-[10px]',
      className,
    ]
      .filter(Boolean)
      .join(' ')}
    style={{ color }}
  >
    <GroupTileIcon
      iconKey={iconKey}
      className={size === 'lg' ? 'w-[22px] h-[22px]' : 'w-[18px] h-[18px]'}
    />
  </span>
);

export interface TileStickerPillProps {
  children: React.ReactNode;
  isLightBg?: boolean;
  tileBgColor?: string;
  className?: string;
}

export const TileStickerPill: React.FC<TileStickerPillProps> = ({
  children,
  isLightBg = false,
  tileBgColor,
  className = '',
}) => (
  <span
    className={[
      'inline-flex items-center px-2.5 py-1 rounded-full text-[11px] leading-none font-extrabold whitespace-nowrap rotate-3 shadow-[0_2px_0_rgba(15,20,45,0.16)]',
      isLightBg ? 'bg-[#1B2559] text-white' : 'bg-white',
      className,
    ]
      .filter(Boolean)
      .join(' ')}
    style={isLightBg || !tileBgColor ? undefined : { color: tileBgColor }}
  >
    {children}
  </span>
);
