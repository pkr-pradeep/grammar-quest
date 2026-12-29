/**
 * ============================================================================
 * GRAMMAR QUEST — TEACHING SEQUENCE ORCHESTRATOR
 * ============================================================================
 * Drives the reusable 10-step visual lesson flow inside the focused mobile
 * workspace:
 *  - Compact Step X of 10 progress bar + expandable All-Steps popover
 *  - Zone B: Compact ExplanationPanel
 *  - Zone C & D: Interactive SentenceVisualizer + WordInspectorPopup
 *  - Zone E: Persistent bottom LessonNavigation
 * ============================================================================
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronUp, ListOrdered } from 'lucide-react';
import type {
  GrammarLessonDefinition,
  SentenceToken,
  WordGroupRole,
  WordRelationship,
} from '../../../schemas/grammarEngine.schema';
import {
  AppShellFooter,
  AppShellSubHeader,
  AppShellUtilityBar,
  useAppScroll,
} from '../../../components';
import { GuideNotePopup } from './GuideNotePopup';
import { FloatingGuideButton } from './FloatingGuideButton';
import { SentenceVisualizer, type SelectedTokenState } from './SentenceVisualizer';
import { SentenceTypesStepView } from './SentenceTypesStepView';
import { LessonNavigation } from './LessonNavigation';
import { PaginatedContent } from '../pagination/PaginatedContent';
import {
  getNextPageTarget,
  getPreviousPageTarget,
  type PaginationPage,
} from '../pagination/pagination';

export interface TeachingSequenceProps {
  lesson: GrammarLessonDefinition;
  initialStepNumber?: number;
  stepJumpNonce?: number;
  finalNextLabel?: string;
  onCompleteSequence: () => void;
  onGuideModalOpenChange?: (isOpen: boolean) => void;
  onStepChange?: (stepNumber: number) => void;
  onUserEngage?: () => void;
  suppressAutoPopup?: boolean;
}

const seenLearnStepKeys = new Set<string>();

function hasSeenStepPopup(lessonId: string, stepId: string): boolean {
  const key = `${lessonId}:${stepId}`;
  if (seenLearnStepKeys.has(key)) return true;
  try {
    return (
      typeof window !== 'undefined' &&
      window.sessionStorage.getItem(`gq-learn-seen:${key}`) === '1'
    );
  } catch {
    return false;
  }
}

function markStepPopupSeen(lessonId: string, stepId: string): void {
  const key = `${lessonId}:${stepId}`;
  seenLearnStepKeys.add(key);
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(`gq-learn-seen:${key}`, '1');
    }
  } catch {
    // Ignore storage unavailability
  }
}

export const TeachingSequence: React.FC<TeachingSequenceProps> = ({
  lesson,
  initialStepNumber,
  stepJumpNonce = 0,
  finalNextLabel = 'Guided Practice',
  onCompleteSequence,
  onGuideModalOpenChange,
  onStepChange,
  onUserEngage,
  suppressAutoPopup = false,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { scrollToTop } = useAppScroll();
  const steps = lesson.teachingSequence;
  const resolveStepIndex = (stepNum?: number) => {
    if (!stepNum || steps.length === 0) return 0;
    const found = steps.findIndex((s) => s.stepNumber === stepNum);
    if (found >= 0) return found;
    return Math.max(0, Math.min(stepNum - 1, steps.length - 1));
  };

  const [stepIndex, setStepIndex] = useState(() => resolveStepIndex(initialStepNumber));
  const [pageIndex, setPageIndex] = useState(0);
  const [paginationByStep, setPaginationByStep] = useState<
    Record<string, PaginationPage[]>
  >({});
  const [visitedPagesByStep, setVisitedPagesByStep] = useState<
    Record<string, number[]>
  >({});
  const previousStepJumpNonceRef = useRef(stepJumpNonce);
  const pendingLastPageStepRef = useRef<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [animationSeed, setAnimationSeed] = useState(0);
  const [stepsDrawerOpen, setStepsDrawerOpen] = useState(false);

  // Guide note popup & bottom-right button state: auto-open immediately if unseen (unless suppressed)
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(() => {
    if (suppressAutoPopup) return false;
    const initialStep = steps[resolveStepIndex(initialStepNumber)] ?? steps[0];
    if (!initialStep) return false;
    return !hasSeenStepPopup(lesson.lessonId, initialStep.id);
  });
  const [isPopupMounted, setIsPopupMounted] = useState<boolean>(() => {
    if (suppressAutoPopup) return false;
    const initialStep = steps[resolveStepIndex(initialStepNumber)] ?? steps[0];
    if (!initialStep) return false;
    return !hasSeenStepPopup(lesson.lessonId, initialStep.id);
  });
  const [isAutoOpened, setIsAutoOpened] = useState<boolean>(() => {
    if (suppressAutoPopup) return false;
    const initialStep = steps[resolveStepIndex(initialStepNumber)] ?? steps[0];
    if (!initialStep) return false;
    return !hasSeenStepPopup(lesson.lessonId, initialStep.id);
  });
  const [isInitialAutoOpen, setIsInitialAutoOpen] = useState<boolean>(() => {
    if (suppressAutoPopup) return false;
    const initialStep = steps[resolveStepIndex(initialStepNumber)] ?? steps[0];
    if (!initialStep) return false;
    return !hasSeenStepPopup(lesson.lessonId, initialStep.id);
  });
  const [isButtonPopping, setIsButtonPopping] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintFadingOut, setHintFadingOut] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const guideButtonRef = useRef<HTMLButtonElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const activeStepPopupRef = useRef<string | null>(null);

  const clearAllGuideTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllGuideTimers();
  }, [clearAllGuideTimers]);

  // Sync external initialStepNumber / stepJumpNonce changes immediately
  useEffect(() => {
    if (initialStepNumber) {
      const nextIdx = resolveStepIndex(initialStepNumber);
      setStepIndex(nextIdx);
      if (previousStepJumpNonceRef.current !== stepJumpNonce) {
        previousStepJumpNonceRef.current = stepJumpNonce;
        setPageIndex(0);
      }
      const targetStep = steps[nextIdx];
      if (targetStep && !hasSeenStepPopup(lesson.lessonId, targetStep.id)) {
        markStepPopupSeen(lesson.lessonId, targetStep.id);
        activeStepPopupRef.current = `${lesson.lessonId}:${targetStep.id}`;
        setIsAutoOpened(true);
        setIsInitialAutoOpen(true);
        setIsPopupMounted(true);
        setIsPopupOpen(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStepNumber, stepJumpNonce]);

  const currentStep = steps[stepIndex] ?? steps[0];
  const currentPages = paginationByStep[currentStep.id] ?? [];
  const currentPageCount = currentPages.length || 1;
  const currentPageIndex = Math.max(0, Math.min(pageIndex, currentPageCount - 1));
  const currentPage = currentPages[currentPageIndex];

  const handlePagesChange = useCallback(
    (contentKey: string, pages: PaginationPage[]) => {
      setPaginationByStep((previous) => {
        const existing = previous[contentKey];
        const isUnchanged =
          existing?.length === pages.length &&
          existing.every(
            (page, index) =>
              page.name === pages[index].name &&
              Math.abs(page.height - pages[index].height) < 1 &&
              page.blockIndexes.length === pages[index].blockIndexes.length &&
              page.blockIndexes.every(
                (blockIndex, blockPosition) =>
                  blockIndex === pages[index].blockIndexes[blockPosition],
              ),
          );
        return isUnchanged ? previous : { ...previous, [contentKey]: pages };
      });
      if (pendingLastPageStepRef.current === contentKey) {
        pendingLastPageStepRef.current = null;
        const lastPageIndex = Math.max(0, pages.length - 1);
        setPageIndex(lastPageIndex);
        setVisitedPagesByStep((previous) => {
          const visited = previous[contentKey] ?? [];
          return visited.includes(lastPageIndex)
            ? previous
            : { ...previous, [contentKey]: [...visited, lastPageIndex] };
        });
      }
    },
    [],
  );

  useEffect(() => {
    if (pageIndex >= currentPageCount) {
      setPageIndex(currentPageCount - 1);
    }
  }, [currentPageCount, pageIndex]);

  useEffect(() => {
    setVisitedPagesByStep((previous) => {
      const visited = previous[currentStep.id] ?? [];
      if (visited.includes(currentPageIndex)) return previous;
      return {
        ...previous,
        [currentStep.id]: [...visited, currentPageIndex],
      };
    });
  }, [currentPageIndex, currentStep.id]);

  const [selectedTokenInfo, setSelectedTokenInfo] = useState<SelectedTokenState | null>(
    null,
  );
  const [highlightedGroupRole, setHighlightedGroupRole] =
    useState<WordGroupRole | null>(currentStep?.focusGroupRole ?? null);
  const [selectedRelationshipId, setSelectedRelationshipId] = useState<string | null>(
    null,
  );
  const [showStructureSplit, setShowStructureSplit] = useState<boolean>(
    Boolean(currentStep?.showStructureSplit),
  );
  const [showCompare, setShowCompare] = useState<boolean>(
    Boolean(currentStep?.comparisonSentenceId && currentStep?.type === 'compare-example'),
  );

  // Sync visual focus defaults whenever the student advances or steps back
  useEffect(() => {
    setSelectedTokenInfo(null);
    setHighlightedGroupRole(currentStep.focusGroupRole ?? null);
    setSelectedRelationshipId(currentStep.focusRelationshipIds?.[0] ?? null);
    setShowStructureSplit(Boolean(currentStep.showStructureSplit));
    setShowCompare(
      Boolean(currentStep.comparisonSentenceId && currentStep.type === 'compare-example'),
    );
    setStepsDrawerOpen(false);
    setAnimationSeed((s) => s + 1);
    onStepChange?.(currentStep.stepNumber);
    scrollToTop('auto');
  }, [stepIndex, currentStep, onStepChange, scrollToTop]);

  // Auto-open guide note popup ONCE per step per session (with immediate blurred backdrop)
  useEffect(() => {
    if (suppressAutoPopup) {
      setIsPopupOpen(false);
      setIsPopupMounted(false);
      setIsAutoOpened(false);
      setIsInitialAutoOpen(false);
      setShowHint(false);
      return;
    }

    const key = `${lesson.lessonId}:${currentStep.id}`;
    if (activeStepPopupRef.current === key) {
      return;
    }
    activeStepPopupRef.current = key;
    clearAllGuideTimers();
    setIsButtonPopping(false);
    setShowHint(false);
    setHintFadingOut(false);

    if (hasSeenStepPopup(lesson.lessonId, currentStep.id)) {
      setIsPopupOpen(false);
      setIsPopupMounted(false);
      setIsAutoOpened(false);
      setIsInitialAutoOpen(false);
      return;
    }

    markStepPopupSeen(lesson.lessonId, currentStep.id);
    setIsAutoOpened(true);
    setIsInitialAutoOpen(true);
    setIsPopupMounted(true);
    setIsPopupOpen(true);
  }, [lesson.lessonId, currentStep.id, clearAllGuideTimers, suppressAutoPopup]);

  const isPopupVisible = isPopupOpen || isPopupMounted;

  useEffect(() => {
    onGuideModalOpenChange?.(isPopupVisible);
    return () => {
      onGuideModalOpenChange?.(false);
    };
  }, [isPopupVisible, onGuideModalOpenChange]);

  const handleDismissPopup = useCallback(() => {
    if (!isPopupOpen) return;
    onUserEngage?.();
    clearAllGuideTimers();
    setIsPopupOpen(false);
  }, [isPopupOpen, clearAllGuideTimers, onUserEngage]);

  const handlePopupAfterClose = useCallback(() => {
    setIsPopupMounted(false);
    setIsInitialAutoOpen((wasInitial) => {
      if (wasInitial) {
        setAnimationSeed((s) => s + 1);
      }
      return false;
    });
    if (!prefersReducedMotion) {
      setIsButtonPopping(true);
      const popEndTimer = window.setTimeout(() => {
        setIsButtonPopping(false);
      }, 560);
      timersRef.current.push(popEndTimer);
    }
    setShowHint(true);
    setHintFadingOut(false);

    const fadeTimer = window.setTimeout(() => {
      setHintFadingOut(true);
    }, 4200);
    const hideHintTimer = window.setTimeout(() => {
      setShowHint(false);
      setHintFadingOut(false);
    }, 4500);
    timersRef.current.push(fadeTimer, hideHintTimer);
  }, [prefersReducedMotion]);

  const handleReopenPopup = useCallback(() => {
    if (isPopupOpen || isPopupMounted) return;
    clearAllGuideTimers();
    setShowHint(false);
    setHintFadingOut(false);
    setIsButtonPopping(false);
    setIsAutoOpened(false);
    setIsInitialAutoOpen(false);
    setIsPopupMounted(true);
    setIsPopupOpen(true);
  }, [isPopupOpen, isPopupMounted, clearAllGuideTimers]);

  const activeSentence = useMemo(
    () =>
      lesson.sentences.find((s) => s.id === currentStep.sentenceId) ?? lesson.sentences[0],
    [lesson.sentences, currentStep.sentenceId],
  );

  const comparisonSentence = useMemo(
    () =>
      currentStep.comparisonSentenceId
        ? lesson.sentences.find((s) => s.id === currentStep.comparisonSentenceId) ?? null
        : null,
    [lesson.sentences, currentStep.comparisonSentenceId],
  );

  const handleSelectToken = (
    token: SentenceToken,
    sentenceId: string,
    sentenceLabel: string,
  ) => {
    setSelectedRelationshipId(null);
    setSelectedTokenInfo((prev) =>
      prev && prev.sentenceId === sentenceId && prev.token.id === token.id
        ? null
        : { sentenceId, sentenceLabel, token },
    );
  };

  const handleSelectGroup = (role: WordGroupRole | null) => {
    setSelectedTokenInfo(null);
    setSelectedRelationshipId(null);
    setShowStructureSplit(false);
    setShowCompare(false);
    setHighlightedGroupRole(role);
  };

  const handleToggleStructure = () => {
    setSelectedTokenInfo(null);
    setSelectedRelationshipId(null);
    setHighlightedGroupRole(null);
    setShowCompare(false);
    setShowStructureSplit((prev) => !prev);
  };

  const handleToggleCompare = () => {
    setSelectedTokenInfo(null);
    setSelectedRelationshipId(null);
    setHighlightedGroupRole(null);
    setShowStructureSplit(false);
    setShowCompare((prev) => !prev);
  };

  const handleSelectRelationship = (rel: WordRelationship | null) => {
    setSelectedTokenInfo(null);
    setHighlightedGroupRole(null);
    setShowStructureSplit(false);
    setShowCompare(false);
    setSelectedRelationshipId(rel ? rel.id : null);
  };

  const goToStepIndex = useCallback(
    (nextIdx: number, requestedPageIndex = 0) => {
      const bounded = Math.max(0, Math.min(nextIdx, steps.length - 1));
      const nextStep = steps[bounded];
      setStepIndex(bounded);
      const nextPageCount = paginationByStep[nextStep.id]?.length ?? 1;
      const nextPageIndex = Math.max(
        0,
        Math.min(requestedPageIndex, nextPageCount - 1),
      );
      setPageIndex(nextPageIndex);
      setVisitedPagesByStep((previous) => {
        const visited = previous[nextStep.id] ?? [];
        return visited.includes(nextPageIndex)
          ? previous
          : { ...previous, [nextStep.id]: [...visited, nextPageIndex] };
      });
      if (nextStep) {
        const key = `${lesson.lessonId}:${nextStep.id}`;
        activeStepPopupRef.current = key;
        clearAllGuideTimers();
        setIsButtonPopping(false);
        setShowHint(false);
        setHintFadingOut(false);
        if (!hasSeenStepPopup(lesson.lessonId, nextStep.id)) {
          markStepPopupSeen(lesson.lessonId, nextStep.id);
          setIsAutoOpened(true);
          setIsInitialAutoOpen(true);
          setIsPopupMounted(true);
          setIsPopupOpen(true);
        } else {
          setIsPopupOpen(false);
          setIsPopupMounted(false);
          setIsAutoOpened(false);
          setIsInitialAutoOpen(false);
        }
      }
    },
    [steps, lesson.lessonId, clearAllGuideTimers, paginationByStep],
  );

  const goToPageIndex = useCallback(
    (nextPageIndex: number) => {
      const bounded = Math.max(0, Math.min(nextPageIndex, currentPageCount - 1));
      setPageIndex(bounded);
      setVisitedPagesByStep((previous) => {
        const visited = previous[currentStep.id] ?? [];
        return visited.includes(bounded)
          ? previous
          : { ...previous, [currentStep.id]: [...visited, bounded] };
      });
      scrollToTop('auto');
    },
    [currentPageCount, currentStep.id, scrollToTop],
  );

  const handleNext = () => {
    onUserEngage?.();
    const target = getNextPageTarget(
      currentPageIndex,
      currentPageCount,
      stepIndex,
      steps.length,
    );
    if (target.type === 'page') {
      goToPageIndex(target.pageIndex);
    } else if (target.type === 'step') {
      goToStepIndex(target.stepIndex, target.pageIndex);
    } else if (target.type === 'complete') {
      onCompleteSequence();
    }
  };

  const handlePrevious = () => {
    const previousStep = stepIndex > 0 ? steps[stepIndex - 1] : undefined;
    const previousPages = previousStep
      ? paginationByStep[previousStep.id]
      : undefined;
    const previousVisitedPages = previousStep
      ? visitedPagesByStep[previousStep.id] ?? []
      : [];
    if (
      currentPageIndex === 0 &&
      previousStep &&
      !previousPages &&
      previousVisitedPages.length === 0
    ) {
      pendingLastPageStepRef.current = previousStep.id;
      goToStepIndex(stepIndex - 1, 0);
      return;
    }
    const previousStepPageCount = previousPages?.length
      ?? Math.max(1, ...previousVisitedPages.map((visitedIndex) => visitedIndex + 1));
    const target = getPreviousPageTarget(
      currentPageIndex,
      stepIndex,
      previousStepPageCount,
    );
    if (target.type === 'page') goToPageIndex(target.pageIndex);
    if (target.type === 'step') goToStepIndex(target.stepIndex, target.pageIndex);
  };

  const handleReplay = () => {
    setIsPaused(false);
    setAnimationSeed((s) => s + 1);
  };

  const percent = steps.length > 0 ? Math.round(((stepIndex + 1) / steps.length) * 100) : 0;

  return (
    <>
      {/* Region C: Step Progress Row + Expandable Step Switcher */}
      <AppShellSubHeader>
        <div className="bg-white/95 dark:bg-[#1B2238]/95 backdrop-blur-md border-b border-[#E5E2D9] dark:border-[#2E3859] px-3 sm:px-6 py-2">
          <div className="max-w-[920px] mx-auto relative">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span className="text-xs font-bold text-[#263A70] dark:text-[#F3EFE4] tabular-nums whitespace-nowrap">
                  Step {stepIndex + 1} of {steps.length}
                </span>
                <div
                  aria-hidden="true"
                  className="flex-1 max-w-[180px] h-2 rounded-full bg-[#F2EFE7] dark:bg-[#2A3350] overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-[#F6B93B] transition-all duration-200"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <span className="text-xs font-semibold text-[#4B5C8A] dark:text-[#B4B9CE] tabular-nums">
                  {percent}%
                </span>
              </div>

              <button
                type="button"
                onClick={() => setStepsDrawerOpen((prev) => !prev)}
                aria-expanded={stepsDrawerOpen}
                aria-controls="lesson-steps-popover"
                className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-[10px] border border-[#E5E2D9] dark:border-[#3A466D] bg-[#FDFCF9] dark:bg-[#141A2B] text-xs font-bold text-[#263A70] dark:text-[#F3EFE4] hover:bg-[#F5F2EA] dark:hover:bg-[#232C47] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#F3EFE4]"
              >
                <ListOrdered className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Steps</span>
                {stepsDrawerOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {currentPageCount > 1 ? (
              <div className="mt-1 flex min-h-8 items-center justify-between gap-2 rounded-[10px] border-[1.5px] border-[#E9E1CB] dark:border-[#2E3859] bg-white dark:bg-[#141A2B] px-2.5 py-1">
                <span
                  role="status"
                  aria-live="polite"
                  aria-atomic="true"
                  className="min-w-0 truncate text-[11px] font-semibold text-[#4B5C8A] dark:text-[#B4B9CE]"
                >
                  Page {currentPageIndex + 1} of {currentPageCount} ·{' '}
                  {currentPage?.name ?? 'Content'}
                </span>
                <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  {currentPages.map((_, index) => {
                    const isCurrent = index === currentPageIndex;
                    const isVisited = (
                      visitedPagesByStep[currentStep.id] ?? []
                    ).includes(index);
                    return (
                      <span
                        key={`${currentStep.id}-page-${index}`}
                        className={[
                          'h-2 rounded-full transition-all',
                          isCurrent
                            ? 'w-5 bg-[#1B2559] dark:bg-[#F6B93B]'
                            : isVisited
                              ? 'w-2 bg-[#1FA89A]'
                              : 'w-2 border border-[#A69C85] dark:border-[#4A5A8F] bg-transparent',
                        ].join(' ')}
                      />
                    );
                  })}
                </span>
              </div>
            ) : null}

            {/* Expandable Compact All-Steps Popover */}
            {stepsDrawerOpen ? (
              <div
                id="lesson-steps-popover"
                role="region"
                aria-label="Jump to lesson step"
                className="absolute left-0 right-0 top-full mt-2 max-h-[50dvh] overflow-y-auto overscroll-contain rounded-[14px] bg-white dark:bg-[#1B2238] border border-[#CFC9BA] dark:border-[#3A466D] shadow-lg p-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5"
              >
                {steps.map((s, idx) => {
                  const isCurrent = idx === stepIndex;
                  const isVisited = idx < stepIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        goToStepIndex(idx);
                        setStepsDrawerOpen(false);
                      }}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={[
                        'min-h-[44px] px-3 py-1.5 rounded-[10px] text-left flex items-center gap-2 text-xs transition-colors cursor-pointer',
                        isCurrent
                          ? 'bg-[#263A70] dark:bg-[#F6B93B] text-white dark:text-[#141A2B] font-semibold'
                          : isVisited
                            ? 'bg-[#D9FAF5] dark:bg-[#132C2B] text-[#263A70] dark:text-[#D9FAF5] hover:bg-[#C3F5EE] dark:hover:bg-[#193B39]'
                            : 'bg-[#FDFCF9] dark:bg-[#141A2B] text-[#263A70] dark:text-[#F3EFE4] border border-[#E5E2D9] dark:border-[#2E3859] hover:bg-[#F5F2EA] dark:hover:bg-[#232C47]',
                      ].join(' ')}
                    >
                      <span className="tabular-nums font-semibold shrink-0">
                        {s.stepNumber}.
                      </span>
                      <span className="truncate">{s.title}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </AppShellSubHeader>

      <div
        className={[
          'gq-story-stage',
          isPaused ? 'gq-story-paused' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {/* Scrollable Lesson Workspace (unobstructed above reserved utility bar + footer) */}
        <PaginatedContent
          contentKey={currentStep.id}
          pageIndex={currentPageIndex}
          onPagesChange={handlePagesChange}
        >
          <div
            data-paginate-content
            className="w-full max-w-[920px] mx-auto px-3.5 sm:px-6 pt-3.5 sm:pt-4 pb-6"
          >
            {lesson.missionId === 'c9-mission-04' || Boolean(currentStep.clausePatternData) ? (
              <SentenceTypesStepView
                stepId={currentStep.id}
                sentence={activeSentence}
                comparisonSentence={comparisonSentence}
                clausePatternData={currentStep.clausePatternData}
                checkpointData={currentStep.checkpointData}
                isPaused={isPaused}
                animationSeed={animationSeed}
                onUserEngage={onUserEngage}
              />
            ) : (
              <SentenceVisualizer
                stepId={currentStep.id}
                visualMode={currentStep.visualMode}
                visualCallout={currentStep.visualCallout}
                guidedChallenge={currentStep.guidedChallenge}
                timelineData={currentStep.timelineData}
                agreementData={currentStep.agreementData}
                clausePatternData={currentStep.clausePatternData}
                checkpointData={currentStep.checkpointData}
                dimmedTokenIds={currentStep.dimmedTokenIds}
                sentence={activeSentence}
                comparisonSentence={comparisonSentence}
                allowedRelationshipTypes={lesson.activeRelationshipTypes}
                selectedTokenInfo={selectedTokenInfo}
                highlightedGroupRole={highlightedGroupRole}
                focusTokenIds={currentStep.focusTokenIds ?? []}
                focusRelationshipIds={currentStep.focusRelationshipIds ?? []}
                selectedRelationshipId={selectedRelationshipId}
                showStructureSplit={showStructureSplit}
                showCompare={showCompare}
                showRelationships={
                  currentStep.type === 'show-relationship' ||
                  currentStep.type === 'interact-explore' ||
                  currentStep.allowFreeExplore === true
                }
                allowFreeExplore={currentStep.allowFreeExplore === true}
                isPaused={isPaused}
                animationSeed={animationSeed}
                onSelectToken={handleSelectToken}
                onCloseTokenPopup={() => setSelectedTokenInfo(null)}
                onSelectGroup={handleSelectGroup}
                onToggleStructureSplit={handleToggleStructure}
                onToggleCompare={comparisonSentence ? handleToggleCompare : undefined}
                onSelectRelationship={handleSelectRelationship}
              />
            )}
          </div>
        </PaginatedContent>
      </div>

      {/* Region D2 Reserved Utility Bar: Guide Button (outside scroll region, never overlaps text) */}
      <AppShellUtilityBar>
        <FloatingGuideButton
          characterId={currentStep.characterId}
          characterExpression={currentStep.characterExpression}
          noteTitle={currentStep.title}
          buttonRef={guideButtonRef}
          isPopupOpen={isPopupVisible}
          isPopping={isButtonPopping}
          showHint={showHint}
          hintFadingOut={hintFadingOut}
          onOpenPopup={handleReopenPopup}
        />
      </AppShellUtilityBar>

      {/* Region E: Reserved Bottom Lesson Control Bar */}
      <AppShellFooter>
        <LessonNavigation
          currentStepIndex={stepIndex}
          totalSteps={steps.length}
          isPaused={isPaused}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onTogglePause={() => setIsPaused((p) => !p)}
          onReplay={handleReplay}
          canGoPrevious={stepIndex > 0 || currentPageIndex > 0}
          previousAriaLabel={currentPageIndex > 0 ? 'Previous page' : 'Previous step'}
          nextLabel={
            currentPageCount > 1 && currentPageIndex < currentPageCount - 1
              ? 'Next page'
              : currentPageCount > 1 && stepIndex < steps.length - 1
                ? 'Next step'
                : stepIndex === steps.length - 1
                  ? finalNextLabel
                  : 'Next'
          }
          nextAriaLabel={
            currentPageCount > 1 && currentPageIndex < currentPageCount - 1
              ? 'Next page'
              : currentPageCount > 1 && stepIndex < steps.length - 1
                ? 'Next step'
                : undefined
          }
          nudgeNextArrow={!isPaused && !prefersReducedMotion}
        />
      </AppShellFooter>

      {/* Centred Guide Note Modal Popup (Portal) */}
      <GuideNotePopup
        isOpen={isPopupOpen}
        isAutoOpened={isAutoOpened}
        characterId={currentStep.characterId}
        characterExpression={currentStep.characterExpression}
        dialogueEventId={`learn:${lesson.missionId}:${currentStep.id}`}
        badgeLabel={currentStep.badgeLabel}
        title={currentStep.title}
        shortPrompt={currentStep.shortPrompt}
        explanation={currentStep.explanation}
        dialogRef={dialogRef}
        returnFocusRef={guideButtonRef}
        onDismiss={handleDismissPopup}
        onAfterClose={handlePopupAfterClose}
      />
    </>
  );
};
