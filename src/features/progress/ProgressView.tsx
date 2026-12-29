/**
 * ============================================================================
 * GRAMMAR QUEST — PROGRESS SCREEN (TILED FLOOR VISUAL LANGUAGE)
 * ============================================================================
 * Mobile-first & desktop-responsive progress overview featuring:
 *  1. Overview Card with circular SVG progress ring + 5-column interactive
 *     group mini-floor (lit in group tile colours as lessons are started/done)
 *  2. Hero "Continue where you left off" / "Up next" card with pulsing CTA
 *  3. 3-tab status filter (In progress / Not started / Completed)
 *  4. Group-tinted lesson progress rows with 5-step bars & unlocked Test CTAs
 * ============================================================================
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  Check,
  ClipboardCheck,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import type { StudentProgressRecord } from '../../schemas/lesson.schema';
import type { UnifiedLessonStatus } from '../../content/curriculumCatalog';
import {
  GroupTileIcon,
  TileCornerPattern,
  TileGroutFloor,
  TileIconChip,
  TileInnerFrame,
} from '../../components';
import {
  buildProgressViewModel,
  type ProgressGroupFilter,
  type ProgressLessonEntry,
} from './progressSelectors';

export interface ProgressViewProps {
  progress: StudentProgressRecord;
  assessmentAttemptsByMission?: Record<string, AssessmentAttemptRecord>;
  onStartLesson: (missionId: string) => void;
  onOpenAssessment?: (missionId: string) => void;
  onOpenLessons?: () => void;
}

const STATUS_TABS: Array<{ id: UnifiedLessonStatus; label: string }> = [
  { id: 'in-progress', label: 'In progress' },
  { id: 'not-started', label: 'Not started' },
  { id: 'completed', label: 'Completed' },
];

function getActionVerb(status: UnifiedLessonStatus): string {
  if (status === 'completed') return 'Review';
  if (status === 'in-progress') return 'Continue';
  return 'Start';
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  assessmentAttemptsByMission = {},
  onStartLesson,
  onOpenAssessment,
  onOpenLessons,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [groupFilter, setGroupFilter] = useState<ProgressGroupFilter>('all');
  const [hasPlayedEntrance, setHasPlayedEntrance] = useState(false);

  const initialViewModel = useMemo(
    () => buildProgressViewModel(progress, assessmentAttemptsByMission, 'all'),
    // Only used on first mount for initial smart tab selection
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [progressTab, setProgressTab] = useState<UnifiedLessonStatus>(() => {
    if (initialViewModel.inProgressCount > 0) return 'in-progress';
    if (initialViewModel.notStartedCount > 0) return 'not-started';
    return 'completed';
  });

  const progressListRef = useRef<HTMLElement | null>(null);

  const viewModel = useMemo(
    () =>
      buildProgressViewModel(progress, assessmentAttemptsByMission, groupFilter),
    [progress, assessmentAttemptsByMission, groupFilter],
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setHasPlayedEntrance(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setHasPlayedEntrance(true);
    }, 650);
    return () => window.clearTimeout(timer);
    // Intentionally run once per screen visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shouldAnimateEntrance = !hasPlayedEntrance && !prefersReducedMotion;
  const activeEntries = viewModel.entriesByStatus[progressTab];

  const handleToggleGroup = (groupId: string) => {
    setGroupFilter((prev) => (prev === groupId ? 'all' : groupId));
  };

  const renderLessonRow = (entry: ProgressLessonEntry, index: number) => {
    const {
      lesson,
      status,
      groupTheme,
      groupIconKey,
      coreStageFlags,
      nextStepLabel,
      assessmentAttempt,
      isTestUnlocked,
    } = entry;

    const isLightTile = Boolean(groupTheme.isLightBg);
    const isCompleted = status === 'completed';
    const isInProgress = status === 'in-progress';
    const actionVerb = getActionVerb(status);
    const nextCoreIdx = coreStageFlags.findIndex((done) => !done);

    const isTestSubmitted =
      assessmentAttempt?.status === 'submitted' &&
      assessmentAttempt.score !== null &&
      assessmentAttempt.percentage !== null;

    const subtitle = [
      lesson.categoryTitle,
      `${lesson.estimatedMinutes ?? 8} min`,
      isTestSubmitted && assessmentAttempt
        ? `Test ${assessmentAttempt.score}/${assessmentAttempt.totalQuestions}`
        : null,
    ]
      .filter(Boolean)
      .join(' · ');

    const leftColorStrip = (
      <span
        aria-hidden="true"
        className="w-12 shrink-0 self-stretch flex items-center justify-center relative"
        style={{ backgroundColor: groupTheme.bg, color: groupTheme.text }}
      >
        <GroupTileIcon iconKey={groupIconKey} className="w-[20px] h-[20px]" />
        {isCompleted ? (
          <span
            className={[
              'absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-[#1B2238]',
              isLightTile
                ? 'bg-[#1B2559] text-[#F6B93B]'
                : 'bg-[#0F7F76] text-white',
            ].join(' ')}
          >
            <Check className="w-2.5 h-2.5" strokeWidth={3.2} />
          </span>
        ) : null}
      </span>
    );

    const actionBadge = (
      <span
        aria-hidden="true"
        className={[
          'w-10 h-10 rounded-full shrink-0 flex items-center justify-center',
          isInProgress
            ? 'bg-[#F6B93B] text-[#1B2559]'
            : isCompleted
              ? 'bg-[#D9FAF5] dark:bg-[#132C2B] text-[#0F7F76] dark:text-[#5EEAD4]'
              : 'bg-white dark:bg-[#222B47] border-[1.5px] border-[#E5DEC9] dark:border-[#3E4B73] text-[#1B2559] dark:text-[#F3EFE4]',
        ].join(' ')}
      >
        {isCompleted ? (
          <RotateCcw className="w-[17px] h-[17px]" strokeWidth={2.4} />
        ) : (
          <Play className="w-[16px] h-[16px] fill-current translate-x-[1px]" />
        )}
      </span>
    );

    const middleContent = (
      <div className="min-w-0 flex-1 py-3 pl-3.5 pr-2">
        <p className="text-[15.5px] leading-[1.22] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] line-clamp-2">
          {lesson.title}
        </p>
        <p className="text-[12.5px] leading-[1.3] font-medium text-[#6B6557] dark:text-[#B4B9CE] truncate mt-0.5">
          {subtitle}
        </p>
        <div className="flex items-center gap-2 mt-1.5">
          <span aria-hidden="true" className="inline-flex items-center gap-[4px] shrink-0">
            {coreStageFlags.map((done, i) => {
              const isNext = isInProgress && i === nextCoreIdx;
              return (
                <span
                  key={i}
                  className={[
                    'w-[11px] h-[11px] rounded-[3px]',
                    done
                      ? 'bg-[#0F7F76] border border-[#0F7F76]'
                      : isNext
                        ? 'bg-[#F6B93B] border border-[#E5A21F]'
                        : 'bg-transparent border-[1.5px] border-[#C9BE9C] dark:border-[#49567F]',
                  ].join(' ')}
                />
              );
            })}
          </span>
          <span className="text-[12px] leading-none font-bold text-[#1B2559] dark:text-[#E5E2D9] whitespace-nowrap">
            {nextStepLabel}
          </span>
        </div>
      </div>
    );

    const animationStyle = !prefersReducedMotion
      ? { animationDelay: `${Math.min(index, 7) * 40}ms` }
      : undefined;

    if (isTestUnlocked && onOpenAssessment) {
      return (
        <div
          key={lesson.id}
          style={animationStyle}
          className={[
            'min-h-[84px] bg-[#FFFDF6] dark:bg-[#1B2238] flex items-stretch overflow-hidden',
            !prefersReducedMotion ? 'gq-progress-row-enter' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <button
            type="button"
            aria-label={`${actionVerb} ${lesson.title}`}
            onClick={() => onStartLesson(lesson.id)}
            className="min-w-0 flex-1 min-h-[84px] pr-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
          >
            <div className="flex items-stretch min-w-0 flex-1">
              {leftColorStrip}
              {middleContent}
            </div>
            {actionBadge}
          </button>

          <div className="flex items-center pr-3 pl-1.5 border-l border-[#EFE8D5] dark:border-[#2E3859] bg-[#FFFDF6] dark:bg-[#181F33] shrink-0">
            <button
              type="button"
              onClick={() => onOpenAssessment(lesson.id)}
              aria-label={
                isTestSubmitted
                  ? `View test results for ${lesson.title}`
                  : assessmentAttempt?.status === 'in-progress'
                    ? `Resume test for ${lesson.title}`
                    : `Take test for ${lesson.title}`
              }
              className="inline-flex items-center gap-1 min-h-[44px] px-2.5 rounded-[12px] border-[1.5px] border-[#E5A21F] bg-white dark:bg-[#1B2238] hover:bg-[#FFF1D5] dark:hover:bg-[#2C2314] text-[#1B2559] dark:text-[#F3EFE4] text-[12px] font-extrabold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
            >
              <ClipboardCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isTestSubmitted
                  ? 'Results'
                  : assessmentAttempt?.status === 'in-progress'
                    ? 'Resume'
                    : 'Test'}
              </span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <button
        key={lesson.id}
        type="button"
        aria-label={`${actionVerb} ${lesson.title}`}
        onClick={() => onStartLesson(lesson.id)}
        style={animationStyle}
        className={[
          'w-full min-h-[84px] bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] pr-3.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer',
          'focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
          !prefersReducedMotion ? 'gq-progress-row-enter' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="flex items-stretch min-w-0 flex-1">
          {leftColorStrip}
          {middleContent}
        </div>
        {actionBadge}
      </button>
    );
  };

  return (
    <div className="gq-progress-floor space-y-3 sm:space-y-4">
      {/* Header matching attached sample */}
      <header>
        <h1 className="text-[26px] leading-[1.1] font-extrabold tracking-[-0.01em] text-[#1B2559] dark:text-[#F3EFE4]">
          Progress
        </h1>
        <p className="text-[13.5px] leading-[1.35] text-[#6B6557] dark:text-[#B4B9CE] mt-1">
          Light up every tile. Saved on this device.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-start">
        {/* Left Column on Desktop: Overview + 5-Group Mini-Floor + Hero */}
        <div className="lg:col-span-5 space-y-3">
          {/* Overview + 5-Group Mini-Floor Card */}
          <section
            aria-label="Overview"
            className="bg-[#FFFDF6] dark:bg-[#1B2238] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] rounded-[22px] px-3.5 pt-3 pb-3.5 flex flex-col gap-3"
          >
            <div className="flex items-center gap-3.5">
              {/* Circular SVG Progress Ring */}
              <div className="relative w-14 h-14 shrink-0">
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 64 64"
                  aria-hidden="true"
                  className="block"
                >
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    strokeWidth="8"
                    className="stroke-[#EFE7D0] dark:stroke-[#2A3350]"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke="#F6B93B"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${viewModel.ringFilledLength} ${viewModel.ringCircumference}`}
                    transform="rotate(-90 32 32)"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[13px] font-extrabold tabular-nums text-[#1B2559] dark:text-[#F3EFE4]">
                  {viewModel.completionPercent}%
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[16px] font-extrabold leading-[1.25] text-[#1B2559] dark:text-[#F3EFE4] tabular-nums">
                  {viewModel.completedCount} of {viewModel.totalReadyCount}{' '}
                  {viewModel.totalReadyCount === 1 ? 'lesson' : 'lessons'} completed
                </p>
                <p className="mt-0.5 text-[12.5px] leading-[1.35] text-[#6B6557] dark:text-[#B4B9CE]">
                  {viewModel.overviewHint}
                </p>
              </div>
            </div>

            {/* 5-Column Recessed Group Mini-Floor */}
            <div
              role="group"
              aria-label="Filter by group"
              className="rounded-[16px] overflow-hidden bg-[#D9CCA6] dark:bg-[#2A3350] p-[3px] shadow-[0_0_0_1.5px_#CDBF96,0_4px_0_#CDBF96] dark:shadow-[0_0_0_1.5px_#384468,0_4px_0_#0E1322]"
            >
              <div className="grid grid-cols-5 gap-[3px] rounded-[13px] overflow-hidden">
                {viewModel.groupTiles.map((tile, idx) => {
                  const isSelected = groupFilter === tile.group.id;
                  const isAnyFilterActive = groupFilter !== 'all';
                  const isLightTile = Boolean(tile.theme.isLightBg);
                  const fillPercent =
                    tile.readyCount > 0
                      ? Math.round((tile.completedCount / tile.readyCount) * 100)
                      : 0;

                  const tileStyle: React.CSSProperties = {
                    ...(tile.isLit
                      ? { backgroundColor: tile.theme.bg, color: tile.theme.text }
                      : undefined),
                    ...(shouldAnimateEntrance
                      ? { animationDelay: `${idx * 55}ms` }
                      : {}),
                  };

                  return (
                    <button
                      key={tile.group.id}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${tile.group.title}: ${tile.completedCount} of ${tile.readyCount} completed. ${isSelected ? 'Clear group filter' : 'Filter by this group'}`}
                      onClick={() => handleToggleGroup(tile.group.id)}
                      style={tileStyle}
                      className={[
                        'relative flex flex-col items-center justify-between gap-1 min-h-[66px] px-1 py-2 text-center select-none cursor-pointer',
                        'transition-[transform,filter,opacity] duration-[120ms] ease-out active:scale-[0.97] active:brightness-95',
                        'focus-visible:z-20 focus-visible:outline-[3px] focus-visible:-outline-offset-[2px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                        !tile.isLit ? 'bg-[#FAF4E4] dark:bg-[#1F2740] text-[#1B2559] dark:text-[#E5E2D9]' : '',
                        isSelected
                          ? tile.isLit && !isLightTile
                            ? 'ring-[2.5px] ring-inset ring-white'
                            : 'ring-[2.5px] ring-inset ring-[#1B2559] dark:ring-[#F6B93B]'
                          : isAnyFilterActive
                            ? 'opacity-45'
                            : 'opacity-100',
                        shouldAnimateEntrance ? 'gq-tile-enter' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <span
                        aria-hidden="true"
                        className="w-6 h-6 rounded-[7px] flex items-center justify-center shrink-0 shadow-[0_1.5px_0_rgba(15,20,45,0.14)]"
                        style={
                          tile.isLit
                            ? {
                                backgroundColor: '#FFFFFF',
                                color: isLightTile ? '#1B2559' : tile.theme.bg,
                              }
                            : {
                                backgroundColor: tile.theme.bg,
                                color: tile.theme.text,
                              }
                        }
                      >
                        {tile.isGroupCompleted ? (
                          <Check className="w-3.5 h-3.5" strokeWidth={3.2} />
                        ) : (
                          <GroupTileIcon
                            iconKey={tile.iconKey}
                            className="w-3.5 h-3.5"
                          />
                        )}
                      </span>

                      <span className="text-[11px] leading-none font-extrabold tabular-nums">
                        {tile.completedCount}/{tile.readyCount}
                      </span>

                      <span
                        aria-hidden="true"
                        className={[
                          'w-full max-w-[36px] h-[4px] rounded-full overflow-hidden',
                          tile.isLit
                            ? isLightTile
                              ? 'bg-[#1B2559]/25'
                              : 'bg-white/30'
                            : 'bg-[#E5DDC5] dark:bg-[#323E63]',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'block h-full rounded-full transition-[width] duration-300',
                            tile.isLit
                              ? isLightTile
                                ? 'bg-[#1B2559]'
                                : 'bg-white'
                              : 'bg-[#1B2559] dark:bg-[#F6B93B]',
                          ].join(' ')}
                          style={{ width: `${fillPercent}%` }}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Hero Card: Continue where you left off / All caught up */}
          {viewModel.heroEntry ? (
            <section
              aria-labelledby="progress-hero-title"
              className="relative overflow-hidden rounded-[22px] bg-[#1B2559] dark:bg-[#1E2B64] dark:ring-1 dark:ring-[#3D4E8E] px-4 py-3.5 text-white space-y-2.5"
            >
              <TileCornerPattern isLightBg={false} strokeOpacity={0.11} />
              <TileInnerFrame isLightBg={false} />

              <div className="relative z-10 flex items-start gap-3">
                <TileIconChip
                  size="md"
                  iconKey={viewModel.heroEntry.groupIconKey}
                  color={
                    viewModel.heroEntry.groupTheme.isLightBg
                      ? '#1B2559'
                      : viewModel.heroEntry.groupTheme.bg
                  }
                  className="mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold tracking-[0.08em] uppercase text-[#F6B93B]">
                    {viewModel.selectedGroup
                      ? `NEXT IN ${viewModel.selectedGroup.shortLabel.toUpperCase()}`
                      : 'CONTINUE WHERE YOU LEFT OFF'}
                  </p>
                  <h2
                    id="progress-hero-title"
                    className="mt-0.5 text-[18px] leading-[1.2] font-extrabold text-white break-words"
                  >
                    {viewModel.heroEntry.lesson.title}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] font-medium text-white/85 truncate">
                    {viewModel.heroEntry.lesson.categoryTitle} ·{' '}
                    {viewModel.heroEntry.lesson.estimatedMinutes ?? 8} min
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 pt-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center gap-[3px] shrink-0"
                  >
                    {viewModel.heroEntry.journeySteps.map((step, i) => {
                      const done = viewModel.heroEntry?.stepCompletedFlags[i];
                      return (
                        <span
                          key={step}
                          className={[
                            'w-[8px] h-[8px] rounded-[2px] border-[1.5px]',
                            done
                              ? 'bg-[#F6B93B] border-[#F6B93B]'
                              : 'bg-transparent border-white/75',
                          ].join(' ')}
                        />
                      );
                    })}
                  </span>
                  <span className="text-[12px] font-bold text-white truncate">
                    {viewModel.heroEntry.nextStepLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onStartLesson(viewModel.heroEntry!.lesson.id)}
                  className={[
                    'min-h-[44px] px-5 rounded-full bg-[#F6B93B] hover:bg-[#E5A21F] text-[#1B2559] text-[14.5px] font-extrabold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer',
                    'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white',
                    !prefersReducedMotion ? 'gq-progress-cta' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>
                    {viewModel.heroEntry.status === 'in-progress'
                      ? 'Continue'
                      : 'Start'}
                  </span>
                </button>
              </div>
            </section>
          ) : viewModel.totalReadyCount > 0 ? (
            <section
              aria-labelledby="progress-all-done-title"
              className="relative overflow-hidden rounded-[22px] bg-[#0F7F76] px-4 py-3.5 text-white space-y-2.5"
            >
              <TileCornerPattern isLightBg={false} />
              <TileInnerFrame isLightBg={false} />

              <div className="relative z-10 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-[10px] bg-white text-[#0F7F76] flex items-center justify-center shrink-0 -rotate-4 shadow-[0_2px_0_rgba(15,20,45,0.16)]"
                >
                  <Sparkles className="w-[18px] h-[18px]" strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <h2
                    id="progress-all-done-title"
                    className="text-[18px] leading-[1.2] font-extrabold text-white"
                  >
                    {viewModel.selectedGroup
                      ? `${viewModel.selectedGroup.group.title} complete!`
                      : 'All ready tiles are lit!'}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] font-medium text-white leading-snug">
                    Revisit any lesson below to refresh a concept or retake its test.
                  </p>
                </div>
              </div>

              {onOpenLessons ? (
                <button
                  type="button"
                  onClick={onOpenLessons}
                  className="relative z-10 w-full min-h-[44px] px-4 rounded-[14px] bg-[#1B2559] hover:bg-[#141D47] border-[1.5px] border-white/25 text-white text-[14px] font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Browse all lessons</span>
                </button>
              ) : null}
            </section>
          ) : null}
        </div>

        {/* Right Column on Desktop: Status Tabs + Lesson Rows */}
        <div className="lg:col-span-7 space-y-2.5">
          {viewModel.selectedGroup ? (
            <div className="flex items-center justify-between gap-2 px-0.5">
              <p className="text-[12.5px] font-bold text-[#1B2559] dark:text-[#F3EFE4] truncate">
                Filtered: {viewModel.selectedGroup.group.title}
              </p>
              <button
                type="button"
                onClick={() => setGroupFilter('all')}
                className="min-h-[44px] -my-2 px-2.5 rounded-[10px] text-[12.5px] font-extrabold text-[#9C4F08] dark:text-[#FFC64B] hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
              >
                Show all groups
              </button>
            </div>
          ) : null}

          <div
            role="tablist"
            aria-label="Lesson status"
            className="grid grid-cols-3 gap-1 rounded-[16px] bg-[#F1E9D2] dark:bg-[#192036] p-1"
          >
            {STATUS_TABS.map(({ id, label }) => {
              const isSelected = progressTab === id;
              const count = viewModel.statusCounts[id];
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setProgressTab(id);
                    progressListRef.current?.scrollIntoView({
                      block: 'nearest',
                      behavior: 'smooth',
                    });
                  }}
                  className={[
                    'min-h-[46px] px-1.5 py-1 rounded-[12px] flex flex-col items-center justify-center text-center transition-colors cursor-pointer min-w-0',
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
                      'text-[11px] leading-tight font-bold whitespace-nowrap mt-0.5',
                      isSelected ? 'text-white' : 'text-[#5D574B] dark:text-[#B4B9CE]',
                    ].join(' ')}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <section
            ref={progressListRef}
            role="region"
            aria-label={`${progressTab} lessons`}
            className="space-y-2 scroll-mt-2"
          >
            {activeEntries.length > 0 ? (
              <div className="pb-1.5">
                <TileGroutFloor gridClassName="grid-cols-1">
                  {activeEntries.map((entry, idx) => renderLessonRow(entry, idx))}
                </TileGroutFloor>
              </div>
            ) : (
              <div className="rounded-[18px] border-[1.5px] border-dashed border-[#D6CBAE] dark:border-[#3D4A70] bg-[#FFFDF6] dark:bg-[#1B2238] px-4 py-6 text-center space-y-2">
                <span
                  aria-hidden="true"
                  className="mx-auto w-11 h-11 rounded-full bg-[#D9FAF5] dark:bg-[#132C2B] text-[#0F7F76] dark:text-[#5EEAD4] flex items-center justify-center"
                >
                  <Check className="w-5 h-5" strokeWidth={2.7} />
                </span>
                <p className="text-[15px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                  No{' '}
                  {progressTab === 'completed'
                    ? 'completed'
                    : progressTab === 'in-progress'
                      ? 'in-progress'
                      : 'not-started'}{' '}
                  lessons
                  {viewModel.selectedGroup ? ' in this group' : ' yet'}
                </p>
                <p className="text-[13px] text-[#6B6557] dark:text-[#B4B9CE] max-w-[300px] mx-auto">
                  {progressTab === 'completed'
                    ? 'Finish Learn, Guided and Practice in a lesson and it will light up here.'
                    : progressTab === 'in-progress'
                      ? 'Start any lesson from the Not started tab and your progress appears here.'
                      : 'You have started or completed every lesson here.'}
                </p>
                {viewModel.selectedGroup ? (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setGroupFilter('all')}
                      className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-full bg-[#1B2559] dark:bg-[#FFC64B] text-white dark:text-[#1B2559] text-[13px] font-extrabold cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                    >
                      Show all groups
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </section>

          <p className="flex items-center justify-center gap-1.5 py-1 text-center text-[12px] text-[#6B6557] dark:text-[#B4B9CE]">
            <ShieldCheck className="w-4 h-4 text-[#0F7F76] dark:text-[#5EEAD4] shrink-0" aria-hidden="true" />
            <span>Progress stays on this device. No account needed.</span>
          </p>
        </div>
      </div>
    </div>
  );
};
