/**
 * ============================================================================
 * GRAMMAR QUEST — INTERACTIVE WORD LABORATORY (THREE-LAYER GUIDED SHELL)
 * ============================================================================
 * Implements the 3-layer architecture for all Guided activities (A–F):
 * 1. Bottom layer: scrollable question content (compact top, speech bubble, activity view).
 * 2. Middle layer: absolutely positioned feedback sheet with grab handle & 60% max height scroll.
 * 3. Top layer: fixed action bar with 56x56 reset button, 56px primary button, and slim nav row.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  Star,
} from 'lucide-react';
import type {
  CategoriseActivity,
  WordLabActivity,
} from '../../../schemas/grammarEngine.schema';
import {
  AppShellFooter,
  AppShellSubHeader,
  Button,
  ScrollMoreHint,
  useAppScroll,
} from '../../../components';
import { SPEAKER_THEMES, SpeakerPortrait } from '../speakerTheme';
import { IdentifyGroupActivity } from './IdentifyGroupActivity';
import { IdentifyBothActivity } from './IdentifyBothActivity';
import { CategorisationActivity } from './CategorisationActivity';
import { SortSentencesMcqActivity } from './SortSentencesMcqActivity';
import { SentenceBuilder } from './SentenceBuilder';
import {
  ErrorIdentificationView,
  MissingWordsView,
  WordReplacementView,
} from './WordLabChallengeActivity';
import { playLearningFeedback } from '../../../services/feedback/feedbackService';

export interface WordLaboratoryProps {
  isActive?: boolean;
  activities: WordLabActivity[];
  initialSolvedIds?: string[];
  hasIndependentPractice?: boolean;
  onActiveActivityChange?: (activity: WordLabActivity) => void;
  onSolvedIdsChange?: (solvedIds: string[]) => void;
  onAllSolved?: () => void;
  onRecordActivityStars?: (activityId: string, stars: 1 | 2 | 3) => void;
  onBackToLesson: () => void;
  onFinishMissionPractice: (allSolved: boolean) => void;
}

const LAB_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const LAB_SHORT_NAMES = ['Identify', 'Sort', 'Build', 'Swap', 'Complete', 'Fix'];

function getActivityTabParts(
  activity: WordLabActivity,
  index: number,
): { letter: string; shortName: string } {
  const defaultLetter = LAB_LETTERS[index] ?? String.fromCharCode(65 + index);
  const defaultName = LAB_SHORT_NAMES[index] ?? `Task ${index + 1}`;
  if (!activity.tabLabel) {
    return { letter: defaultLetter, shortName: defaultName };
  }
  const match = /^([A-F])\.\s*(.+)$/i.exec(activity.tabLabel.trim());
  if (match) {
    return {
      letter: match[1].toUpperCase(),
      shortName: match[2].trim(),
    };
  }
  return {
    letter: defaultLetter,
    shortName: activity.tabLabel.trim(),
  };
}

function isSentencePurposeCategories(act: CategoriseActivity): boolean {
  const ids = new Set(act.categories.map((c) => c.id));
  return (
    ids.size === 4 &&
    ids.has('declarative') &&
    ids.has('interrogative') &&
    ids.has('imperative') &&
    ids.has('exclamatory')
  );
}

function isSentencePurposeSort(act: WordLabActivity): boolean {
  return act.kind === 'categorise' && isSentencePurposeCategories(act);
}

export const WordLaboratory: React.FC<WordLaboratoryProps> = ({
  isActive = true,
  activities,
  initialSolvedIds,
  hasIndependentPractice = false,
  onActiveActivityChange,
  onSolvedIdsChange,
  onAllSolved,
  onRecordActivityStars,
  onBackToLesson,
  onFinishMissionPractice,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollToTop } = useAppScroll();
  const [activeIndex, setActiveIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>(() => initialSolvedIds ?? []);
  const solvedIdsRef = React.useRef<string[]>(solvedIds);
  solvedIdsRef.current = solvedIds;

  const [categoriseResetNonce, setCategoriseResetNonce] = useState(0);
  const [categoriseHasProgress, setCategoriseHasProgress] = useState(false);
  const shukaTheme = SPEAKER_THEMES.shuka;

  // Activity check / feedback state tracking per activity ID
  const [checkedStateMap, setCheckedStateMap] = useState<Record<string, 'idle' | 'correct' | 'incorrect'>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, { title: string; message: string; status: 'correct' | 'try-again' }>>({});
  const [hasSelectionMap, setHasSelectionMap] = useState<Record<string, boolean>>({});
  const [speechBubbleCollapsedMap, setSpeechBubbleCollapsedMap] = useState<Record<string, boolean>>({});
  const [sheetCollapsedMap, setSheetCollapsedMap] = useState<Record<string, boolean>>({});

  const currentActivity = activities[activeIndex] ?? activities[0];
  const allSolved = activities.length > 0 && activities.every((a) => solvedIds.includes(a.id));

  useEffect(() => {
    if (!initialSolvedIds?.length) return;
    setSolvedIds((prev) => {
      const merged = Array.from(new Set([...prev, ...initialSolvedIds]));
      return merged.length === prev.length ? prev : merged;
    });
  }, [initialSolvedIds]);

  useEffect(() => {
    if (currentActivity) {
      onActiveActivityChange?.(currentActivity);
    }
    if (isActive) {
      scrollToTop('auto');
    }
  }, [currentActivity, onActiveActivityChange, isActive, scrollToTop]);

  const markSolved = (id: string) => {
    const prev = solvedIdsRef.current;
    if (prev.includes(id)) return;
    const next = [...prev, id];
    solvedIdsRef.current = next;
    setSolvedIds(next);
    onSolvedIdsChange?.(next);
    setCheckedStateMap((m) => ({ ...m, [id]: 'correct' }));
    if (activities.length > 0 && activities.every((a) => next.includes(a.id))) {
      playLearningFeedback(
        'complete',
        `guided:${activities.map((activity) => activity.id).join(',')}:complete`,
      );
      onAllSolved?.();
    }
  };

  const unmarkSolved = (id: string) => {
    const prev = solvedIdsRef.current;
    const next = prev.filter((item) => item !== id);
    if (next.length !== prev.length) {
      solvedIdsRef.current = next;
      setSolvedIds(next);
      onSolvedIdsChange?.(next);
    }
    setCheckedStateMap((m) => ({ ...m, [id]: 'idle' }));
    setFeedbackMap((m) => {
      const copy = { ...m };
      delete copy[id];
      return copy;
    });
  };

  if (!currentActivity) return null;

  const currentId = currentActivity.id;
  const currentCheckedState = checkedStateMap[currentId] ?? 'idle';
  const currentFeedback = feedbackMap[currentId] ?? null;
  const currentHasSelection = hasSelectionMap[currentId] ?? false;
  const isBubbleCollapsed = Boolean(speechBubbleCollapsedMap[currentId]);
  const isSheetCollapsed = Boolean(sheetCollapsedMap[currentId]);

  const isSequentialMcqActive = isSentencePurposeSort(currentActivity);
  const isLegacySortActivity = currentActivity.kind === 'categorise' && !isSequentialMcqActive;
  const isCurrentSolved = solvedIds.includes(currentId);

  const handleResetCurrent = () => {
    setCategoriseResetNonce((n) => n + 1);
    setCategoriseHasProgress(false);
    unmarkSolved(currentId);
    setHasSelectionMap((m) => ({ ...m, [currentId]: false }));
    setSpeechBubbleCollapsedMap((m) => ({ ...m, [currentId]: false }));
  };

  const handlePrimaryAction = () => {
    if (currentCheckedState === 'incorrect') {
      // Try again: dismiss feedback sheet, allow retry
      setCheckedStateMap((m) => ({ ...m, [currentId]: 'idle' }));
      setFeedbackMap((m) => {
        const copy = { ...m };
        delete copy[currentId];
        return copy;
      });
      return;
    }

    if (currentCheckedState === 'correct') {
      // Next activity or finish
      if (activeIndex < activities.length - 1) {
        setActiveIndex((i) => i + 1);
      } else {
        onFinishMissionPractice(allSolved);
      }
      return;
    }

    // Check Answer action
    setSpeechBubbleCollapsedMap((m) => ({ ...m, [currentId]: true }));
    // Trigger activity check depending on kind
    if (currentActivity.kind === 'identify-group') {
      // Dispatched via activity component
    }
  };

  const { letter: currLetter, shortName: currShortName } = getActivityTabParts(currentActivity, activeIndex);

  return (
    <div className="relative min-h-[100dvh] pb-[190px] bg-[#FBF6EA]">
      {/* Top Layer 1: Compact Top Area (Header, Mode Tabs, Activity Stepper) */}
      <AppShellSubHeader isActive={isActive}>
        <div className="sticky top-0 z-30 bg-[#FBF6EA]/95 backdrop-blur-md border-b border-[#E6DFCF] px-3 sm:px-6 py-2.5 space-y-2">
          {/* Activity Stepper: A–F chips (40px tall, current chip wider with label, others compact) */}
          <div
            className="max-w-[920px] mx-auto flex items-center gap-1.5 w-full overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Guided practice activities"
          >
            {activities.map((act, idx) => {
              const isCurrent = idx === activeIndex;
              const isDone = solvedIds.includes(act.id);
              const { letter, shortName } = getActivityTabParts(act, idx);

              return (
                <button
                  key={act.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`${letter}. ${shortName}${isDone ? ' — completed' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                  className={[
                    'h-[40px] min-h-[40px] rounded-[14px] border flex items-center justify-center transition-all cursor-pointer touch-manipulation px-2.5',
                    isCurrent
                      ? 'flex-1 min-w-[120px] bg-[#1B2250] text-white border-[#1B2250] shadow-sm text-xs font-bold'
                      : isDone
                        ? 'w-10 sm:w-11 shrink-0 bg-[#E1F7EE] text-[#0F4A33] border-[#7CCBA6] hover:border-[#0F4A33]'
                        : 'w-10 sm:w-11 shrink-0 bg-[#FFFDF8] text-[#5B6178] border-[#E6DFCF] hover:border-[#1B2250]/40',
                  ].join(' ')}
                >
                  {isCurrent ? (
                    <span className="truncate whitespace-nowrap">
                      {letter} · {shortName}
                    </span>
                  ) : isDone ? (
                    <Check className="w-4 h-4 shrink-0 stroke-[3]" aria-hidden="true" />
                  ) : (
                    <span className="text-xs font-extrabold">{letter}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </AppShellSubHeader>

      {/* Bottom Layer: Scrollable Question Content */}
      <main className="max-w-[920px] mx-auto px-3 sm:px-6 pt-4 space-y-4">
        {/* Arjun / ShukaJi Speech Bubble */}
        <div className="rounded-[18px] bg-[#FFFDF8] border border-[#E6DFCF] p-3.5 shadow-xs flex items-center gap-3">
          <SpeakerPortrait
            characterId="shuka"
            expression={currentCheckedState === 'incorrect' ? 'encouraging' : currentCheckedState === 'correct' ? 'celebrating' : 'explaining'}
            sizePx={42}
            ringWidthPx={2.5}
            animatePop={false}
          />
          <div className="min-w-0 flex-1">
            <p className={[
              'text-xs sm:text-sm font-semibold text-[#1B2250] leading-snug',
              isBubbleCollapsed ? 'truncate' : '',
            ].join(' ')}>
              {isBubbleCollapsed
                ? `Task ${currLetter}: ${currentActivity.title}`
                : currentActivity.instruction}
            </p>
          </div>
        </div>

        {/* Active Activity View */}
        <div className="rounded-[18px] bg-[#FFFDF8] border border-[#E6DFCF] p-4 sm:p-5 shadow-xs">
          {currentActivity.kind === 'categorise' ? (
            isSentencePurposeCategories(currentActivity) ? (
              <SortSentencesMcqActivity
                activity={currentActivity}
                isActive={isActive}
                onSolved={(stars) => {
                  markSolved(currentId);
                  onRecordActivityStars?.(currentId, stars);
                }}
                onRetryReset={() => unmarkSolved(currentId)}
                onBackToLesson={onBackToLesson}
                onNextActivity={
                  activeIndex < activities.length - 1 ? () => setActiveIndex(activeIndex + 1) : undefined
                }
              />
            ) : (
              <CategorisationActivity
                activity={currentActivity}
                isActive={isActive}
                resetNonce={categoriseResetNonce}
                onProgressChange={setCategoriseHasProgress}
                onSolved={(stars) => {
                  markSolved(currentId);
                  onRecordActivityStars?.(currentId, stars);
                }}
              />
            )
          ) : (
            <div className="space-y-3">
              {currentActivity.kind === 'identify-group' ? (
                <IdentifyGroupActivity
                  activity={currentActivity}
                  isActive={isActive}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'identify-both' ? (
                <IdentifyBothActivity
                  activity={currentActivity}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'sentence-construction' ? (
                <SentenceBuilder
                  activity={currentActivity}
                  isActive={isActive}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'word-replacement' ? (
                <WordReplacementView
                  activity={currentActivity}
                  isActive={isActive}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'missing-words' ? (
                <MissingWordsView
                  activity={currentActivity}
                  isActive={isActive}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'error-identification' ? (
                <ErrorIdentificationView
                  activity={currentActivity}
                  isActive={isActive}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}
            </div>
          )}
        </div>
      </main>

      {/* Scroll indicator for overflow */}
      <div className="absolute bottom-[130px] right-4 z-40 pointer-events-auto">
        <ScrollMoreHint
          ariaLabel="Scroll down to see more activities"
          returnToTopAriaLabel="Scroll back to top"
          minOverflowPx={24}
        />
      </div>

      {/* Middle Layer: Feedback Sheet (absolutely positioned above action bar, max 60% height with internal scroll) */}
      {currentFeedback ? (
        <aside
          role="status"
          aria-live="polite"
          aria-label="Activity feedback"
          className={[
            'fixed left-0 right-0 z-50 transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]',
            currentCheckedState === 'correct'
              ? 'bg-[#E1F7EE] border-t-2 border-[#7CCBA6] text-[#173A2D]'
              : 'bg-[#FDECEC] border-t-2 border-[#E9A3A3] text-[#5E1A1A]',
            'rounded-t-[24px] shadow-[0_-8px_24px_rgba(27,34,80,0.14)]',
            isSheetCollapsed ? 'bottom-[118px] max-h-[54px] overflow-hidden' : 'bottom-[118px] max-h-[60dvh]',
          ].join(' ')}
          style={{ visibility: currentFeedback ? 'visible' : 'hidden' }}
        >
          {/* Grab Handle */}
          <div className="flex items-center justify-center pt-2 pb-1 cursor-pointer" onClick={() => setSheetCollapsedMap((m) => ({ ...m, [currentId]: !isSheetCollapsed }))}>
            <div className="w-10 h-1 rounded-full bg-black/20" />
          </div>

          <div className="px-5 pb-5 pt-1 space-y-2 overflow-y-auto max-h-[calc(60dvh-32px)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentCheckedState === 'correct' ? (
                  <div className="w-7 h-7 rounded-full bg-[#7CCBA6] text-white flex items-center justify-center shrink-0 font-bold">✓</div>
                ) : (
                  <AlertCircle className="w-6 h-6 text-[#8F1D1D] shrink-0" aria-hidden="true" />
                )}
                <h4 className="font-heading text-base font-extrabold">
                  {currentFeedback.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setSheetCollapsedMap((m) => ({ ...m, [currentId]: !isSheetCollapsed }))}
                aria-label={isSheetCollapsed ? 'Expand feedback' : 'Collapse feedback'}
                className="p-1.5 rounded-full hover:bg-black/5"
              >
                {isSheetCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            {!isSheetCollapsed ? (
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                {currentFeedback.message}
              </p>
            ) : null}
          </div>
        </aside>
      ) : null}

      {/* Top Layer 3: Action Bar (fixed to bottom of screen, constant height) */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E6DFCF] px-4 py-3 shadow-[0_-4px_16px_rgba(27,34,80,0.08)]">
        <div className="max-w-[920px] mx-auto space-y-2.5">
          <div className="flex items-center gap-3">
            {/* Left: 56x56 icon button (reset/clear) */}
            <button
              type="button"
              onClick={handleResetCurrent}
              aria-label="Reset activity"
              className="w-[56px] h-[56px] min-w-[56px] min-h-[56px] rounded-[16px] bg-[#FDFCF9] border border-[#E6DFCF] text-[#1B2250] flex items-center justify-center hover:bg-[#F5EFE0] cursor-pointer transition-colors touch-manipulation shadow-xs shrink-0"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Right: one full-width 56px primary button */}
            <button
              type="button"
              onClick={handlePrimaryAction}
              disabled={currentCheckedState === 'idle' && !currentHasSelection}
              className={[
                'flex-1 h-[56px] min-h-[56px] rounded-[16px] text-base font-extrabold transition-all shadow-sm flex items-center justify-center gap-2 touch-manipulation cursor-pointer',
                currentCheckedState === 'incorrect'
                  ? 'bg-[#F6B73C] text-[#1B2250] shadow-[0_4px_0_#C98D14] hover:brightness-105 active:translate-y-0.5'
                  : currentCheckedState === 'correct'
                    ? 'bg-[#1B2250] text-white shadow-[0_4px_0_#111738] hover:bg-[#262F66] active:translate-y-0.5'
                    : currentHasSelection
                      ? 'bg-[#F6B73C] text-[#1B2250] shadow-[0_4px_0_#C98D14] hover:brightness-105 active:translate-y-0.5'
                      : 'bg-[#C9CDDC] text-[#5B6178] cursor-not-allowed shadow-none',
              ].join(' ')}
            >
              {currentCheckedState === 'incorrect'
                ? 'Try again'
                : currentCheckedState === 'correct'
                  ? (activeIndex < activities.length - 1 ? 'Next activity →' : 'Finish')
                  : 'Check Answer'}
            </button>
          </div>

          {/* Slim row: Previous | progress dots + count | Next */}
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B6178]">
            <button
              type="button"
              onClick={() => {
                if (activeIndex > 0) setActiveIndex((i) => i - 1);
                else onBackToLesson();
              }}
              className="min-h-[44px] px-2 flex items-center gap-1 hover:text-[#1B2250] cursor-pointer touch-manipulation"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{activeIndex === 0 ? 'Back to Lesson' : 'Previous'}</span>
            </button>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1" aria-hidden="true">
                {activities.map((a, i) => (
                  <span
                    key={a.id}
                    className={[
                      'w-1.5 h-1.5 rounded-full transition-colors',
                      i === activeIndex
                        ? 'bg-[#1B2250] w-3'
                        : solvedIds.includes(a.id)
                          ? 'bg-[#7CCBA6]'
                          : 'bg-[#C9CDDC]',
                    ].join(' ')}
                  />
                ))}
              </div>
              <span className="tabular-nums font-bold text-[#1B2250]">
                {solvedIds.length}/{activities.length}
              </span>
            </div>

            <button
              type="button"
              disabled={!isCurrentSolved && activeIndex < activities.length - 1}
              onClick={() => {
                if (activeIndex < activities.length - 1) setActiveIndex((i) => i + 1);
                else onFinishMissionPractice(allSolved);
              }}
              className={[
                'min-h-[44px] px-2 flex items-center gap-1 touch-manipulation',
                !isCurrentSolved && activeIndex < activities.length - 1
                  ? 'text-[#C9CDDC] cursor-not-allowed'
                  : 'text-[#1B2250] hover:underline cursor-pointer',
              ].join(' ')}
            >
              <span>{activeIndex === activities.length - 1 ? 'Finish' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
