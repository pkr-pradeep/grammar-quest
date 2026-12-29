/**
 * ============================================================================
 * GRAMMAR QUEST — TARGET-AWARE INTERACTIVE ONBOARDING WALKTHROUGH WITH ŚUKAJI
 * ============================================================================
 * Provides first-time welcome introduction and a 10-step target-aware guided
 * tour across Home, Lessons, Guide, Progress, live lesson stages, interactive
 * Tap-a-Word exploration, yellow (i) guide badges, Guided A–F labs, Need a hint
 * + 3-try Reveal answer, and the sliding feedback/action bar. Dynamically measures
 * target elements, calculates available viewport space, positions popups cleanly
 * without covering targets, renders a spotlight cutout, and places the supplied
 * pointing-hand PNG asset oriented directly toward each highlighted UI element.
 * ============================================================================
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { AppSection } from '../../schemas/lesson.schema';
import type { EnginePhase } from '../../features/grammar-engine';
import { Button } from '../Button/Button';
import { Character } from '../Character/Character';
import appTourHand from '../../assets/walkthrough/grammar_quest_app_tour_hand.png';
import {
  computeAdaptiveLayout,
  HAND_LONG_PX,
  HAND_SHORT_PX,
  type TargetSnapshot,
} from './tourPositioning';

export interface OnboardingWalkthroughProps {
  isOpen: boolean;
  isInitialIntro?: boolean;
  onClose: () => void;
  onComplete: () => void;
  onNavigateSection: (section: AppSection) => void;
  onOpenLesson?: (missionId: string, phase?: EnginePhase) => void;
}

interface TourStep {
  id: string;
  section: AppSection;
  title: string;
  message: string;
  targetSelectors: string[];
  expression: 'happy' | 'curious' | 'explaining' | 'encouraging' | 'celebrating';
  lessonId?: string;
  lessonPhase?: EnginePhase;
  spotlightPadding?: number;
  isCircularTarget?: boolean;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'home',
    section: 'home',
    title: '1. Home Dashboard',
    message:
      'Welcome to your learning home! See what to learn next and pick up right where you left off — all progress saves safely on your device.',
    targetSelectors: ['[data-tour="home-up-next"]', '[data-tour="home-dashboard"]'],
    expression: 'happy',
    spotlightPadding: 6,
  },
  {
    id: 'missions',
    section: 'missions',
    title: '2. Lessons Roadmap',
    message:
      'Ready to learn something new? Browse topics grouped by grammar theme — from Sentence Basics and Tenses to Prepositions and Conjunctions.',
    targetSelectors: ['[data-tour="nav-missions"]'],
    expression: 'explaining',
    spotlightPadding: 6,
  },
  {
    id: 'guide',
    section: 'guide',
    title: '3. Grammar Guide & Audio',
    message:
      'Visit the Guide anytime for quick concept notes, to toggle character voices and sound effects, or to replay this tour whenever you need a refresher.',
    targetSelectors: ['[data-tour="nav-guide"]'],
    expression: 'curious',
    spotlightPadding: 6,
  },
  {
    id: 'progress',
    section: 'progress',
    title: '4. Learning Progress & Tests',
    message:
      "Look how far you've come! Track your stars, completed lessons, and unlock end-of-lesson tests once you finish practicing.",
    targetSelectors: ['[data-tour="nav-progress"]'],
    expression: 'celebrating',
    spotlightPadding: 6,
  },
  {
    id: 'lesson-flow',
    section: 'home',
    title: '5. Five-Stage Lesson Adventure',
    message:
      "We've opened a live lesson! Every topic moves step by step through Story, Learn, Guided practice, Independent Practice, and Test.",
    targetSelectors: ['[data-tour="lesson-stage-tabs"]'],
    expression: 'explaining',
    lessonId: 'c9-mission-01',
    lessonPhase: 'story',
    spotlightPadding: 6,
  },
  {
    id: 'word-explorer',
    section: 'home',
    title: '6. Interactive Tap-a-Word Lab',
    message:
      'In Learn, tap any word chip in a sentence to inspect its part of speech, role, and how it builds the Subject or Predicate.',
    targetSelectors: ['[data-tour="learn-sentence-workspace"]'],
    expression: 'curious',
    lessonId: 'c9-mission-01',
    lessonPhase: 'learn',
    spotlightPadding: 6,
  },
  {
    id: 'tools',
    section: 'home',
    title: '7. Helpful Learning Tools',
    message:
      'See the character guide button with the yellow ⓘ notification badge in the corner? Tap it anytime to open helpful tips and explanations!',
    targetSelectors: ['[data-tour="lesson-guide-button"]', '[data-tour="lesson-info-badge"]'],
    expression: 'encouraging',
    lessonId: 'c9-mission-01',
    lessonPhase: 'learn',
    spotlightPadding: 12,
    isCircularTarget: true,
  },
  {
    id: 'guided-labs',
    section: 'home',
    title: '8. Six Guided Activity Labs (A–F)',
    message:
      'In Guided practice, master each rule through 6 hands-on labs: Identify words, Sort cards, Build sentences, Swap words, Complete blanks, and Fix errors.',
    targetSelectors: ['[data-tour="guided-stepper"]'],
    expression: 'explaining',
    lessonId: 'c9-mission-01',
    lessonPhase: 'guided',
    spotlightPadding: 6,
  },
  {
    id: 'guided-hint',
    section: 'home',
    title: '9. Smart Hints & Reveal Answer',
    message:
      'Stuck on a Guided question? Tap "Need a hint?" to auto-scroll directly to the highlighted clue box. After 3 hint tries, a "Reveal answer" link unlocks right here in its place!',
    targetSelectors: ['[data-tour="guided-hint-trigger"]'],
    expression: 'encouraging',
    lessonId: 'c9-mission-01',
    lessonPhase: 'guided',
    spotlightPadding: 6,
  },
  {
    id: 'guided-action-bar',
    section: 'home',
    title: '10. Check, Feedback Sheet & Reset',
    message:
      'Tap Check Answer for a sliding explanation sheet (pull the top handle anytime to peek at the question), or tap Reset to clear and try fresh!',
    targetSelectors: ['[data-tour="guided-action-bar"]'],
    expression: 'happy',
    lessonId: 'c9-mission-01',
    lessonPhase: 'guided',
    spotlightPadding: 4,
  },
];

function findVisibleTargetElement(selectors: string[]): HTMLElement | null {
  for (const selector of selectors) {
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector));
    for (const el of candidates) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
  }
  return null;
}

function readTargetSnapshot(el: HTMLElement, step: TourStep): TargetSnapshot {
  const rect = el.getBoundingClientRect();
  const computedRadius = window.getComputedStyle(el).borderRadius;
  const padding = step.spotlightPadding ?? 6;
  const parsedRadius = parseFloat(computedRadius);
  const borderRadius = step.isCircularTarget
    ? '9999px'
    : Number.isFinite(parsedRadius) && parsedRadius > 0
      ? `${Math.round(parsedRadius + padding)}px`
      : '16px';

  return {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
    borderRadius,
  };
}

function snapshotsMatch(a: TargetSnapshot | null, b: TargetSnapshot | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    Math.abs(a.top - b.top) < 0.75 &&
    Math.abs(a.left - b.left) < 0.75 &&
    Math.abs(a.width - b.width) < 0.75 &&
    Math.abs(a.height - b.height) < 0.75 &&
    a.borderRadius === b.borderRadius
  );
}

export const OnboardingWalkthrough: React.FC<OnboardingWalkthroughProps> = ({
  isOpen,
  isInitialIntro = false,
  onClose,
  onComplete,
  onNavigateSection,
  onOpenLesson,
}) => {
  const [showWelcomeModal, setShowWelcomeModal] = useState(isInitialIntro);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showCompletionScreen, setShowCompletionScreen] = useState(false);
  const [targetMeasurement, setTargetMeasurement] = useState<{
    stepId: string;
    snapshot: TargetSnapshot;
  } | null>(null);
  const [fallbackReadyStepId, setFallbackReadyStepId] = useState<string | null>(null);
  const [popupHeight, setPopupHeight] = useState<number>(210);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 390, h: 844 },
  );

  const currentStep = TOUR_STEPS[currentStepIndex];
  const targetSnapshot =
    targetMeasurement?.stepId === currentStep.id ? targetMeasurement.snapshot : null;
  const onNavigateSectionRef = useRef(onNavigateSection);
  const onOpenLessonRef = useRef(onOpenLesson);
  const targetElementRef = useRef<HTMLElement | null>(null);
  const targetSnapshotRef = useRef<TargetSnapshot | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const popupHeightRef = useRef<number>(210);
  const scrolledForStepRef = useRef<string | null>(null);

  useEffect(() => {
    onNavigateSectionRef.current = onNavigateSection;
    onOpenLessonRef.current = onOpenLesson;
  }, [onNavigateSection, onOpenLesson]);

  useEffect(() => {
    if (!isOpen) return;
    setShowWelcomeModal(isInitialIntro);
    setCurrentStepIndex(0);
    setShowCompletionScreen(false);
  }, [isInitialIntro, isOpen]);

  const measureCurrentTarget = useCallback(
    (allowScrollIntoView: boolean) => {
      if (!isOpen || showWelcomeModal || showCompletionScreen) return;
      const el = findVisibleTargetElement(currentStep.targetSelectors);
      targetElementRef.current = el;

      if (!el) {
        if (targetSnapshotRef.current !== null) {
          targetSnapshotRef.current = null;
          setTargetMeasurement(null);
        }
        return;
      }

      if (allowScrollIntoView) {
        const scrollContainer = el.closest('[data-gq-scroll-container="true"]') as HTMLElement | null;
        if (scrollContainer) {
          const containerRect = scrollContainer.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          const safeMargin = 32;
          const isOutside =
            elRect.top < containerRect.top + safeMargin ||
            elRect.bottom > containerRect.bottom - safeMargin;
          if (isOutside && (scrolledForStepRef.current !== currentStep.id || elRect.bottom > containerRect.bottom - 8 || elRect.top < containerRect.top + 8)) {
            scrolledForStepRef.current = currentStep.id;
            const maxScrollTop = Math.max(
              0,
              scrollContainer.scrollHeight - scrollContainer.clientHeight,
            );
            const elTopInContainer =
              elRect.top - containerRect.top + scrollContainer.scrollTop;
            const centeredTop =
              elTopInContainer - Math.max(0, (containerRect.height - elRect.height) / 2);
            const targetScrollTop = Math.max(0, Math.min(maxScrollTop, Math.round(centeredTop)));
            scrollContainer.scrollTo({ top: targetScrollTop, behavior: 'auto' });
          } else {
            scrolledForStepRef.current = currentStep.id;
          }
        }
      }

      const nextSnapshot = readTargetSnapshot(el, currentStep);
      if (!snapshotsMatch(targetSnapshotRef.current, nextSnapshot)) {
        targetSnapshotRef.current = nextSnapshot;
        setTargetMeasurement({ stepId: currentStep.id, snapshot: nextSnapshot });
      }
    },
    [isOpen, showWelcomeModal, showCompletionScreen, currentStep],
  );

  // Navigate to the target screen/lesson when step activates, then track target live
  useEffect(() => {
    if (!isOpen || showWelcomeModal || showCompletionScreen) return;

    scrolledForStepRef.current = null;
    targetElementRef.current = null;
    targetSnapshotRef.current = null;
    setTargetMeasurement(null);
    setFallbackReadyStepId(null);

    if (currentStep.lessonId) {
      onOpenLessonRef.current?.(currentStep.lessonId, currentStep.lessonPhase);
    } else {
      onNavigateSectionRef.current(currentStep.section);
    }

    // Immediate and settling re-measurements (handles portals & entrance animations)
    const rafId = window.requestAnimationFrame(() => measureCurrentTarget(true));
    const t1 = window.setTimeout(() => measureCurrentTarget(true), 80);
    const t2 = window.setTimeout(() => measureCurrentTarget(true), 220);
    const fallbackTimer = window.setTimeout(
      () => setFallbackReadyStepId(currentStep.id),
      260,
    );
    const t3 = window.setTimeout(() => measureCurrentTarget(false), 480);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(t3);
    };
  }, [
    isOpen,
    currentStepIndex,
    showWelcomeModal,
    showCompletionScreen,
    currentStep,
    measureCurrentTarget,
  ]);

  // Continuous live tracking on scroll, resize, orientationchange, and target ResizeObserver
  useEffect(() => {
    if (!isOpen || showWelcomeModal || showCompletionScreen) return;

    let rafPending = 0;
    const scheduleMeasure = () => {
      if (rafPending) return;
      rafPending = window.requestAnimationFrame(() => {
        rafPending = 0;
        setViewport((prev) =>
          prev.w === window.innerWidth && prev.h === window.innerHeight
            ? prev
            : { w: window.innerWidth, h: window.innerHeight },
        );
        measureCurrentTarget(false);
      });
    };

    window.addEventListener('scroll', scheduleMeasure, { capture: true, passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('orientationchange', scheduleMeasure);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleMeasure();
          })
        : null;

    if (resizeObserver && targetElementRef.current) {
      resizeObserver.observe(targetElementRef.current);
    }

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            if (!targetElementRef.current || !document.body.contains(targetElementRef.current)) {
              scheduleMeasure();
            }
          })
        : null;

    if (mutationObserver) {
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      if (rafPending) window.cancelAnimationFrame(rafPending);
      window.removeEventListener('scroll', scheduleMeasure, { capture: true });
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('orientationchange', scheduleMeasure);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [isOpen, showWelcomeModal, showCompletionScreen, targetSnapshot, measureCurrentTarget]);

  const isContextualStep = !showWelcomeModal && !showCompletionScreen;
  const computedLayout =
    isContextualStep && targetSnapshot
      ? computeAdaptiveLayout(targetSnapshot, currentStep, popupHeight, viewport.w, viewport.h)
      : null;
  const isFallbackVisible = !computedLayout && fallbackReadyStepId === currentStep.id;
  const isPopupVisibleNow = Boolean(computedLayout) || isFallbackVisible;

  // Measure actual popup height synchronously so placement stays exact across steps & widths
  useLayoutEffect(() => {
    if (!isOpen || showWelcomeModal || showCompletionScreen || !popupRef.current) return;
    const el = popupRef.current;

    const updateHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0 && Math.abs(h - popupHeightRef.current) >= 1) {
        popupHeightRef.current = h;
        setPopupHeight(h);
      }
    };

    updateHeight();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateHeight())
        : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [
    isOpen,
    showWelcomeModal,
    showCompletionScreen,
    currentStepIndex,
    viewport.w,
    viewport.h,
    computedLayout?.popupWidth,
    computedLayout?.popupMaxHeight,
  ]);

  const handleStartTour = () => {
    setShowWelcomeModal(false);
    setCurrentStepIndex(0);
    setShowCompletionScreen(false);
  };

  const handleSkipTour = useCallback(() => {
    onComplete();
    onClose();
  }, [onComplete, onClose]);

  const handleNext = () => {
    if (currentStepIndex < TOUR_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      setShowCompletionScreen(true);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleSkipTour();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleSkipTour]);

  if (!isOpen) return null;

  const handTapAnimationClass =
    computedLayout?.handDirection === 'down'
      ? 'gq-tour-hand-tap-down'
      : computedLayout?.handDirection === 'up'
        ? 'gq-tour-hand-tap-up'
        : computedLayout?.handDirection === 'left'
          ? 'gq-tour-hand-tap-left'
          : 'gq-tour-hand-tap-right';

  const handImageTransform =
    computedLayout?.handDirection === 'down'
      ? 'none'
      : computedLayout?.handDirection === 'up'
        ? 'scaleY(-1)'
        : computedLayout?.handDirection === 'right'
          ? 'rotate(-90deg)'
          : 'rotate(90deg)';

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden pointer-events-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Grammar Quest App Tour"
    >
      {/* Dimmed Backdrop: uses cutout shadow when target is measured, full backdrop otherwise */}
      {computedLayout ? (
        <>
          <div className="absolute inset-0 pointer-events-auto" />
          <div
            aria-hidden="true"
            className="fixed pointer-events-none transition-all duration-200 ease-out"
            style={{
              top: computedLayout.spotTop,
              left: computedLayout.spotLeft,
              width: computedLayout.spotWidth,
              height: computedLayout.spotHeight,
              borderRadius: computedLayout.spotBorderRadius,
              border: '3px solid #FFC64B',
              boxShadow:
                '0 0 0 9999px rgba(15, 23, 42, 0.64), 0 0 22px rgba(255, 198, 75, 0.72)',
            }}
          />
        </>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-[#0F172A]/65"
        />
      )}

      {/* Welcome & Completion Centered Modals */}
      <AnimatePresence mode="wait">
        {showWelcomeModal ? (
          <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
            <motion.div
              key="welcome-modal"
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              className="pointer-events-auto w-full max-w-md rounded-[24px] bg-[#FFFDF6] dark:bg-[#1B2238] border-2 border-[#E9E1CB] dark:border-[#3A466D] p-6 shadow-2xl space-y-5 text-center relative"
            >
              <button
                type="button"
                onClick={handleSkipTour}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F5F2EA] dark:bg-[#252E4A] flex items-center justify-center text-[#4B5C8A] dark:text-[#B4B9CE] hover:bg-[#E9E1CB] dark:hover:bg-[#323E63] transition-colors cursor-pointer"
                aria-label="Skip tour"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="mx-auto w-24 h-24 rounded-full bg-[#FFF1D5] dark:bg-[#2C2314] border-2 border-[#F59B19]/30 flex items-center justify-center shadow-inner">
                <Character characterId="shuka" expression="happy" pose="waving" size={80} />
              </div>

              <div className="space-y-2">
                <span className="inline-block px-3 py-0.5 rounded-full bg-[#FFF1D5] dark:bg-[#2C2314] text-[#9C4F08] dark:text-[#FFC64B] text-xs font-extrabold uppercase tracking-wide">
                  Śukaji&apos;s Welcome
                </span>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#1B2559] dark:text-[#F3EFE4]">
                  Namaste! Welcome to Grammar Quest
                </h2>
                <p className="text-sm sm:text-[15px] text-[#4A5170] dark:text-[#B4B9CE] leading-relaxed">
                  I&apos;m Śukaji, your parrot guide. Let me show you around and help you begin your
                  grammar adventure!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <Button variant="primary" className="flex-1" onClick={handleStartTour}>
                  Start Tour
                </Button>
                <Button variant="ghost" className="flex-1" onClick={handleSkipTour}>
                  Skip Tour
                </Button>
              </div>
            </motion.div>
          </div>
        ) : showCompletionScreen ? (
          <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
            <motion.div
              key="completion-modal"
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 12 }}
              className="pointer-events-auto w-full max-w-md rounded-[24px] bg-[#FFFDF6] dark:bg-[#1B2238] border-2 border-[#E9E1CB] dark:border-[#3A466D] p-6 shadow-2xl space-y-5 text-center relative"
            >
              <div className="mx-auto w-24 h-24 rounded-full bg-[#D7F5EE] dark:bg-[#132C2B] border-2 border-[#1FA89B]/30 flex items-center justify-center shadow-inner">
                <Character characterId="shuka" expression="celebrating" pose="celebrating" size={80} />
              </div>

              <div className="space-y-2">
                <span className="inline-block px-3 py-0.5 rounded-full bg-[#D7F5EE] dark:bg-[#132C2B] text-[#0B5F58] dark:text-[#5EEAD4] text-xs font-extrabold uppercase tracking-wide">
                  Tour Complete
                </span>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#1B2559] dark:text-[#F3EFE4]">
                  You&apos;re All Set!
                </h2>
                <p className="text-sm sm:text-[15px] text-[#4A5170] dark:text-[#B4B9CE] leading-relaxed">
                  That&apos;s your quick tour! You&apos;re ready to explore Grammar Quest. Let&apos;s
                  begin learning!
                </p>
              </div>

              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  onComplete();
                  onClose();
                }}
              >
                Let&apos;s Begin Learning
              </Button>
            </motion.div>
          </div>
        ) : (
          /* Target-Aware Contextual Tour Popup + Pointing Hand */
          <React.Fragment key={`tour-step-${currentStepIndex}`}>
            {computedLayout ? (
              <div
                aria-hidden="true"
                className={`fixed pointer-events-none z-[60] flex items-center justify-center ${handTapAnimationClass}`}
                style={{
                  left: computedLayout.handLeft,
                  top: computedLayout.handTop,
                  width: computedLayout.handBoxWidth,
                  height: computedLayout.handBoxHeight,
                }}
              >
                <img
                  src={appTourHand}
                  alt=""
                  draggable={false}
                  className="block shrink-0 select-none object-contain drop-shadow-[0_3px_8px_rgba(15,23,42,0.45)]"
                  style={{
                    width: `${HAND_SHORT_PX}px`,
                    height: `${HAND_LONG_PX}px`,
                    transform: handImageTransform,
                  }}
                />
              </div>
            ) : null}

            <div
              ref={popupRef}
              className={
                computedLayout
                  ? 'fixed z-[55] pointer-events-auto flex flex-col rounded-[20px] bg-[#FFFDF6] dark:bg-[#1B2238] border-2 border-[#E9E1CB] dark:border-[#3A466D] p-3.5 sm:p-4 shadow-2xl transition-opacity duration-150 ease-out'
                  : [
                      'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[55] w-[min(360px,calc(100vw-24px))] flex flex-col rounded-[20px] bg-[#FFFDF6] dark:bg-[#1B2238] border-2 border-[#E9E1CB] dark:border-[#3A466D] p-3.5 sm:p-4 shadow-2xl transition-opacity duration-150 ease-out',
                      isPopupVisibleNow ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
                    ].join(' ')
              }
              style={
                computedLayout
                  ? {
                      left: computedLayout.popupLeft,
                      top: computedLayout.popupTop,
                      width: computedLayout.popupWidth,
                      maxHeight: computedLayout.popupMaxHeight,
                    }
                  : undefined
              }
            >
              {/* Compact Header with Śukaji & Step Count */}
              <div className="flex items-start justify-between gap-2.5 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#FFF1D5] dark:bg-[#2C2314] border border-[#F59B19]/35 flex items-center justify-center shrink-0">
                    <Character
                      characterId="shuka"
                      expression={currentStep.expression}
                      size={36}
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] font-extrabold uppercase tracking-wide text-[#9C4F08] dark:text-[#FFC64B] leading-tight">
                      Śukaji&apos;s Guide · Step {currentStepIndex + 1} of {TOUR_STEPS.length}
                    </span>
                    <h3 className="font-heading text-[16px] sm:text-[17px] font-bold text-[#1B2559] dark:text-[#F3EFE4] leading-snug">
                      {currentStep.title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSkipTour}
                  className="text-xs font-bold text-[#4B5C8A] dark:text-[#B4B9CE] hover:text-[#1B2559] dark:hover:text-[#F3EFE4] underline cursor-pointer px-1 py-0.5 shrink-0 whitespace-nowrap"
                >
                  Skip Tour
                </button>
              </div>

              {/* Scrollable Message Body (auto-sizes naturally, scrolls only on ultra-tight viewports) */}
              <div className="mt-2.5 min-h-0 flex-1 overflow-y-auto overscroll-contain">
                <p className="text-[13.5px] sm:text-[14.5px] text-[#333333] dark:text-[#E5E2D9] leading-relaxed bg-white dark:bg-[#141A2B] rounded-[13px] border border-[#E5E2D9] dark:border-[#2E3859] px-3 py-2.5 shadow-2xs">
                  {currentStep.message}
                </p>
              </div>

              {/* Navigation Footer */}
              <div className="mt-3 flex items-center justify-between gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePrev}
                  disabled={currentStepIndex === 0}
                  leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
                >
                  Back
                </Button>

                <div className="flex items-center gap-1" aria-label={`Step ${currentStepIndex + 1} of ${TOUR_STEPS.length}`}>
                  {TOUR_STEPS.map((_, idx) => (
                    <span
                      key={idx}
                      className={[
                        'h-2 rounded-full transition-all duration-200',
                        idx === currentStepIndex ? 'w-5 bg-[#FFC64B]' : 'w-2 bg-[#E9E1CB] dark:bg-[#384468]',
                      ].join(' ')}
                    />
                  ))}
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleNext}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  {currentStepIndex === TOUR_STEPS.length - 1 ? 'Finish' : 'Next'}
                </Button>
              </div>
            </div>
          </React.Fragment>
        )}
      </AnimatePresence>
    </div>
  );
};
