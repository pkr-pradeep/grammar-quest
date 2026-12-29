/**
 * ============================================================================
 * GRAMMAR QUEST — LESSONS EXPLORER (TILED FLOOR LAYOUT)
 * ============================================================================
 * Compact, mobile-first grammar explorer organising all grammar groups onto a
 * recessed 5-tile floor with:
 *  - Dynamic header subtitle ("{N} grammar lessons, laid out like a tiled floor. Tap a tile.")
 *  - 46px search field + 46x46 navy class-filter button (with amber active dot)
 *  - 4-column status tab strip (All / Ready / Completed / Coming soon)
 *  - Grout-framed 2-column encaustic tile floor (first tile spans 2 columns)
 *  - Whole-group progress squares + filtered lesson counts (dimmed when 0)
 *  - Accessible Group Sheet & Class Filter bottom sheets via ModalDialog
 *  - Flat search view (max 8 rows) & dashed empty state
 * ============================================================================
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Check,
  ClipboardCheck,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  PlaceholderMissionSummary,
  StudentProgressRecord,
} from '../../schemas/lesson.schema';
import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import { type ClassFilterOption } from '../../content/curriculumCatalog';
import { hasFormalAssessment } from '../../content/assessments/assessmentRegistry';
import { createDefaultProgress } from '../../storage/progressRepository';
import {
  GroupTileIcon,
  ModalDialog,
  TileCornerPattern,
  TileGroutFloor,
  TileIconChip,
  TileInnerFrame,
  TileStickerPill,
} from '../../components';
import {
  buildLessonsFloorViewModel,
  type EvaluatedTopicEntry,
  type StatusFilterOption,
  type TileFloorGroupViewModel,
} from './topicExplorerSelectors';

export type { StatusFilterOption } from './topicExplorerSelectors';

export interface TopicExplorerProps {
  completedMissionIds: string[];
  progress?: StudentProgressRecord;
  assessmentAttemptsByMission?: Record<string, AssessmentAttemptRecord>;
  onStartMissionLesson: (missionId: string) => void;
  onOpenAssessment?: (missionId: string) => void;
  onPreviewMission?: (mission: PlaceholderMissionSummary) => void;
}

const STATUS_TABS: { id: StatusFilterOption; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ready', label: 'Ready' },
  { id: 'completed', label: 'Completed' },
  { id: 'upcoming', label: 'Coming soon' },
];

const CLASS_FILTER_OPTIONS: { id: ClassFilterOption; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 9, label: 'Class 9' },
  { id: 10, label: 'Class 10' },
];

interface LessonRowCardProps {
  entry: EvaluatedTopicEntry;
  mode: 'sheet' | 'search';
  rowNumber?: number;
  animationDelayMs?: number;
  animateEnter?: boolean;
  assessmentAttemptsByMission: Record<string, AssessmentAttemptRecord>;
  onStartLesson: (missionId: string) => void;
  onOpenAssessment?: (missionId: string) => void;
}

const LessonRowCard: React.FC<LessonRowCardProps> = ({
  entry,
  mode,
  rowNumber,
  animationDelayMs = 0,
  animateEnter = false,
  assessmentAttemptsByMission,
  onStartLesson,
  onOpenAssessment,
}) => {
  const { topic, group, theme, iconKey, availability, classLabel } = entry;
  const { isAvailable, missionId, unifiedStatus } = availability;
  const isCompleted = unifiedStatus === 'completed';
  const isInProgress = unifiedStatus === 'in-progress';
  const attempt = missionId ? assessmentAttemptsByMission[missionId] ?? null : null;
  const isSubmitted =
    attempt?.status === 'submitted' &&
    attempt.score !== null &&
    attempt.percentage !== null;
  const hasTest = Boolean(missionId && hasFormalAssessment(missionId));
  const isTestUnlocked = Boolean(
    isAvailable && missionId && hasTest && (isCompleted || isSubmitted) && onOpenAssessment,
  );

  const badge = (
    <span
      aria-hidden="true"
      className="w-9 h-9 rounded-[10px] shrink-0 flex items-center justify-center font-extrabold text-[14px] tabular-nums"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {mode === 'search' || rowNumber === undefined ? (
        <GroupTileIcon iconKey={iconKey} className="w-[18px] h-[18px]" />
      ) : (
        rowNumber
      )}
    </span>
  );

  const subtitleText = (() => {
    const base = mode === 'search' ? `${group.title} · ${classLabel}` : classLabel;
    if (isAvailable && isInProgress) {
      return `${base} · In progress`;
    }
    if (isSubmitted && attempt) {
      return `${base} · Test ${attempt.score}/${attempt.totalQuestions}`;
    }
    return base;
  })();

  const enterClass = animateEnter ? 'gq-sheet-row-enter' : '';
  const enterStyle = animateEnter ? { animationDelay: `${animationDelayMs}ms` } : undefined;

  if (!isAvailable || !missionId) {
    return (
      <div
        style={enterStyle}
        className={[
          'min-h-[60px] rounded-[16px] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] bg-[#FAF6EC] dark:bg-[#161C2E] px-3 py-2.5 flex items-center justify-between gap-2.5 opacity-[0.62]',
          enterClass,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {badge}
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] leading-[1.25] font-bold text-[#1B2559] dark:text-[#F3EFE4] break-words">
              {topic.title}
            </p>
            <p className="text-[12px] leading-[1.3] font-medium text-[#5A554A] dark:text-[#9CA3BD] mt-0.5 truncate">
              {subtitleText}
            </p>
          </div>
        </div>
        <span className="shrink-0 inline-flex items-center justify-center min-h-[28px] px-3 rounded-full bg-[#EDE5CF] dark:bg-[#232C4A] text-[#4A5170] dark:text-[#B4B9CE] text-[12px] font-extrabold whitespace-nowrap">
          Soon
        </span>
      </div>
    );
  }

  const pillLabel = isCompleted ? 'Completed' : isInProgress ? 'Continue' : 'Start';
  const pillClasses = isCompleted
    ? 'bg-[#8CE6D3] dark:bg-[#132C2B] text-[#0B4A41] dark:text-[#5EEAD4] dark:border dark:border-[#227C74]'
    : isInProgress
      ? 'bg-[#1B2559] dark:bg-[#324A8C] text-white'
      : 'bg-[#F6B93B] text-[#1B2559]';

  if (isTestUnlocked && onOpenAssessment) {
    return (
      <div
        style={enterStyle}
        className={[
          'min-h-[60px] rounded-[16px] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] bg-white dark:bg-[#1B2238] flex items-stretch overflow-hidden',
          enterClass,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <button
          type="button"
          onClick={() => onStartLesson(missionId)}
          className="min-w-0 flex-1 min-h-[60px] px-3 py-2.5 flex items-center justify-between gap-2.5 text-left hover:bg-[#FFF9EB] dark:hover:bg-[#222B47] transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {badge}
            <div className="min-w-0 flex-1">
              <p className="text-[14.5px] leading-[1.25] font-bold text-[#1B2559] dark:text-[#F3EFE4] break-words">
                {topic.title}
              </p>
              <p className="text-[12px] leading-[1.3] font-medium text-[#6B6557] dark:text-[#B4B9CE] mt-0.5 truncate">
                {subtitleText}
              </p>
            </div>
          </div>
          <span
            className={[
              'shrink-0 inline-flex items-center gap-1 min-h-[30px] px-3 rounded-full text-[12px] font-extrabold whitespace-nowrap',
              pillClasses,
            ].join(' ')}
          >
            {isCompleted ? (
              <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
            ) : null}
            <span>{pillLabel}</span>
          </span>
        </button>

        <div className="flex items-center pr-2.5 pl-1 border-l border-[#EFE8D5] dark:border-[#2E3859] bg-[#FFFDF6] dark:bg-[#181F33] shrink-0">
          <button
            type="button"
            onClick={() => onOpenAssessment(missionId)}
            aria-label={
              isSubmitted
                ? `View test results for ${topic.title}`
                : attempt?.status === 'in-progress'
                  ? `Resume test for ${topic.title}`
                  : `Take test for ${topic.title}`
            }
            className="inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-[12px] border-[1.5px] border-[#E5A21F] bg-white dark:bg-[#1B2238] hover:bg-[#FFF1D5] dark:hover:bg-[#2C2314] text-[#1B2559] dark:text-[#F3EFE4] text-[12px] font-extrabold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
          >
            <ClipboardCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{isSubmitted ? 'Results' : attempt?.status === 'in-progress' ? 'Resume' : 'Test'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onStartLesson(missionId)}
      style={enterStyle}
      className={[
        'w-full min-h-[60px] rounded-[16px] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] bg-white dark:bg-[#1B2238] hover:bg-[#FFF9EB] dark:hover:bg-[#222B47] px-3 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer',
        'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
        enterClass,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {badge}
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] leading-[1.25] font-bold text-[#1B2559] dark:text-[#F3EFE4] break-words">
            {topic.title}
          </p>
          <p className="text-[12px] leading-[1.3] font-medium text-[#6B6557] dark:text-[#B4B9CE] mt-0.5 truncate">
            {subtitleText}
          </p>
        </div>
      </div>
      <span
        className={[
          'shrink-0 inline-flex items-center gap-1 min-h-[30px] px-3 rounded-full text-[12px] font-extrabold whitespace-nowrap',
          pillClasses,
        ].join(' ')}
      >
        {isCompleted ? (
          <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
        ) : null}
        <span>{pillLabel}</span>
      </span>
    </button>
  );
};

export const TopicExplorer: React.FC<TopicExplorerProps> = ({
  completedMissionIds,
  progress,
  assessmentAttemptsByMission = {},
  onStartMissionLesson,
  onOpenAssessment,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const effectiveProgress: StudentProgressRecord = useMemo(
    () =>
      progress ?? {
        ...createDefaultProgress(9),
        completedMissionIds,
      },
    [progress, completedMissionIds],
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterOption>('all');
  const [classFilter, setClassFilter] = useState<ClassFilterOption>('all');
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [hasPlayedTileEntrance, setHasPlayedTileEntrance] = useState(false);

  const filterTriggerRef = useRef<HTMLButtonElement | null>(null);
  const tileButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastTappedTileRef = useRef<HTMLButtonElement | null>(null);

  const viewModel = useMemo(
    () =>
      buildLessonsFloorViewModel(effectiveProgress, {
        statusFilter,
        classFilter,
        searchQuery,
      }),
    [effectiveProgress, statusFilter, classFilter, searchQuery],
  );

  // Tile entrance runs once per screen visit (never replayed on tab/filter/search updates)
  useEffect(() => {
    if (prefersReducedMotion) {
      setHasPlayedTileEntrance(true);
      return;
    }
    const maxDelayMs = Math.max(0, viewModel.tiles.length - 1) * 70 + 550;
    const timer = window.setTimeout(() => {
      setHasPlayedTileEntrance(true);
    }, maxDelayMs);
    return () => window.clearTimeout(timer);
    // Intentionally run once per screen visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedTile: TileFloorGroupViewModel | null = useMemo(
    () =>
      selectedGroupId
        ? viewModel.tiles.find((tile) => tile.group.id === selectedGroupId) ?? null
        : null,
    [selectedGroupId, viewModel.tiles],
  );

  const isSearching = searchQuery.trim().length > 0;
  const hasActiveClassFilter = classFilter !== 'all';
  const showEmptyFloorState = !isSearching && viewModel.filteredCount === 0;

  const resetAllFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setClassFilter('all');
  };

  const handleOpenGroup = (groupId: string) => {
    lastTappedTileRef.current = tileButtonRefs.current[groupId] ?? null;
    setSelectedGroupId(groupId);
  };

  const handleStartFromSheet = (missionId: string) => {
    setSelectedGroupId(null);
    onStartMissionLesson(missionId);
  };

  const handleOpenAssessmentFromSheet = onOpenAssessment
    ? (missionId: string) => {
        setSelectedGroupId(null);
        onOpenAssessment(missionId);
      }
    : undefined;

  const sheetEntries = useMemo(() => {
    if (!selectedTile) return [];
    if (selectedTile.filteredEntries.length > 0) {
      return selectedTile.filteredEntries;
    }
    if (selectedTile.allClassEntries.length > 0) {
      return selectedTile.allClassEntries;
    }
    return selectedTile.allGroupEntries;
  }, [selectedTile]);

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (classFilter !== 'all') parts.push(`Class ${classFilter}`);
    if (statusFilter !== 'all') {
      const label = STATUS_TABS.find((t) => t.id === statusFilter)?.label;
      if (label) parts.push(label);
    }
    return parts.join(' · ');
  }, [classFilter, statusFilter]);

  return (
    <div className="gq-lessons-floor space-y-2 sm:space-y-3">
      {/* Header */}
      <header>
        <h1 className="text-[26px] leading-[1.15] font-extrabold tracking-[-0.02em] text-[#1B2559] dark:text-[#F3EFE4]">
          Lessons
        </h1>
        <p className="text-[13px] leading-[1.32] font-medium text-[#6B6557] dark:text-[#B4B9CE] mt-0.5">
          {viewModel.totalLessonCount} grammar lessons, laid out like a tiled floor. Tap a tile.
        </p>
      </header>

      {/* 1) Search + Filter Row */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="lesson-search-input" className="sr-only">
            Search lessons
          </label>
          <Search
            className="w-[18px] h-[18px] text-[#6B6557] dark:text-[#9CA3BD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="lesson-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lessons"
            className="w-full h-[46px] pl-10 pr-10 rounded-[16px] bg-white dark:bg-[#1B2238] border-[1.5px] border-[#E4DCC6] dark:border-[#333E63] text-[14.5px] font-medium text-[#1B2559] dark:text-[#F3EFE4] placeholder:text-[#6B6557] dark:placeholder:text-[#9CA3BD] focus:outline-none focus:border-[#1B2559] dark:focus:border-[#FFC64B] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B] [&::-webkit-search-cancel-button]:appearance-none"
          />
          {searchQuery.length > 0 ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-[14px] text-[#6B6557] dark:text-[#9CA3BD] hover:text-[#1B2559] dark:hover:text-[#F3EFE4] cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          ref={filterTriggerRef}
          type="button"
          onClick={() => setIsFilterSheetOpen(true)}
          aria-label={
            hasActiveClassFilter
              ? `Open class filter (Class ${classFilter} active)`
              : 'Open class filter'
          }
          aria-haspopup="dialog"
          aria-expanded={isFilterSheetOpen}
          className="relative w-[46px] h-[46px] shrink-0 rounded-[16px] bg-[#1B2559] dark:bg-[#25315E] hover:bg-[#141D47] dark:hover:bg-[#314078] dark:border dark:border-[#3E4B73] text-white inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
        >
          <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
          {hasActiveClassFilter ? (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#F6B93B] ring-2 ring-[#FBF6EA] dark:ring-[#141A2B]"
            />
          ) : null}
        </button>
      </div>

      {/* 2) 4-Column Status Tabs */}
      <div
        role="tablist"
        aria-label="Filter lessons by status"
        className="grid grid-cols-4 gap-1 p-1 rounded-[16px] bg-[#F1E9D2] dark:bg-[#192036]"
      >
        {STATUS_TABS.map(({ id, label }) => {
          const isSelected = statusFilter === id;
          const count = viewModel.statusCounts[id];
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setStatusFilter(id)}
              className={[
                'min-h-[46px] px-1 py-1 rounded-[12px] flex flex-col items-center justify-center text-center transition-colors cursor-pointer min-w-0',
                'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                isSelected
                  ? 'bg-[#1B2559] dark:bg-[#28345C] dark:border dark:border-[#3E4B73] text-white'
                  : 'bg-transparent text-[#1B2559] dark:text-[#E5E2D9] hover:bg-[#E7DEC7]/60 dark:hover:bg-[#232C4A]',
              ].join(' ')}
            >
              <span
                className={[
                  'text-[16px] leading-[1.1] font-extrabold tabular-nums',
                  isSelected ? 'text-[#F6B93B]' : 'text-[#1B2559] dark:text-[#F3EFE4]',
                ].join(' ')}
              >
                {count}
              </span>
              <span
                className={[
                  'text-[10.5px] min-[375px]:text-[11px] leading-tight font-bold whitespace-nowrap mt-0.5',
                  isSelected ? 'text-white' : 'text-[#5D574B] dark:text-[#B4B9CE]',
                ].join(' ')}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5) Flat Search Results OR 6) Empty State OR 3) The Tile Floor */}
      {isSearching ? (
        <section aria-label="Search results" className="space-y-2.5 pt-0.5">
          {viewModel.visibleSearchMatches.length === 0 ? (
            <div className="rounded-[20px] border-[1.5px] border-dashed border-[#D6CBAE] dark:border-[#3D4A70] bg-[#FFFDF6] dark:bg-[#1B2238] px-5 py-7 text-center space-y-2.5">
              <p className="text-[14.5px] font-bold text-[#1B2559] dark:text-[#F3EFE4]">
                No lesson matches “{searchQuery.trim()}”. Try a shorter word.
              </p>
              {(statusFilter !== 'all' || hasActiveClassFilter) ? (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#1B2559] dark:bg-[#FFC64B] hover:bg-[#141D47] dark:hover:bg-[#F7B831] text-white dark:text-[#1B2559] text-[13.5px] font-extrabold transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                  >
                    Show all lessons
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {viewModel.visibleSearchMatches.map((entry) => (
                  <LessonRowCard
                    key={entry.topic.id}
                    entry={entry}
                    mode="search"
                    assessmentAttemptsByMission={assessmentAttemptsByMission}
                    onStartLesson={onStartMissionLesson}
                    onOpenAssessment={onOpenAssessment}
                  />
                ))}
              </div>
              {viewModel.searchMatches.length > 8 ? (
                <p className="text-[12px] text-center font-semibold text-[#6B6557] dark:text-[#B4B9CE]">
                  Showing top 8 of {viewModel.searchMatches.length} matches. Type a more specific word to narrow results.
                </p>
              ) : null}
            </>
          )}
        </section>
      ) : showEmptyFloorState ? (
        <section
          aria-label="Empty filter results"
          className="rounded-[20px] border-[1.5px] border-dashed border-[#D6CBAE] dark:border-[#3D4A70] bg-[#FFFDF6] dark:bg-[#1B2238] px-5 py-7 text-center space-y-2.5"
        >
          <span
            aria-hidden="true"
            className="mx-auto w-11 h-11 rounded-full bg-[#D9FAF5] dark:bg-[#132C2B] text-[#0F7F76] dark:text-[#5EEAD4] flex items-center justify-center"
          >
            <Check className="w-5 h-5" strokeWidth={2.7} />
          </span>
          <h2 className="text-[16px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
            {statusFilter === 'completed'
              ? 'No completed lessons yet'
              : 'No lessons match these filters'}
          </h2>
          <p className="text-[13px] text-[#6B6557] dark:text-[#B4B9CE] max-w-[290px] mx-auto">
            {statusFilter === 'completed'
              ? 'Finish Learn, Guided and Practice in a ready lesson and it will show up here.'
              : 'Switch status or class filter, or view every lesson on the floor.'}
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-full bg-[#1B2559] dark:bg-[#FFC64B] hover:bg-[#141D47] dark:hover:bg-[#F7B831] text-white dark:text-[#1B2559] text-[13.5px] font-extrabold transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
            >
              Show all lessons
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* 3) THE FLOOR */}
          <section aria-label="Grammar lesson groups" className="pb-1.5">
            <TileGroutFloor>
              {viewModel.tiles.map((tile) => {
                const isLightTile = Boolean(tile.theme.isLightBg);
                const shouldAnimateEntrance =
                  !hasPlayedTileEntrance && !prefersReducedMotion;
                const lessonWord = tile.filteredCount === 1 ? 'lesson' : 'lessons';

                return (
                  <button
                    key={tile.group.id}
                    ref={(node) => {
                      tileButtonRefs.current[tile.group.id] = node;
                    }}
                    type="button"
                    onClick={() => handleOpenGroup(tile.group.id)}
                    aria-label={`${tile.group.title}: ${tile.filteredCount} ${lessonWord}, ${tile.readyCountInClass} ready. Open.`}
                    style={{
                      backgroundColor: tile.theme.bg,
                      color: tile.theme.text,
                      ...(shouldAnimateEntrance
                        ? { animationDelay: `${tile.index * 70}ms` }
                        : {}),
                    }}
                    className={[
                      'relative flex flex-col justify-between text-left overflow-hidden select-none cursor-pointer',
                      'transition-[transform,filter,opacity] duration-[120ms] ease-out active:scale-[0.97] active:brightness-95',
                      'focus-visible:z-20 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                      tile.isFullSpan
                        ? 'col-span-2 min-h-[124px] min-[380px]:h-[128px] px-3.5 py-2.5'
                        : 'min-h-[154px] min-[380px]:h-[160px] px-3 sm:px-3.5 py-3',
                      tile.isDimmed ? 'opacity-40' : 'opacity-100',
                      shouldAnimateEntrance ? 'gq-tile-enter' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {/* (a) Bottom-right concentric quarter-circle SVG arcs */}
                    <TileCornerPattern isLightBg={isLightTile} />

                    {/* (b) Inner frame border inset by 6px */}
                    <TileInnerFrame isLightBg={isLightTile} />

                    {/* (c) Top row: 36x36 white icon chip (-4deg) + sticker pill (+3deg) */}
                    <div className="relative z-10 flex items-start justify-between gap-2 w-full">
                      <TileIconChip
                        iconKey={tile.iconKey}
                        color={isLightTile ? '#1B2559' : tile.theme.bg}
                      />

                      <TileStickerPill
                        isLightBg={isLightTile}
                        tileBgColor={tile.theme.bg}
                      >
                        {tile.readyCountInClass} ready
                      </TileStickerPill>
                    </div>

                      {/* (d) Middle: group title + tagline */}
                      <div className="relative z-10 min-w-0 my-auto py-0.5">
                        <h2
                          className={[
                            'font-extrabold tracking-[-0.015em] leading-[1.18]',
                            tile.isFullSpan
                              ? 'text-[15.5px] sm:text-[16px]'
                              : 'text-[14px] min-[375px]:text-[15px]',
                          ].join(' ')}
                        >
                          {tile.group.title}
                        </h2>
                        <p
                          className={[
                            'font-medium leading-[1.22] mt-0.5',
                            tile.isFullSpan
                              ? 'text-[12px] sm:text-[12.5px]'
                              : 'text-[11px] min-[375px]:text-[11.5px]',
                            isLightTile ? 'text-[#1B2559]/85' : 'text-white',
                          ].join(' ')}
                        >
                          {tile.group.tagline}
                        </p>
                      </div>

                      {/* (e) Bottom row: whole-group progress squares + filtered lesson count */}
                      <div className="relative z-10 flex items-center justify-between gap-2 w-full">
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center gap-[3px] flex-wrap"
                        >
                          {tile.wholeGroupSquares.map((sq, sqIdx) => {
                            if (sq === 'completed') {
                              return (
                                <span
                                  key={sqIdx}
                                  className={[
                                    'w-[9px] h-[9px] rounded-[2px] border-[1.5px] inline-flex items-center justify-center',
                                    isLightTile
                                      ? 'bg-[#1B2559] border-[#1B2559] text-[#F6B93B]'
                                      : 'bg-white border-white',
                                  ].join(' ')}
                                  style={isLightTile ? undefined : { color: tile.theme.bg }}
                                >
                                  <Check className="w-[7px] h-[7px]" strokeWidth={3.5} />
                                </span>
                              );
                            }
                            if (sq === 'ready') {
                              return (
                                <span
                                  key={sqIdx}
                                  className={[
                                    'w-[9px] h-[9px] rounded-[2px] border-[1.5px]',
                                    isLightTile
                                      ? 'bg-[#1B2559] border-[#1B2559]'
                                      : 'bg-white border-white',
                                  ].join(' ')}
                                />
                              );
                            }
                            return (
                              <span
                                key={sqIdx}
                                className={[
                                  'w-[9px] h-[9px] rounded-[2px] border-[1.5px] bg-transparent',
                                  isLightTile ? 'border-[#1B2559]/70' : 'border-white/80',
                                ].join(' ')}
                              />
                            );
                          })}
                        </span>

                        <span className="text-[11.5px] leading-none font-extrabold tabular-nums whitespace-nowrap">
                          {tile.filteredCount} {lessonWord}
                        </span>
                      </div>
                    </button>
                  );
                })}
            </TileGroutFloor>
          </section>

          {/* Caption */}
          <p className="text-[11.5px] leading-[1.3] font-semibold text-[#6B6557] dark:text-[#B4B9CE] text-center">
            Solid squares are ready. Outlined squares are coming soon.
          </p>
        </>
      )}

      {/* Class Filter Bottom Sheet */}
      <ModalDialog
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        ariaLabelledBy="class-filter-sheet-title"
        placement="bottom-sheet"
        closeOnBackdropClick={true}
        closeOnEscape={true}
        returnFocusRef={filterTriggerRef}
        dialogClassName="gq-floor-sheet w-full max-w-[480px] max-h-[78dvh] flex flex-col overflow-hidden rounded-t-[24px] sm:rounded-[24px] bg-[#FFFDF6] dark:bg-[#1B2238] dark:border dark:border-[#3A466D] shadow-[0_-12px_32px_rgba(27,37,89,0.22)] dark:shadow-[0_-12px_36px_rgba(0,0,0,0.5)]"
      >
        <div className="px-4 sm:px-5 pt-3 pb-2.5 shrink-0 space-y-2 border-b border-[#E5E2D9]/80 dark:border-[#2E3859]">
          <div
            className="w-10 h-1 rounded-full bg-[#D8CEB3] dark:bg-[#3E4B73] mx-auto"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between gap-2">
            <h2
              id="class-filter-sheet-title"
              className="text-[18px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]"
            >
              Filter by class
            </h2>
            <div className="flex items-center gap-1">
              {hasActiveClassFilter ? (
                <button
                  type="button"
                  onClick={() => setClassFilter('all')}
                  className="min-h-[44px] px-2.5 rounded-[10px] text-[13.5px] font-bold text-[#9C4F08] dark:text-[#FFC64B] hover:text-[#783B04] dark:hover:text-[#FFD67A] cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                >
                  Reset
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setIsFilterSheetOpen(false)}
                aria-label="Close class filter"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-[#1B2559] dark:text-[#F3EFE4] hover:bg-[#F1E9D2] dark:hover:bg-[#252E4A] transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-3">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#6B6557] dark:text-[#B4B9CE]">
            CLASS LEVEL
          </p>
          <div
            role="radiogroup"
            aria-label="Select class level"
            className="grid grid-cols-3 gap-2"
          >
            {CLASS_FILTER_OPTIONS.map(({ id, label }) => {
              const isSelected = classFilter === id;
              return (
                <button
                  key={String(id)}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setClassFilter(id)}
                  className={[
                    'min-h-[46px] px-3 rounded-[14px] border-[1.5px] text-[14px] font-extrabold transition-colors cursor-pointer whitespace-nowrap',
                    'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                    isSelected
                      ? 'bg-[#1B2559] dark:bg-[#F6B93B] border-[#1B2559] dark:border-[#F6B93B] text-white dark:text-[#1B2559]'
                      : 'bg-white dark:bg-[#141A2B] border-[#E4DCC6] dark:border-[#333E63] text-[#1B2559] dark:text-[#E5E2D9] hover:border-[#1B2559]/40 dark:hover:border-[#556496]',
                  ].join(' ')}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-4 sm:px-5 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shrink-0 border-t border-[#E5E2D9]/80 dark:border-[#2E3859] bg-[#FFFDF6] dark:bg-[#1B2238]">
          <button
            type="button"
            onClick={() => setIsFilterSheetOpen(false)}
            className="w-full h-[50px] rounded-full bg-[#1B2559] dark:bg-[#FFC64B] hover:bg-[#141D47] dark:hover:bg-[#F7B831] text-white dark:text-[#1B2559] text-[15px] font-extrabold transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
          >
            Show {viewModel.filteredCount}{' '}
            {viewModel.filteredCount === 1 ? 'lesson' : 'lessons'}
          </button>
        </div>
      </ModalDialog>

      {/* 4) Group Sheet (Bottom Sheet Modal) */}
      <ModalDialog
        isOpen={Boolean(selectedTile)}
        onClose={() => setSelectedGroupId(null)}
        ariaLabelledBy="group-sheet-title"
        placement="bottom-sheet"
        closeOnBackdropClick={true}
        closeOnEscape={true}
        returnFocusRef={lastTappedTileRef}
        dialogClassName="gq-floor-sheet w-full max-w-[480px] max-h-[78dvh] flex flex-col overflow-hidden rounded-t-[24px] sm:rounded-[24px] bg-[#FFFDF6] dark:bg-[#1B2238] dark:border dark:border-[#3A466D] shadow-[0_-12px_32px_rgba(27,37,89,0.22)] dark:shadow-[0_-12px_36px_rgba(0,0,0,0.5)]"
      >
        {selectedTile ? (
          <>
            {/* Coloured Header using Tile Colours */}
            <div
              className="px-4 sm:px-5 pt-3 pb-3.5 shrink-0"
              style={{
                backgroundColor: selectedTile.theme.bg,
                color: selectedTile.theme.text,
              }}
            >
              <div
                className={[
                  'w-10 h-1 rounded-full mx-auto mb-2.5',
                  selectedTile.theme.isLightBg ? 'bg-[#1B2559]/25' : 'bg-white/35',
                ].join(' ')}
                aria-hidden="true"
              />
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-[10px] bg-white flex items-center justify-center shrink-0 mt-0.5 shadow-[0_2px_0_rgba(15,20,45,0.16)]"
                    style={{
                      color: selectedTile.theme.isLightBg
                        ? '#1B2559'
                        : selectedTile.theme.bg,
                    }}
                  >
                    <GroupTileIcon
                      iconKey={selectedTile.iconKey}
                      className="w-[18px] h-[18px]"
                    />
                  </span>
                  <div className="min-w-0">
                    <h2
                      id="group-sheet-title"
                      className="text-[17px] leading-[1.2] font-extrabold tracking-[-0.015em]"
                    >
                      {selectedTile.group.title}
                    </h2>
                    <p
                      className={[
                        'text-[12px] leading-[1.3] font-medium mt-0.5',
                        selectedTile.theme.isLightBg ? 'text-[#1B2559]/85' : 'text-white',
                      ].join(' ')}
                    >
                      {selectedTile.readyCountInClass} of {selectedTile.totalInGroup}{' '}
                      lessons ready · {selectedTile.group.tagline}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedGroupId(null)}
                  aria-label="Close group lessons"
                  className={[
                    'w-11 h-11 -mr-1.5 -mt-1 rounded-full shrink-0 inline-flex items-center justify-center transition-colors cursor-pointer',
                    'focus-visible:outline-[3px] focus-visible:outline-offset-2',
                    selectedTile.theme.isLightBg
                      ? 'text-[#1B2559] hover:bg-[#1B2559]/10 focus-visible:outline-[#1B2559]'
                      : 'text-white hover:bg-white/15 focus-visible:outline-white',
                  ].join(' ')}
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Lesson List */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-3.5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2.5">
              {selectedTile.filteredEntries.length === 0 ? (
                <div className="rounded-[14px] bg-[#F1E9D2]/70 dark:bg-[#141A2B] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#1B2559] dark:text-[#F3EFE4]">
                  <span>
                    No lessons in this group match {activeFilterSummary || 'your filter'}. Showing all {selectedTile.totalInGroup}:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter('all');
                      setClassFilter('all');
                    }}
                    className="shrink-0 min-h-[44px] px-3 rounded-full bg-[#1B2559] dark:bg-[#FFC64B] text-white dark:text-[#1B2559] text-[12px] font-extrabold cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                  >
                    Reset
                  </button>
                </div>
              ) : null}

              {sheetEntries.map((entry, idx) => (
                <LessonRowCard
                  key={entry.topic.id}
                  entry={entry}
                  mode="sheet"
                  rowNumber={idx + 1}
                  animateEnter={!prefersReducedMotion}
                  animationDelayMs={Math.min(idx, 6) * 28}
                  assessmentAttemptsByMission={assessmentAttemptsByMission}
                  onStartLesson={handleStartFromSheet}
                  onOpenAssessment={handleOpenAssessmentFromSheet}
                />
              ))}
            </div>
          </>
        ) : null}
      </ModalDialog>
    </div>
  );
};
