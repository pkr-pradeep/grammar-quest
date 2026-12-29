/**
 * ============================================================================
 * GRAMMAR QUEST — INTERACTIVE WORD LABORATORY (THREE-LAYER GUIDED SHELL)
 * ============================================================================
 * Implements the 3-layer architecture for all Guided activities (A–F):
 * 1. Bottom layer, question content: header, mode tabs, activity stepper,
 *    instruction card, collapsible speech bubble, word chips/options card.
 * 2. Middle layer, feedback sheet: absolutely positioned above question content
 *    and behind action bar, sliding 300ms ease-out, grab handle peek, 60% max-h.
 * 3. Top layer, action bar: fixed to the bottom of the screen, constant height,
 *    56x56 reset button, 56px primary button with dynamic state, slim nav row.
 * ============================================================================
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import type {
  CategoriseActivity,
  WordLabActivity,
} from '../../../schemas/grammarEngine.schema';
import {
  AppShellFooter,
  AppShellSubHeader,
  useAppScroll,
} from '../../../components';
import { SpeakerPortrait } from '../speakerTheme';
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
import type { GuidedActivityDelegate, GuidedFeedbackData } from './guidedTypes';

export interface WordLaboratoryProps {
  isActive?: boolean;
  activities: WordLabActivity[];
  initialSolvedIds?: string[];
  hasIndependentPractice?: boolean;
  onActiveActivityChange?: (activity: WordLabActivity) => void;
  onFeedbackVisibilityChange?: (isVisible: boolean) => void;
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
  onFeedbackVisibilityChange,
  onSolvedIdsChange,
  onAllSolved,
  onRecordActivityStars,
  onBackToLesson,
  onFinishMissionPractice,
}) => {
  const { scrollContainerRef, scrollToTop } = useAppScroll();
  const primaryButtonRef = useRef<HTMLButtonElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>(() => initialSolvedIds ?? []);
  const solvedIdsRef = useRef<string[]>(solvedIds);
  solvedIdsRef.current = solvedIds;

  // Active delegate state per activity
  const [activityDelegates, setActivityDelegates] = useState<
    Record<string, GuidedActivityDelegate>
  >({});
  const [speechBubbleCollapsedMap, setSpeechBubbleCollapsedMap] = useState<
    Record<string, boolean>
  >({});
  const [sheetCollapsedMap, setSheetCollapsedMap] = useState<Record<string, boolean>>({});
  const [isFeedbackExiting, setIsFeedbackExiting] = useState(false);
  const [exitingFeedback, setExitingFeedback] = useState<GuidedFeedbackData | null>(null);

  // Categorisation activity specific reset/progress
  const [categoriseResetNonce, setCategoriseResetNonce] = useState(0);
  const [categoriseHasProgress, setCategoriseHasProgress] = useState(false);

  const currentActivity = activities[activeIndex] ?? activities[0];
  const currentActivityId = currentActivity?.id;
  const previousActivityIdRef = useRef(currentActivityId);
  const prevScrollActivityIdRef = useRef(currentActivityId);
  const prevIsActiveRef = useRef(isActive);
  const onActiveActivityChangeRef = useRef(onActiveActivityChange);
  onActiveActivityChangeRef.current = onActiveActivityChange;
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
      onActiveActivityChangeRef.current?.(currentActivity);
    }
  }, [currentActivity]);

  useEffect(() => {
    const becameActive = isActive && !prevIsActiveRef.current;
    const activityChanged = currentActivityId !== prevScrollActivityIdRef.current;
    prevIsActiveRef.current = isActive;
    if (isActive && (becameActive || activityChanged)) {
      prevScrollActivityIdRef.current = currentActivityId;
      scrollToTop('auto');
    }
  }, [isActive, currentActivityId, scrollToTop]);

  const markSolved = useCallback(
    (id: string) => {
      const prev = solvedIdsRef.current;
      if (prev.includes(id)) return;
      const next = [...prev, id];
      solvedIdsRef.current = next;
      setSolvedIds(next);
      onSolvedIdsChange?.(next);

      if (activities.length > 0 && activities.every((a) => next.includes(a.id))) {
        playLearningFeedback(
          'complete',
          `guided:${activities.map((activity) => activity.id).join(',')}:complete`,
        );
        onAllSolved?.();
      }
    },
    [activities, onAllSolved, onSolvedIdsChange],
  );

  const unmarkSolved = useCallback(
    (id: string) => {
      const prev = solvedIdsRef.current;
      const next = prev.filter((item) => item !== id);
      if (next.length !== prev.length) {
        solvedIdsRef.current = next;
        setSolvedIds(next);
        onSolvedIdsChange?.(next);
      }
    },
    [onSolvedIdsChange],
  );

  const delegateRefMap = useRef<Record<string, GuidedActivityDelegate>>({});

  const handleRegisterDelegate = useCallback(
    (id: string, delegate: GuidedActivityDelegate) => {
      // Always keep the freshest closures (onCheck, onReset, onTryAgain) so multi-select
      // or changed selections never validate against a stale closure.
      delegateRefMap.current[id] = delegate;

      setActivityDelegates((prev) => {
        const current = prev[id];
        if (
          current &&
          current.hasSelection === delegate.hasSelection &&
          current.canReset === delegate.canReset &&
          current.checkedState === delegate.checkedState &&
          current.primaryLabel === delegate.primaryLabel &&
          current.feedback === delegate.feedback
        ) {
          return prev;
        }
        return { ...prev, [id]: delegate };
      });
    },
    [],
  );

  if (!currentActivity) return null;

  const currentId = currentActivity.id;
  const isCurrentSolved = solvedIds.includes(currentId);
  const activeDelegate = activityDelegates[currentId];

  // Derive checked state & feedback
  const checkedState =
    activeDelegate?.checkedState ?? (isCurrentSolved ? 'correct' : 'idle');
  const currentFeedback = activeDelegate?.feedback ?? null;
  const hasSelection =
    activeDelegate?.hasSelection ??
    (currentActivity.kind === 'categorise' ? categoriseHasProgress : false);
  const canReset = activeDelegate?.canReset ?? hasSelection;

  const isBubbleCollapsed = Boolean(speechBubbleCollapsedMap[currentId]);
  const isSheetCollapsed = Boolean(sheetCollapsedMap[currentId]);
  const isFeedbackOverlayVisible = Boolean(currentFeedback || isFeedbackExiting);

  useEffect(() => {
    onFeedbackVisibilityChange?.(isActive && isFeedbackOverlayVisible);
  }, [isActive, isFeedbackOverlayVisible, onFeedbackVisibilityChange]);

  useEffect(() => {
    return () => {
      onFeedbackVisibilityChange?.(false);
    };
  }, [onFeedbackVisibilityChange]);

  // Keep the feedback layer mounted while it slides away. The scroll control
  // returns only after that transition has completed.
  useEffect(() => {
    if (currentFeedback) {
      setExitingFeedback(currentFeedback);
      setIsFeedbackExiting(false);
      return;
    }
    if (!exitingFeedback) {
      setIsFeedbackExiting(false);
      return;
    }
    setIsFeedbackExiting(true);
    const timer = window.setTimeout(() => {
      setIsFeedbackExiting(false);
      setExitingFeedback(null);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [currentFeedback, exitingFeedback]);

  useEffect(() => {
    if (previousActivityIdRef.current === currentActivityId) return;
    previousActivityIdRef.current = currentActivityId;
    setIsFeedbackExiting(false);
    setExitingFeedback(null);
  }, [currentActivityId]);

  // Focus primary button when feedback opens for accessibility
  useEffect(() => {
    if (currentFeedback && primaryButtonRef.current) {
      primaryButtonRef.current.focus();
    }
  }, [currentFeedback]);

  const handleResetCurrent = () => {
    const latestDelegate = delegateRefMap.current[currentId] ?? activeDelegate;
    if (latestDelegate?.onReset) {
      latestDelegate.onReset();
    }
    setCategoriseResetNonce((n) => n + 1);
    setCategoriseHasProgress(false);
    unmarkSolved(currentId);
    setSpeechBubbleCollapsedMap((m) => ({ ...m, [currentId]: false }));
    setSheetCollapsedMap((m) => ({ ...m, [currentId]: false }));
  };

  const handlePrimaryAction = () => {
    const latestDelegate = delegateRefMap.current[currentId] ?? activeDelegate;

    if (checkedState === 'incorrect') {
      // "Try again": dismiss feedback sheet, resume editing
      if (latestDelegate?.onTryAgain) {
        latestDelegate.onTryAgain();
      }
      return;
    }

    if (checkedState === 'correct') {
      // Advance to next activity or finish
      if (activeIndex < activities.length - 1) {
        setActiveIndex((i) => i + 1);
        scrollToTop('auto');
      } else {
        onFinishMissionPractice(allSolved);
      }
      return;
    }

    // "Check Answer" / "Confirm": collapse speech bubble & execute activity verification
    setSpeechBubbleCollapsedMap((m) => ({ ...m, [currentId]: true }));
    if (latestDelegate?.onCheck) {
      latestDelegate.onCheck();
    }
  };

  const { letter: currLetter, shortName: currShortName } = getActivityTabParts(
    currentActivity,
    activeIndex,
  );

  // Dynamic primary button label and style
  let primaryLabel = activeDelegate?.primaryLabel || 'Check Answer';
  let primaryBtnStyle =
    'bg-[#C9CDDC] text-[#5B6178] dark:bg-[#2A3350] dark:text-[#8E96B0] cursor-not-allowed shadow-none';
  let isPrimaryDisabled = true;

  if (checkedState === 'incorrect') {
    primaryLabel = 'Try again';
    primaryBtnStyle =
      'bg-[#F6B73C] text-[#1B2250] shadow-[0_4px_0_#C98D14] hover:brightness-105 active:translate-y-0.5 cursor-pointer';
    isPrimaryDisabled = false;
  } else if (checkedState === 'correct') {
    primaryLabel =
      activeIndex < activities.length - 1 ? 'Next activity →' : 'Finish';
    primaryBtnStyle =
      'bg-[#1B2250] text-white shadow-[0_4px_0_#111738] hover:bg-[#262F66] dark:bg-[#F6B93B] dark:text-[#141A2B] dark:shadow-[0_4px_0_#C98D14] dark:hover:brightness-105 active:translate-y-0.5 cursor-pointer';
    isPrimaryDisabled = false;
  } else if (hasSelection) {
    primaryBtnStyle =
      'bg-[#F6B73C] text-[#1B2250] shadow-[0_4px_0_#C98D14] hover:brightness-105 active:translate-y-0.5 cursor-pointer';
    isPrimaryDisabled = false;
  }

  return (
    <div className="relative bg-[#FBF6EA] dark:bg-[#111626]">
      {/* ----------------------------------------------------------------------
          TOP LAYER 1: STAGE SUB-HEADER (Compact Stepper Chips A–F)
          ---------------------------------------------------------------------- */}
      <AppShellSubHeader isActive={isActive}>
        <div className="sticky top-0 z-30 bg-[#FBF6EA]/95 dark:bg-[#111626]/95 backdrop-blur-md border-b border-[#E6DFCF] dark:border-[#2E3859] px-3 sm:px-6 py-2.5">
          <div
            data-tour="guided-stepper"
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
                  onClick={() => {
                    setActiveIndex(idx);
                    scrollToTop('auto');
                  }}
                  className={[
                    'h-[40px] min-h-[40px] rounded-[14px] border flex items-center justify-center transition-all cursor-pointer touch-manipulation px-2.5',
                    isCurrent
                      ? 'flex-1 min-w-[120px] bg-[#1B2250] text-white border-[#1B2250] dark:bg-[#F6B93B] dark:text-[#141A2B] dark:border-[#F6B93B] shadow-sm text-xs font-bold'
                      : isDone
                        ? 'w-10 sm:w-11 shrink-0 bg-[#E1F7EE] text-[#0F4A33] border-[#7CCBA6] hover:border-[#0F4A33] dark:bg-[#132C2B] dark:text-[#62D6C8] dark:border-[#227C74] dark:hover:border-[#62D6C8]'
                        : 'w-10 sm:w-11 shrink-0 bg-[#FFFDF8] text-[#5B6178] border-[#E6DFCF] hover:border-[#1B2250]/40 dark:bg-[#1B2238] dark:text-[#B4B9CE] dark:border-[#2E3859] dark:hover:border-[#6A7CB5]',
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

      {/* ----------------------------------------------------------------------
          BOTTOM LAYER: SCROLLABLE QUESTION CONTENT
          ---------------------------------------------------------------------- */}
      <main className="max-w-[920px] mx-auto px-3 sm:px-6 pt-4 pb-3 space-y-4">
        {/* Arjun / ShukaJi Collapsible Speech Bubble */}
        <div className="rounded-[18px] bg-[#FFFDF8] dark:bg-[#1B2238] border border-[#E6DFCF] dark:border-[#2E3859] p-3.5 shadow-xs flex items-center gap-3">
          <SpeakerPortrait
            characterId="shuka"
            expression={
              checkedState === 'incorrect'
                ? 'encouraging'
                : checkedState === 'correct'
                  ? 'celebrating'
                  : 'explaining'
            }
            sizePx={42}
            ringWidthPx={2.5}
            animatePop={false}
          />
          <div className="min-w-0 flex-1">
            <p
              className={[
                'text-xs sm:text-sm font-semibold text-[#1B2250] dark:text-[#F3EFE4] leading-snug',
                isBubbleCollapsed ? 'truncate' : '',
              ].join(' ')}
            >
              {isBubbleCollapsed
                ? `Task ${currLetter}: ${currentActivity.title}`
                : currentActivity.instruction}
            </p>
          </div>
        </div>

        {/* Active Activity View */}
        <div className="rounded-[18px] bg-[#FFFDF8] dark:bg-[#1B2238] border border-[#E6DFCF] dark:border-[#2E3859] p-4 sm:p-5 shadow-xs">
          {currentActivity.kind === 'categorise' ? (
            isSentencePurposeCategories(currentActivity) ? (
              <SortSentencesMcqActivity
                activity={currentActivity}
                isActive={isActive}
                isEmbedded={true}
                onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                onSolved={(stars) => {
                  markSolved(currentId);
                  onRecordActivityStars?.(currentId, stars);
                }}
                onRetryReset={() => unmarkSolved(currentId)}
                onBackToLesson={onBackToLesson}
                onNextActivity={
                  activeIndex < activities.length - 1
                    ? () => setActiveIndex(activeIndex + 1)
                    : undefined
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
                  key={currentActivity.id}
                  activity={currentActivity}
                  isActive={isActive}
                  isEmbedded={true}
                  onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'identify-both' ? (
                <IdentifyBothActivity
                  key={currentActivity.id}
                  activity={currentActivity}
                  isEmbedded={true}
                  onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'sentence-construction' ? (
                <SentenceBuilder
                  key={currentActivity.id}
                  activity={currentActivity}
                  isActive={isActive}
                  isEmbedded={true}
                  onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'word-replacement' ? (
                <WordReplacementView
                  key={currentActivity.id}
                  activity={currentActivity}
                  isActive={isActive}
                  isEmbedded={true}
                  onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'missing-words' ? (
                <MissingWordsView
                  key={currentActivity.id}
                  activity={currentActivity}
                  isActive={isActive}
                  isEmbedded={true}
                  onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}

              {currentActivity.kind === 'error-identification' ? (
                <ErrorIdentificationView
                  key={currentActivity.id}
                  activity={currentActivity}
                  isActive={isActive}
                  isEmbedded={true}
                  onDelegateChange={(del) => handleRegisterDelegate(currentId, del)}
                  onSolved={() => markSolved(currentId)}
                />
              ) : null}
            </div>
          )}
        </div>
      </main>

      {/* Optional Light Scrim when feedback sheet is expanded */}
      {currentFeedback && !isSheetCollapsed ? (
        <div
          className="fixed inset-0 z-30 bg-[#1B2250]/8 dark:bg-black/40 transition-opacity pointer-events-none"
          aria-hidden="true"
        />
      ) : null}

      {/* ----------------------------------------------------------------------
          MIDDLE LAYER: FEEDBACK SHEET (Slides up from behind action bar, 60% max-h)
          ---------------------------------------------------------------------- */}
      {currentFeedback || exitingFeedback ? (
        <aside
          role="status"
          aria-live="polite"
          aria-label="Activity feedback"
          className={[
            'fixed left-0 right-0 z-35 transition-all duration-300 ease-[cubic-bezier(.2,.8,.2,1)]',
            (currentFeedback ?? exitingFeedback)!.status === 'correct'
              ? 'bg-[#E1F7EE] border-t-2 border-[#7CCBA6] text-[#173A2D] dark:bg-[#132C2B] dark:border-[#227C74] dark:text-[#E5E2D9]'
              : 'bg-[#FDECEC] border-t-2 border-[#E9A3A3] text-[#5E1A1A] dark:bg-[#311A1D] dark:border-[#A8484D] dark:text-[#F3EFE4]',
            'rounded-t-[24px] shadow-[0_-8px_24px_rgba(27,34,80,0.14)] dark:shadow-[0_-8px_24px_rgba(0,0,0,0.45)]',
            !currentFeedback || isSheetCollapsed
              ? 'bottom-[126px] max-h-[56px] overflow-hidden'
              : 'bottom-[126px] max-h-[60dvh]',
            isFeedbackExiting ? 'translate-y-full opacity-0 pointer-events-none' : 'translate-y-0 opacity-100',
          ].join(' ')}
          style={{ visibility: currentFeedback || exitingFeedback ? 'visible' : 'hidden' }}
        >
          {/* Grab Handle (tap/swipe to collapse or expand) */}
          <div
            className="flex items-center justify-center pt-2 pb-1 cursor-pointer touch-manipulation"
            onClick={() =>
              setSheetCollapsedMap((m) => ({ ...m, [currentId]: !isSheetCollapsed }))
            }
            aria-label={isSheetCollapsed ? 'Expand feedback sheet' : 'Collapse feedback sheet'}
          >
            <div className="w-10 h-1 rounded-full bg-black/20 dark:bg-white/25" />
          </div>

          <div className="px-5 pb-5 pt-1 space-y-2 overflow-y-auto max-h-[calc(60dvh-36px)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {(currentFeedback ?? exitingFeedback)!.status === 'correct' ? (
                  <div className="w-7 h-7 rounded-full bg-[#7CCBA6] dark:bg-[#197268] text-white flex items-center justify-center shrink-0 font-bold text-sm">
                    ✓
                  </div>
                ) : (
                  <AlertCircle className="w-6 h-6 text-[#8F1D1D] dark:text-[#F5897E] shrink-0" aria-hidden="true" />
                )}
                <h4
                  className={[
                    'font-heading text-base sm:text-lg font-extrabold',
                    (currentFeedback ?? exitingFeedback)!.status === 'correct'
                      ? 'text-[#0F4A33] dark:text-[#62D6C8]'
                      : 'text-[#8F1D1D] dark:text-[#F5897E]',
                  ].join(' ')}
                >
                  {(currentFeedback ?? exitingFeedback)!.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSheetCollapsedMap((m) => ({ ...m, [currentId]: !isSheetCollapsed }))
                }
                aria-label={isSheetCollapsed ? 'Expand feedback' : 'Collapse feedback'}
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer touch-manipulation"
              >
                {isSheetCollapsed ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {!isSheetCollapsed ? (
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                {(currentFeedback ?? exitingFeedback)!.message}
              </p>
            ) : null}
          </div>
        </aside>
      ) : null}

      {/* ----------------------------------------------------------------------
          TOP LAYER: FIXED ACTION BAR (Reserved at the bottom, constant height)
          ---------------------------------------------------------------------- */}
      <AppShellFooter isActive={isActive}>
      <footer
        data-tour="guided-action-bar"
        className="relative z-40 w-full bg-white dark:bg-[#1B2238] border-t border-[#E6DFCF] dark:border-[#2E3859] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom,0px))] shadow-[0_-4px_16px_rgba(27,34,80,0.08)] dark:shadow-[0_-4px_16px_rgba(0,0,0,0.35)]"
      >
        <div className="max-w-[920px] mx-auto space-y-2.5">
          <div className="flex items-center gap-3">
            {/* Left: 56x56 icon button (reset/clear) */}
            <button
              type="button"
              onClick={handleResetCurrent}
              aria-label="Reset activity"
              disabled={!canReset && checkedState === 'idle'}
              className={[
                'w-[56px] h-[56px] min-w-[56px] min-h-[56px] rounded-[16px] border flex items-center justify-center transition-colors touch-manipulation shadow-xs shrink-0',
                canReset || checkedState !== 'idle'
                  ? 'bg-[#FDFCF9] border-[#E6DFCF] text-[#1B2250] hover:bg-[#F5EFE0] dark:bg-[#141A2B] dark:border-[#3A466D] dark:text-[#F3EFE4] dark:hover:bg-[#232D4B] cursor-pointer'
                  : 'bg-[#F5F4EE] border-[#E6DFCF] text-[#9A9EA7] dark:bg-[#141A2B] dark:border-[#2E3859] dark:text-[#5F6782] cursor-not-allowed',
              ].join(' ')}
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Right: one full-width 56px primary button */}
            <button
              ref={primaryButtonRef}
              type="button"
              onClick={handlePrimaryAction}
              disabled={isPrimaryDisabled}
              className={[
                'flex-1 h-[56px] min-h-[56px] rounded-[16px] text-base font-extrabold transition-all shadow-sm flex items-center justify-center gap-2 touch-manipulation',
                primaryBtnStyle,
              ].join(' ')}
            >
              <span>{primaryLabel}</span>
            </button>
          </div>

          {/* Slim row: Previous | progress dots + count | Next */}
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B6178] dark:text-[#B4B9CE]">
            <button
              type="button"
              onClick={() => {
                if (activeIndex > 0) {
                  setActiveIndex((i) => i - 1);
                  scrollToTop('auto');
                } else {
                  onBackToLesson();
                }
              }}
              className="min-h-[44px] px-2 flex items-center gap-1 hover:text-[#1B2250] dark:hover:text-[#F3EFE4] cursor-pointer touch-manipulation"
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
                      'h-1.5 rounded-full transition-all',
                      i === activeIndex
                        ? 'bg-[#1B2250] dark:bg-[#F6B93B] w-3.5'
                        : solvedIds.includes(a.id)
                          ? 'bg-[#7CCBA6] dark:bg-[#62D6C8] w-1.5'
                          : 'bg-[#C9CDDC] dark:bg-[#3A466D] w-1.5',
                    ].join(' ')}
                  />
                ))}
              </div>
              <span className="tabular-nums font-bold text-[#1B2250] dark:text-[#F3EFE4]">
                {solvedIds.length}/{activities.length}
              </span>
            </div>

            <button
              type="button"
              disabled={!isCurrentSolved && activeIndex < activities.length - 1}
              onClick={() => {
                if (activeIndex < activities.length - 1) {
                  setActiveIndex((i) => i + 1);
                  scrollToTop('auto');
                } else {
                  onFinishMissionPractice(allSolved);
                }
              }}
              className={[
                'min-h-[44px] px-2 flex items-center gap-1 touch-manipulation',
                !isCurrentSolved && activeIndex < activities.length - 1
                  ? 'text-[#C9CDDC] dark:text-[#5F6782] cursor-not-allowed'
                  : 'text-[#1B2250] dark:text-[#F3EFE4] hover:underline cursor-pointer',
              ].join(' ')}
            >
              <span>{activeIndex === activities.length - 1 ? 'Finish' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
      </AppShellFooter>
    </div>
  );
};
