/**
 * ============================================================================
 * GRAMMAR QUEST — HOME DASHBOARD (TILED FLOOR VISUAL LANGUAGE)
 * ============================================================================
 * Compact, mobile-first learning dashboard visually unified with the Lessons
 * floor-tile screen by reusing shared TileFloor primitives, group themes,
 * icons, and catalog counts:
 *  1. Greeting Card ("Namaste, Learner!", Choose your class, preserved trio art)
 *  2. My Progress Card (square-per-lesson progress strip across all catalog lessons)
 *  3. UP NEXT Tile (group-coloured wide floor tile with 5 step squares & Start CTA)
 *  4. ALSO READY Section ("Browse all {N}" + up to 2 group-coloured tiles in grout)
 * ============================================================================
 */

import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  ChevronRight,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  ClassLevel,
  PlaceholderMissionSummary,
  StudentProgressRecord,
} from '../../schemas/lesson.schema';
import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import type { CatalogLessonSummary } from '../../content/curriculumCatalog';
import {
  TileCornerPattern,
  TileGroutFloor,
  TileIconChip,
  TileInnerFrame,
  TileStickerPill,
  WelcomeTrioIllustration,
} from '../../components';
import { buildHomeDashboardViewModel } from './homeSelectors';
import { useTheme } from '../../hooks/useTheme';

export interface DashboardProps {
  progress: StudentProgressRecord;
  assessmentAttemptsByMission?: Record<string, AssessmentAttemptRecord>;
  onSelectClass?: (classLevel: ClassLevel) => void;
  onStartLesson?: (missionId: string) => void;
  onPreviewMission?: (mission: PlaceholderMissionSummary) => void;
  onOpenMissions: () => void;
}

const CLASS_OPTIONS: ClassLevel[] = [9, 10];

export const Dashboard: React.FC<DashboardProps> = ({
  progress,
  assessmentAttemptsByMission = {},
  onSelectClass,
  onStartLesson,
  onPreviewMission,
  onOpenMissions,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isDark } = useTheme();
  const [hasPlayedTileEntrance, setHasPlayedTileEntrance] = useState(false);

  const {
    totalCatalogCount,
    completedCount,
    catalogSquares,
    allEligibleCompleted,
    upNext,
    alsoReady,
  } = buildHomeDashboardViewModel(progress, assessmentAttemptsByMission);

  // Tile entrance runs once per screen visit (never replayed on class switches)
  useEffect(() => {
    if (prefersReducedMotion) {
      setHasPlayedTileEntrance(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setHasPlayedTileEntrance(true);
    }, 750);
    return () => window.clearTimeout(timer);
    // Intentionally run once per screen visit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shouldAnimateTileEntrance = !hasPlayedTileEntrance && !prefersReducedMotion;

  const handleOpenLesson = (lesson: CatalogLessonSummary) => {
    if (onStartLesson) {
      onStartLesson(lesson.id);
      return;
    }
    if (onPreviewMission) {
      onPreviewMission({
        id: lesson.id,
        missionNumber: '',
        classLevel: progress.selectedClass,
        title: lesson.title,
        topicLabel: lesson.categoryTitle,
        shortDescription: lesson.conceptSummary,
        estimatedMinutes: lesson.estimatedMinutes ?? 8,
        iconKind: lesson.iconKind,
        status: lesson.status,
      });
    }
  };

  return (
    <div className="gq-home-floor space-y-2 sm:space-y-3 lg:space-y-4">
      {/* 1. Greeting Card */}
      <section
        aria-label="Welcome to Grammar Quest"
        data-tour="home-dashboard"
        className="relative overflow-hidden rounded-[22px] bg-[#FFFDF6] dark:bg-[#1B2238] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] px-4 py-3 sm:px-5 sm:py-4 min-h-[164px] flex items-center"
      >
        <TileInnerFrame className="rounded-[18px] border-[#EAE2CC] dark:border-[#2F3A5C]" />
        <TileCornerPattern
          anchor="top-left"
          strokeColor={isDark ? '#FFFFFF' : '#1B2559'}
          strokeOpacity={isDark ? 0.06 : 0.07}
        />

        <div className="relative z-20 max-w-[192px] min-[375px]:max-w-[208px] min-[390px]:max-w-[218px] sm:max-w-[380px] md:max-w-[460px]">
          <h1 className="text-[20px] min-[360px]:text-[22px] sm:text-[26px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#1B2559] dark:text-[#F3EFE4] min-[375px]:whitespace-nowrap sm:whitespace-normal">
            Namaste, Learner!
          </h1>
          <p className="text-[12.5px] sm:text-[13.5px] font-medium leading-[1.3] text-[#4A5170] dark:text-[#B4B9CE] mt-0.5">
            Explore English grammar step by step.
          </p>

          <div className="mt-2">
            <p
              id="home-choose-class-label"
              className="text-[11px] font-bold text-[#4A5170] dark:text-[#B4B9CE] leading-tight mb-1"
            >
              Choose your class
            </p>
            <div
              role="radiogroup"
              aria-labelledby="home-choose-class-label"
              className="inline-flex items-center gap-0.5 rounded-[14px] bg-[#F1E9D2] dark:bg-[#141A2B] p-0.5"
            >
              {CLASS_OPTIONS.map((classLevel) => {
                const isSelected = progress.selectedClass === classLevel;
                return (
                  <button
                    key={classLevel}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectClass?.(classLevel)}
                    className={[
                      'min-h-[44px] px-3 rounded-[12px] text-[12px] font-extrabold whitespace-nowrap transition-colors cursor-pointer',
                      'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                      isSelected
                        ? 'bg-[#1B2559] dark:bg-[#F6B93B] text-white dark:text-[#1B2559]'
                        : 'bg-transparent text-[#1B2559] dark:text-[#E5E2D9] hover:bg-[#E7DEC7]/60 dark:hover:bg-[#252E4A]',
                    ].join(' ')}
                  >
                    Class {classLevel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preserved Trio Artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-[-4px] bottom-0 z-10 w-[124px] h-[104px] min-[360px]:w-[148px] min-[360px]:h-[120px] min-[390px]:w-[168px] min-[390px]:h-[136px] sm:w-[228px] sm:h-[154px] md:w-[256px] md:h-[164px] flex items-end justify-end"
        >
          <span className="absolute right-2 bottom-[-14px] w-[108px] h-[108px] min-[390px]:w-[136px] min-[390px]:h-[136px] sm:w-[192px] sm:h-[192px] rounded-full bg-[#FCE9BE] dark:bg-[#F6B93B]/20" />
          <WelcomeTrioIllustration className="relative z-10 w-full h-auto max-h-full block translate-y-[2px]" />
        </div>
      </section>

      {/* Main Content Grid (Mobile exact order: My Progress -> UP NEXT -> Also ready) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2 sm:gap-3 lg:gap-5 items-start">
        {/* 2. My Progress Card */}
        <section
          aria-labelledby="learning-progress-heading"
          className="lg:col-span-5 lg:order-2 rounded-[20px] bg-[#FFFDF6] dark:bg-[#1B2238] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] px-4 py-2.5 sm:py-3.5 space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2
              id="learning-progress-heading"
              className="text-[15.5px] sm:text-[16.5px] font-extrabold leading-tight text-[#1B2559] dark:text-[#F3EFE4]"
            >
              My Progress
            </h2>
            <span className="text-[12.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] tabular-nums whitespace-nowrap">
              {completedCount} of {totalCatalogCount}{' '}
              {totalCatalogCount === 1 ? 'lesson' : 'lessons'} completed
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Completed lessons"
            aria-valuemin={0}
            aria-valuemax={totalCatalogCount}
            aria-valuenow={completedCount}
            className="flex flex-wrap items-center gap-[3px] py-0.5"
          >
            {catalogSquares.map((sq) => (
              <span
                key={sq.id}
                aria-hidden="true"
                className={[
                  'w-[11px] h-[11px] rounded-[3px] border',
                  sq.completed
                    ? 'bg-[#F6B93B] border-[#E5A21F]'
                    : 'bg-transparent border-[#C9BE9C] dark:border-[#49567F]',
                ].join(' ')}
              />
            ))}
          </div>

          <p className="flex items-center gap-1.5 text-[11.5px] leading-[1.3] font-medium text-[#0B5F58] dark:text-[#5EEAD4]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Each square is a lesson. Filled squares are completed. Saved on this device.
            </span>
          </p>
        </section>

        {/* 3. UP NEXT Tile + 4. ALSO READY Section */}
        <div className="lg:col-span-7 lg:order-1 space-y-2 sm:space-y-3">
          {upNext ? (
            <div className="pb-1.5">
              <TileGroutFloor gridClassName="grid-cols-1">
                {(() => {
                  const isLightTile = Boolean(upNext.groupTheme.isLightBg);
                  return (
                    <article
                      data-tour="home-up-next"
                      aria-labelledby="up-next-lesson-title"
                      style={{
                        backgroundColor: upNext.groupTheme.bg,
                        color: upNext.groupTheme.text,
                        ...(shouldAnimateTileEntrance ? { animationDelay: '0ms' } : {}),
                      }}
                      className={[
                        'relative overflow-hidden p-3.5 space-y-2',
                        shouldAnimateTileEntrance ? 'gq-tile-enter' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <TileCornerPattern isLightBg={isLightTile} />
                      <TileInnerFrame isLightBg={isLightTile} />

                      {/* Top Row: 44x44 White Icon Chip + Group/Title/Subtitle + UP NEXT Sticker */}
                      <div className="relative z-10 flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <TileIconChip
                            size="lg"
                            iconKey={upNext.groupIconKey}
                            color={isLightTile ? '#1B2559' : upNext.groupTheme.bg}
                            className="mt-0.5"
                          />

                          <div className="min-w-0 flex-1">
                            <p
                              className={[
                                'text-[11px] font-extrabold uppercase tracking-[0.05em] leading-tight truncate',
                                isLightTile ? 'text-[#1B2559]/85' : 'text-white',
                              ].join(' ')}
                            >
                              {upNext.lesson.categoryTitle}
                            </p>
                            <h3
                              id="up-next-lesson-title"
                              className="text-[19px] leading-[1.18] font-extrabold tracking-[-0.015em] mt-0.5 break-words"
                            >
                              {upNext.lesson.title}
                            </h3>
                            <p
                              className={[
                                'text-[12.5px] font-semibold leading-[1.25] mt-0.5 truncate',
                                isLightTile ? 'text-[#1B2559]/85' : 'text-white',
                              ].join(' ')}
                            >
                              {upNext.flavourTitle ?? upNext.lesson.conceptSummary}
                            </p>
                          </div>
                        </div>

                        <TileStickerPill
                          isLightBg={isLightTile}
                          tileBgColor={upNext.groupTheme.bg}
                          className="shrink-0 mt-0.5"
                        >
                          UP NEXT
                        </TileStickerPill>
                      </div>

                      {/* 5 Step Squares + Steps Summary Label */}
                      {upNext.journeySteps.length > 0 ? (
                        <div className="relative z-10 flex items-center gap-2 flex-wrap">
                          <span
                            aria-hidden="true"
                            className="inline-flex items-center gap-[3px] shrink-0"
                          >
                            {upNext.journeySteps.map((step, idx) => {
                              const isDone = upNext.stepCompletedFlags[idx];
                              return (
                                <span
                                  key={step}
                                  className={[
                                    'w-[9px] h-[9px] rounded-[2px] border-[1.5px]',
                                    isLightTile
                                      ? isDone
                                        ? 'bg-[#1B2559] border-[#1B2559]'
                                        : 'bg-transparent border-[#1B2559]/75'
                                      : isDone
                                        ? 'bg-white border-white'
                                        : 'bg-transparent border-white/85',
                                  ].join(' ')}
                                />
                              );
                            })}
                          </span>

                          <span
                            className={[
                              'text-[11.5px] font-bold leading-snug',
                              isLightTile ? 'text-[#1B2559]/85' : 'text-white',
                            ].join(' ')}
                          >
                            {upNext.stepsSummaryLabel}
                          </span>
                        </div>
                      ) : null}

                      {/* Primary Full-Width Navy CTA */}
                      <button
                        type="button"
                        onClick={() => handleOpenLesson(upNext.lesson)}
                        className={[
                          'relative z-10 w-full h-12 px-4 rounded-[16px] bg-[#1B2559] hover:bg-[#141D47] text-white text-[14.5px] font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer gq-cta-gentle-pulse',
                          'focus-visible:outline-[3px] focus-visible:outline-offset-2',
                          isLightTile
                            ? 'focus-visible:outline-[#1B2559]'
                            : 'border-[1.5px] border-white/25 focus-visible:outline-white',
                        ].join(' ')}
                      >
                        <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                        <span>
                          {upNext.status === 'in-progress'
                            ? 'Continue lesson'
                            : 'Start lesson'}
                        </span>
                      </button>
                    </article>
                  );
                })()}
              </TileGroutFloor>
            </div>
          ) : allEligibleCompleted ? (
            <div className="pb-1.5">
              <TileGroutFloor gridClassName="grid-cols-1">
                <article
                  data-tour="home-up-next"
                  aria-labelledby="caught-up-heading"
                  style={{
                    backgroundColor: '#0F7F76',
                    color: '#FFFFFF',
                    ...(shouldAnimateTileEntrance ? { animationDelay: '0ms' } : {}),
                  }}
                  className={[
                    'relative overflow-hidden p-3.5 space-y-2.5',
                    shouldAnimateTileEntrance ? 'gq-tile-enter' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <TileCornerPattern isLightBg={false} />
                  <TileInnerFrame isLightBg={false} />

                  <div className="relative z-10 flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="w-11 h-11 rounded-[12px] bg-white text-[#0F7F76] flex items-center justify-center shrink-0 -rotate-4 shadow-[0_2px_0_rgba(15,20,45,0.16)]"
                    >
                      <Sparkles className="w-[22px] h-[22px]" strokeWidth={2.2} />
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <h2
                        id="caught-up-heading"
                        className="text-[19px] leading-[1.18] font-extrabold tracking-[-0.015em]"
                      >
                        You are all caught up!
                      </h2>
                      <p className="text-[12.5px] font-medium text-white leading-snug">
                        Great work completing every ready lesson. Revisit any lesson whenever you want a quick refresher.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenMissions}
                    className="relative z-10 w-full h-12 px-4 rounded-[16px] bg-[#1B2559] hover:bg-[#141D47] border-[1.5px] border-white/25 text-white text-[14.5px] font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Review lessons</span>
                  </button>

                  <p className="relative z-10 text-[11.5px] font-semibold text-white leading-snug">
                    More lessons are on the way.
                  </p>
                </article>
              </TileGroutFloor>
            </div>
          ) : null}

          {/* 4. Also ready Section */}
          {alsoReady.length > 0 ? (
            <section aria-labelledby="also-ready-heading" className="space-y-1.5 pb-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="also-ready-heading"
                  className="text-[15.5px] sm:text-[16.5px] font-extrabold leading-tight text-[#1B2559] dark:text-[#F3EFE4]"
                >
                  Also ready
                </h2>
                <button
                  type="button"
                  onClick={onOpenMissions}
                  className="inline-flex items-center gap-0.5 min-h-[44px] -my-2 px-1.5 -mr-1.5 rounded-[10px] text-[13px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                >
                  <span>Browse all {totalCatalogCount}</span>
                  <ChevronRight
                    className="w-4 h-4 shrink-0"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <TileGroutFloor>
                {alsoReady.slice(0, 2).map((item, idx) => {
                  const isLightTile = Boolean(item.groupTheme.isLightBg);
                  const subtitle = item.flavourTitle ?? item.lesson.categoryTitle;
                  return (
                    <button
                      key={item.lesson.id}
                      type="button"
                      onClick={() => handleOpenLesson(item.lesson)}
                      aria-label={`Open lesson: ${item.lesson.title}`}
                      style={{
                        backgroundColor: item.groupTheme.bg,
                        color: item.groupTheme.text,
                        ...(shouldAnimateTileEntrance
                          ? { animationDelay: `${(idx + 1) * 70}ms` }
                          : {}),
                      }}
                      className={[
                        'relative flex flex-col justify-between text-left overflow-hidden select-none cursor-pointer',
                        'transition-[transform,filter] duration-[120ms] ease-out active:scale-[0.97] active:brightness-95',
                        'focus-visible:z-20 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                        'min-h-[132px] h-[132px] px-3 sm:px-3.5 py-2.5',
                        alsoReady.length === 1 ? 'col-span-2' : '',
                        shouldAnimateTileEntrance ? 'gq-tile-enter' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <TileCornerPattern isLightBg={isLightTile} />
                      <TileInnerFrame isLightBg={isLightTile} />

                      {/* Top row: 36x36 white icon chip + Ready sticker */}
                      <div className="relative z-10 flex items-start justify-between gap-2 w-full">
                        <TileIconChip
                          size="md"
                          iconKey={item.groupIconKey}
                          color={isLightTile ? '#1B2559' : item.groupTheme.bg}
                        />
                        <TileStickerPill
                          isLightBg={isLightTile}
                          tileBgColor={item.groupTheme.bg}
                        >
                          Ready
                        </TileStickerPill>
                      </div>

                      {/* Bottom row: Title + Subtitle */}
                      <div className="relative z-10 min-w-0 w-full mt-auto pt-1">
                        <h3 className="text-[14px] min-[375px]:text-[15px] font-extrabold tracking-[-0.015em] leading-[1.18] line-clamp-2">
                          {item.lesson.title}
                        </h3>
                        <p
                          className={[
                            'text-[11px] min-[375px]:text-[11.5px] font-semibold leading-[1.22] mt-0.5 truncate',
                            isLightTile ? 'text-[#1B2559]/85' : 'text-white',
                          ].join(' ')}
                        >
                          {subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </TileGroutFloor>
            </section>
          ) : !allEligibleCompleted && totalCatalogCount > 0 ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onOpenMissions}
                className="inline-flex items-center gap-0.5 min-h-[44px] px-1.5 -mr-1.5 rounded-[10px] text-[13px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] hover:underline whitespace-nowrap cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
              >
                <span>Browse all {totalCatalogCount}</span>
                <ChevronRight
                  className="w-4 h-4 shrink-0"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
