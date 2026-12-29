/**
 * ============================================================================
 * GRAMMAR QUEST — STAGE 1: STORY INTRODUCTION (COURTYARD & NOTICEBOARD)
 * ============================================================================
 * Introduces each lesson's grammar problem in a responsive single-screen Story
 * stage designed for Mira, Arjun, and Śukaji across all viewport heights:
 *  - Proportional single-unit scene scaling (358:236 mobile, 150px–236px)
 *  - Docked speaker card with ghost height reservation & text-only scroll fallback
 *  - Board bottom-sheet helper scraps with pause-while-open & focus return
 *  - Shared tunable typewriter speed (~30 chars/sec) & reduced-motion support
 * ============================================================================
 */

import React, { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { FastForward, Wind, X, ZoomIn } from 'lucide-react';
import type { MissionStoryIntro } from '../../../schemas/grammarEngine.schema';
import {
  AppShellFooter,
  CHARACTER_MASTERS,
  CourtyardNoticeboardScene,
  ModalDialog,
  useAppScroll,
} from '../../../components';
import { SPEAKER_THEMES, SpeakerPortrait } from '../speakerTheme';
import { LessonNavigation } from './LessonNavigation';
import { playCharacterDialogue } from '../../../services/feedback/feedbackService';
import { useFeedbackEvent } from '../../../hooks/useFeedbackEvent';
import { useTheme } from '../../../hooks/useTheme';

export interface StoryIntroStageProps {
  missionId: string;
  missionTitle: string;
  storyIntro: MissionStoryIntro;
  onStartTeaching: () => void;
  onAdvanceStory?: () => void;
}

export const STORY_TYPEWRITER_CHAR_MS = 34;
const PORTRAIT_LEAD_MS = 320;

export const StoryIntroStage: React.FC<StoryIntroStageProps> = ({
  missionId,
  missionTitle,
  storyIntro,
  onStartTeaching,
  onAdvanceStory,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isDark } = useTheme();
  const { scrollToTop } = useAppScroll();
  const [beatIndex, setBeatIndex] = useState(0);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isBoardOpen, setIsBoardOpen] = useState(false);
  const [animationSeed, setAnimationSeed] = useState(0);

  const boardTitleId = useId();
  const boardButtonRef = useRef<HTMLButtonElement | null>(null);
  const boardCloseRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    scrollToTop('auto');
  }, [beatIndex, scrollToTop]);

  const beats = storyIntro.beats;
  const activeBeat = beats[beatIndex] ?? beats[0];
  const fullDialogue = activeBeat.dialogue;
  const speakerSpec = CHARACTER_MASTERS[activeBeat.speaker];
  const theme = SPEAKER_THEMES[activeBeat.speaker];
  const isLastBeat = beatIndex >= beats.length - 1;
  const hasHelperPanel = storyIntro.scatteredFragments.length > 0;
  const effectivePaused = isManuallyPaused || isBoardOpen;

  useFeedbackEvent(
    `story:${missionId}:${activeBeat.id}:${animationSeed}`,
    () => playCharacterDialogue(activeBeat.speaker, `story:${missionId}:${activeBeat.id}`),
  );

  const [typedCount, setTypedCount] = useState<number>(() =>
    prefersReducedMotion ? fullDialogue.length : 0,
  );

  // Reset typewriter cleanly on scene change or replay
  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedCount(fullDialogue.length);
    } else {
      setTypedCount(0);
    }
  }, [beatIndex, animationSeed, fullDialogue.length, prefersReducedMotion]);

  // Pausable shared typewriter timer (~30 chars/sec)
  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedCount(fullDialogue.length);
      return;
    }
    if (effectivePaused || typedCount >= fullDialogue.length) {
      return;
    }

    const delay = typedCount === 0 ? PORTRAIT_LEAD_MS : STORY_TYPEWRITER_CHAR_MS;
    const timer = window.setTimeout(() => {
      setTypedCount((count) => Math.min(count + 1, fullDialogue.length));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [
    typedCount,
    fullDialogue.length,
    effectivePaused,
    prefersReducedMotion,
    beatIndex,
    animationSeed,
  ]);

  const isTypingComplete = typedCount >= fullDialogue.length;
  const isActivelyTyping = !prefersReducedMotion && !isTypingComplete;
  const displayedDialogue = fullDialogue.slice(0, typedCount);

  const handleNext = () => {
    onAdvanceStory?.();
    setIsBoardOpen(false);
    if (!isLastBeat) {
      setIsManuallyPaused(false);
      setBeatIndex((i) => i + 1);
      setAnimationSeed((s) => s + 1);
    } else {
      onStartTeaching();
    }
  };

  const handlePrevious = () => {
    if (beatIndex > 0) {
      setIsBoardOpen(false);
      setIsManuallyPaused(false);
      setBeatIndex((i) => i - 1);
      setAnimationSeed((s) => s + 1);
    }
  };

  const handleReplay = () => {
    setIsBoardOpen(false);
    setIsManuallyPaused(false);
    setTypedCount(prefersReducedMotion ? fullDialogue.length : 0);
    setAnimationSeed((s) => s + 1);
  };

  const handleRevealDialogue = () => {
    if (!isTypingComplete) {
      setTypedCount(fullDialogue.length);
    }
  };

  const renderSpeakerPortrait = () => (
    <SpeakerPortrait
      key={`portrait-${activeBeat.id}-${animationSeed}`}
      characterId={activeBeat.speaker}
      expression={activeBeat.expression}
      sizePx={40}
      animatePop={!prefersReducedMotion}
      isTalking={isActivelyTyping && !effectivePaused}
    />
  );

  return (
    <div
      className={[
        'gq-story-stage flex-1 min-h-0 flex flex-col',
        effectivePaused ? 'gq-story-paused' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="w-full max-w-[920px] mx-auto px-3 sm:px-6 py-2 sm:py-3 flex-1 min-h-[360px] flex flex-col gap-[10px]">
        {/* Compact Scene Header */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A15C00] dark:text-[#FBBF24] uppercase tracking-wide">
              <Wind className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{storyIntro.settingLabel}</span>
            </span>
            <h2 className="font-heading text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4] truncate">
              {storyIntro.sceneTitle}
            </h2>
          </div>

          {!isLastBeat ? (
            <button
              type="button"
              onClick={() => {
                onAdvanceStory?.();
                onStartTeaching();
              }}
              className="inline-flex items-center gap-1 min-h-[44px] px-3.5 rounded-[12px] border border-[#E5E2D9] dark:border-[#2E3859] bg-white dark:bg-[#1B2238] text-xs font-semibold text-[#263A70] dark:text-[#F3EFE4] hover:bg-[#F5F2EA] dark:hover:bg-[#232C47] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Skip intro</span>
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {/* 2D Courtyard & Noticeboard Scene + Sibling Caption / Board Sheet Trigger */}
        <div className="relative w-full flex-[1_1_150px] min-h-[150px] max-h-[236px] flex items-center justify-center">
          <CourtyardNoticeboardScene
            mode="scattered"
            sceneVariant={storyIntro.sceneVariant ?? 'noticeboard'}
            sceneFocus={activeBeat.sceneFocus}
            isPaused={effectivePaused}
            isTyping={isActivelyTyping}
            animationSeed={animationSeed}
            fitContainer
            hideBoardTrigger
            overlaySibling={
              <>
                {activeBeat.cardPreviewText ? (
                  <div
                    key={`preview-${activeBeat.id}-${animationSeed}`}
                    className={[
                      'pointer-events-none absolute top-1 left-1 sm:top-1.5 sm:left-1.5 z-20 rounded-[10px] bg-white/95 dark:bg-[#1B2238]/95 border border-dashed px-2 py-0.5 sm:py-1 text-[10.5px] sm:text-xs leading-[1.15] sm:leading-tight font-semibold text-[#263A70] dark:text-[#F3EFE4] shadow-xs',
                      hasHelperPanel
                        ? 'max-w-[calc(100%-150px)] sm:max-w-[calc(100%-180px)]'
                        : 'max-w-[calc(100%-12px)]',
                      !prefersReducedMotion ? 'gq-story-card-fade-up' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={{ borderColor: theme.fgVar }}
                  >
                    {storyIntro.cardPreviewLabel ?? 'Scrap on the ground:'}{' '}
                    <span style={{ color: theme.fgVar }}>{activeBeat.cardPreviewText}</span>
                  </div>
                ) : null}

                {hasHelperPanel ? (
                  <button
                    ref={boardButtonRef}
                    type="button"
                    onClick={() => setIsBoardOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={isBoardOpen}
                    className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 z-20 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D8D2C5] dark:border-[#3A466D] bg-white/95 dark:bg-[#1B2238]/95 px-2.5 sm:px-3 text-xs font-bold text-[#263A70] dark:text-[#F3EFE4] shadow-md hover:bg-white dark:hover:bg-[#232C47] cursor-pointer whitespace-nowrap focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#F3EFE4]"
                  >
                    <ZoomIn className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      Board · Scene {beatIndex + 1}/{beats.length}
                    </span>
                  </button>
                ) : null}
              </>
            }
          />
        </div>

        {/* Interactive Speaker Dialogue Card (tap to finish typing immediately) */}
        <section
          aria-label={`${speakerSpec.name} (${theme.roleLabel}) speaks`}
          role={!isTypingComplete ? 'button' : undefined}
          tabIndex={!isTypingComplete ? 0 : undefined}
          onClick={!isTypingComplete ? handleRevealDialogue : undefined}
          onKeyDown={
            !isTypingComplete
              ? (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleRevealDialogue();
                  }
                }
              : undefined
          }
          className={[
            'relative flex-[0_1_auto] min-h-0 flex flex-col gap-2 rounded-[16px] pt-[12px] px-[14px] pb-[14px] select-text',
            !isTypingComplete ? 'cursor-pointer' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{
            backgroundColor: theme.tintVar,
            border: `1.5px solid ${theme.borderVar}`,
            transition: prefersReducedMotion
              ? 'none'
              : 'background-color 0.35s ease, border-color 0.35s ease',
          }}
        >
          {/* Top-edge diamond pointer aligned under speaking character */}
          <span
            aria-hidden="true"
            className="absolute -top-[7px] w-3 h-3 rotate-45 -translate-x-1/2 pointer-events-none"
            style={{
              left: theme.pointerLeft,
              backgroundColor: theme.tintVar,
              borderLeft: `1.5px solid ${theme.borderVar}`,
              borderTop: `1.5px solid ${theme.borderVar}`,
              transition: prefersReducedMotion
                ? 'none'
                : 'left 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.35s ease, border-color 0.35s ease',
            }}
          />

          <div className="flex items-start justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {renderSpeakerPortrait()}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="font-character px-2.5 py-0.5 rounded-[8px] text-white text-[13px] leading-snug"
                    style={{ backgroundColor: theme.solid }}
                  >
                    {speakerSpec.name}
                  </span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: theme.fgVar }}
                  >
                    {theme.roleLabel}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#263A70]/85 dark:text-[#E5E2D9]/85 mt-0.5 leading-snug">
                  {activeBeat.actionLabel}
                </p>
              </div>
            </div>

            {/* Progress Dots */}
            <div className="flex items-center gap-1.5 shrink-0 pt-1.5" aria-hidden="true">
              {beats.map((b, idx) => {
                const isActive = idx === beatIndex;
                const isCompleted = idx < beatIndex;
                return (
                  <span
                    key={b.id}
                    className={[
                      'h-2 rounded-full',
                      isActive ? 'w-6' : 'w-2',
                    ].join(' ')}
                    style={{
                      backgroundColor:
                        isActive || isCompleted
                          ? theme.fgVar
                          : isDark
                            ? 'rgba(243, 239, 228, 0.24)'
                            : 'rgba(38, 58, 112, 0.2)',
                      opacity: isCompleted ? 0.5 : 1,
                      transition: prefersReducedMotion
                        ? 'none'
                        : 'width 0.3s ease, background-color 0.3s ease, opacity 0.3s ease',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Typewriter Dialogue Box (ghost reserves final height; internal scroll only as last resort) */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <p className="sr-only">“{fullDialogue}”</p>
            <div className="grid">
              <p
                aria-hidden="true"
                className="col-start-1 row-start-1 invisible pointer-events-none select-none text-base font-medium text-[#263A70] dark:text-[#F3EFE4] leading-[1.5]"
              >
                “{fullDialogue}”
              </p>
              <p
                aria-hidden="true"
                aria-live="off"
                className="col-start-1 row-start-1 text-base font-medium text-[#263A70] dark:text-[#F3EFE4] leading-[1.5]"
              >
                “{displayedDialogue}
                {isActivelyTyping ? (
                  <span
                    aria-hidden="true"
                    className="inline-block w-[2px] h-[1em] align-middle ml-0.5 rounded-full gq-story-caret"
                    style={{ backgroundColor: theme.fgVar }}
                  />
                ) : (
                  '”'
                )}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Helper Scraps / Clues Modal Bottom Sheet */}
      {hasHelperPanel ? (
        <ModalDialog
          isOpen={isBoardOpen}
          onClose={() => setIsBoardOpen(false)}
          ariaLabelledBy={boardTitleId}
          placement="bottom-sheet"
          closeOnBackdropClick
          closeOnEscape
          initialFocusRef={boardCloseRef}
          returnFocusRef={boardButtonRef}
          dialogClassName="w-full sm:max-w-lg rounded-t-[24px] sm:rounded-[24px] bg-white dark:bg-[#1B2238] border border-[#E5E2D9] dark:border-[#2E3859] shadow-xl max-h-[82dvh] overflow-y-auto"
        >
          <div className="px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom,0px))] sm:p-5 space-y-3">
            <div
              aria-hidden="true"
              className="mx-auto h-1 w-10 rounded-full bg-[#E5E2D9] dark:bg-[#3A466D] sm:hidden"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-0.5">
                <h3
                  id={boardTitleId}
                  className="text-sm font-bold text-[#263A70] dark:text-[#F3EFE4]"
                >
                  {storyIntro.previewSectionTitle ?? `Torn noticeboard scraps (${missionTitle})`}
                </h3>
                <p className="text-xs font-semibold text-[#4B5C8A] dark:text-[#B4B9CE] tabular-nums">
                  Scene {beatIndex + 1} of {beats.length}
                </p>
              </div>

              <button
                ref={boardCloseRef}
                type="button"
                onClick={() => setIsBoardOpen(false)}
                aria-label="Close"
                className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 rounded-[12px] border border-[#E5E2D9] dark:border-[#3A466D] bg-[#FDFCF9] dark:bg-[#141A2B] text-xs font-bold text-[#263A70] dark:text-[#F3EFE4] hover:bg-[#F5F2EA] dark:hover:bg-[#232C47] cursor-pointer shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#F3EFE4]"
              >
                <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {storyIntro.scatteredFragments.map((fragment, idx) => {
                const lower = fragment.toLowerCase();
                const customHighlights = storyIntro.highlightFragments ?? [];
                const isCustomMatch =
                  customHighlights.length > 0 &&
                  customHighlights.some((h) => lower.includes(h.toLowerCase()));
                const isCricketChip = lower.includes('plays cricket');
                const isSubjectChip = lower.includes('the little boy');
                const pulseInScene2 =
                  activeBeat.sceneFocus === 'arjun-picks-up' &&
                  (isCricketChip || isCustomMatch);
                const pulseInScene3 =
                  activeBeat.sceneFocus === 'shuka-explains' &&
                  (isCricketChip || isSubjectChip || isCustomMatch);

                const pulseClass =
                  !prefersReducedMotion && (pulseInScene2 || (pulseInScene3 && isCricketChip))
                    ? 'gq-story-chip-glow-teal'
                    : !prefersReducedMotion && pulseInScene3 && (isSubjectChip || isCustomMatch)
                      ? 'gq-story-chip-glow-amber'
                      : '';

                return (
                  <span
                    key={fragment}
                    className={[
                      'px-2.5 py-1 rounded-[9px] border text-xs font-medium transition-colors',
                      pulseInScene2 || (pulseInScene3 && isCricketChip)
                        ? 'bg-[#DDF4F0] dark:bg-[#132C2B] border-[#0F7F76] dark:border-[#227C74] text-[#263A70] dark:text-[#D9FAF5] font-semibold'
                        : pulseInScene3 && (isSubjectChip || isCustomMatch)
                          ? 'bg-[#FFF4D6] dark:bg-[#2C2314] border-[#D97706] dark:border-[#B4771E] text-[#263A70] dark:text-[#FFE7B3] font-semibold'
                          : idx % 2 === 0
                            ? 'bg-[#FFF4D6] dark:bg-[#2C2314] border-[#F2DFB6] dark:border-[#6E5322] text-[#263A70] dark:text-[#F3EFE4]'
                            : 'bg-[#D9FAF5] dark:bg-[#132C2B] border-[#A8E8DF] dark:border-[#227C74] text-[#263A70] dark:text-[#F3EFE4]',
                      pulseClass,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {fragment}
                  </span>
                );
              })}
            </div>
          </div>
        </ModalDialog>
      ) : null}

      {/* Reserved Bottom Action Region */}
      <AppShellFooter>
        <LessonNavigation
          currentStepIndex={beatIndex}
          totalSteps={beats.length}
          isPaused={effectivePaused}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onTogglePause={() => setIsManuallyPaused((p) => !p)}
          onReplay={handleReplay}
          nextLabel={isLastBeat ? 'Start Lesson' : 'Next'}
          nudgeNextArrow={isTypingComplete && !effectivePaused && !prefersReducedMotion}
        />
      </AppShellFooter>
    </div>
  );
};
