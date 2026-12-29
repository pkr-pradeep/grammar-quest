/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AlertCircle } from 'lucide-react';
import type {
  AppSection,
  ClassLevel,
  PlaceholderMissionSummary,
  StudentProgressRecord,
} from './schemas/lesson.schema';
import type { AssessmentAttemptRecord } from './schemas/assessment.schema';
import {
  createDefaultProgress,
  getMissionProgressDetail,
  loadStudentProgress,
  markMissionCompleted,
  markMissionStarted,
  markPracticeCompleted,
  markTeachingCompleted,
  saveIndependentSolvedIds,
  saveSelectedClass,
  saveWordLabActivityStars,
  saveWordLabSolvedIds,
} from './storage/progressRepository';
import { loadAllAssessmentAttempts } from './storage/assessmentRepository';
import { AppShell, MobileBottomNav, TopAppBar } from './components';
import { installAudioGestureUnlock } from './services/feedback/feedbackService';
import { initializeTheme } from './services/theme/themeService';
import { Dashboard } from './features/home/Dashboard';
import { WelcomePage } from './features/home/WelcomePage';
import { FoundationSectionView } from './features/placeholders/FoundationSectionView';
import { OnboardingWalkthrough } from './components/Walkthrough/OnboardingWalkthrough';
import { getLessonForMission } from './content/lessons/lessonRegistry';
import {
  GrammarTeachingEngine,
  type EnginePhase,
} from './features/grammar-engine';
import type { GrammarLessonDefinition } from './schemas/grammarEngine.schema';

/**
 * Developer-only Character Reference Sheet lazy import.
 * Strictly gated by `import.meta.env.DEV` so Vite tree-shakes and excludes
 * the developer character sheet from the production student build.
 */
const DevCharacterReferenceSheet =
  import.meta.env && import.meta.env.DEV
    ? React.lazy(() =>
        import('./features/characters/CharacterReferenceSheet').then((m) => ({
          default: m.CharacterReferenceSheet,
        })),
      )
    : null;

function isDevCharacterSheetRoute(): boolean {
  if (!(import.meta.env && import.meta.env.DEV) || typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return (
    hash === '#character-sheet' ||
    hash === '#dev-characters' ||
    params.get('dev') === 'characters'
  );
}

interface ActiveLessonState {
  missionId: string;
  phase?: EnginePhase;
}

const VALID_ENGINE_PHASES = new Set<EnginePhase>([
  'story',
  'learn',
  'guided',
  'practice',
  'complete',
  'assess',
]);

const WALKTHROUGH_COMPLETED_STORAGE_KEY = 'grammar_quest_walkthrough_completed';

function normalizeCanonicalMissionId(missionId: string): string {
  return missionId.replace(/^c(?:9|10)-/, 'c9-');
}

function hasCompletedAppTour(): boolean {
  return (
    typeof window !== 'undefined' &&
    localStorage.getItem(WALKTHROUGH_COMPLETED_STORAGE_KEY) === 'true'
  );
}

function parseMissionHash(): ActiveLessonState | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw.startsWith('mission=')) return null;
  const params = new URLSearchParams(raw);
  const rawMissionId = params.get('mission');
  if (!rawMissionId) return null;
  const missionId = normalizeCanonicalMissionId(rawMissionId);
  const rawPhase = params.get('phase') as EnginePhase | null;
  const phase = rawPhase && VALID_ENGINE_PHASES.has(rawPhase) ? rawPhase : undefined;
  return { missionId, phase };
}

function writeMissionHash(
  state: ActiveLessonState | null,
  historyMode: 'push' | 'replace' = 'replace',
): void {
  if (typeof window === 'undefined') return;
  if (!state) {
    if (window.location.hash.startsWith('#mission=')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
    return;
  }
  const params = new URLSearchParams();
  params.set('mission', state.missionId);
  if (state.phase) {
    params.set('phase', state.phase);
  }
  const url = `${window.location.pathname}${window.location.search}#${params.toString()}`;
  if (historyMode === 'push') {
    window.history.pushState(null, '', url);
  } else {
    window.history.replaceState(null, '', url);
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [hasCompletedWalkthrough, setHasCompletedWalkthrough] =
    useState<boolean>(hasCompletedAppTour);
  const [progress, setProgress] = useState<StudentProgressRecord>(() =>
    createDefaultProgress(9),
  );
  const [assessmentAttemptsByMission, setAssessmentAttemptsByMission] = useState<
    Record<string, AssessmentAttemptRecord>
  >({});
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [previewMission, setPreviewMission] =
    useState<PlaceholderMissionSummary | null>(null);
  const [activeLesson, setActiveLesson] = useState<ActiveLessonState | null>(() =>
    isDevCharacterSheetRoute() ? null : parseMissionHash(),
  );
  const [isDevSheetOpen, setIsDevSheetOpen] = useState<boolean>(
    isDevCharacterSheetRoute,
  );
  const [hasStartedLearning, setHasStartedLearning] = useState<boolean>(
    () => isDevCharacterSheetRoute() || Boolean(parseMissionHash()),
  );
  const [isWalkthroughOpen, setIsWalkthroughOpen] = useState<boolean>(false);
  const [isInitialIntro, setIsInitialIntro] = useState<boolean>(true);

  const handleStartLearning = () => {
    setHasStartedLearning(true);
    if (!hasCompletedWalkthrough) {
      setIsInitialIntro(true);
      setIsWalkthroughOpen(true);
    }
  };

  const handleStartTour = () => {
    setHasStartedLearning(true);
    setIsInitialIntro(true);
    setIsWalkthroughOpen(true);
  };

  const handleCompleteTour = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(WALKTHROUGH_COMPLETED_STORAGE_KEY, 'true');
    }
    setHasCompletedWalkthrough(true);
    setIsWalkthroughOpen(false);
    setIsInitialIntro(false);
    handleExitLesson();
    handleNavigate('home');
  };

  const mainScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => installAudioGestureUnlock(), []);
  useEffect(() => {
    initializeTheme();
  }, []);

  useEffect(() => {
    if (!(import.meta.env && import.meta.env.DEV)) return;
    const syncRoute = () => {
      setIsDevSheetOpen(isDevCharacterSheetRoute());
    };
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  useEffect(() => {
    const syncMissionRoute = () => {
      const nextLesson = parseMissionHash();
      setActiveLesson(nextLesson);
      if (nextLesson) {
        setHasStartedLearning(true);
        setPreviewMission(null);
      }
    };
    window.addEventListener('popstate', syncMissionRoute);
    return () => window.removeEventListener('popstate', syncMissionRoute);
  }, []);

  useEffect(() => {
    let isMounted = true;

    loadStudentProgress().then((result) => {
      if (!isMounted) return;
      setProgress(result.progress);
      setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
    });

    loadAllAssessmentAttempts().then((attempts) => {
      if (!isMounted) return;
      const byMission: Record<string, AssessmentAttemptRecord> = {};
      for (const attempt of attempts) {
        byMission[attempt.missionId] = attempt;
      }
      setAssessmentAttemptsByMission(byMission);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const closeDevSheet = () => {
    if (!(import.meta.env && import.meta.env.DEV)) return;
    if (typeof window !== 'undefined' && (window.location.hash || window.location.search)) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search.replace(/[?&]dev=characters/, ''),
      );
    }
    setIsDevSheetOpen(false);
  };

  const handleNavigate = (section: AppSection) => {
    setPreviewMission(null);
    setActiveLesson(null);
    writeMissionHash(null);
    if (isDevSheetOpen) closeDevSheet();
    setActiveSection(section);
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleStartLesson = (
    missionId: string,
    initialPhase?: EnginePhase,
  ) => {
    if (isDevSheetOpen) closeDevSheet();
    setPreviewMission(null);
    const normalizedId = normalizeCanonicalMissionId(missionId);
    const nextState: ActiveLessonState = {
      missionId: normalizedId,
      phase: initialPhase,
    };
    setActiveLesson(nextState);
    writeMissionHash(nextState, 'push');
  };

  const handleOpenWalkthroughLesson = (
    missionId: string,
    phase?: EnginePhase,
  ) => {
    if (isDevSheetOpen) closeDevSheet();
    setPreviewMission(null);
    const normalizedId = normalizeCanonicalMissionId(missionId);
    setActiveLesson({
      missionId: normalizedId,
      phase,
    });
  };

  const handleExitLesson = () => {
    setActiveLesson(null);
    writeMissionHash(null);
  };

  const handleLessonPhaseChange = (nextPhase: EnginePhase) => {
    setActiveLesson((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, phase: nextPhase };
      writeMissionHash(updated);
      return updated;
    });
  };

  const handleAssessmentSubmitted = (attempt: AssessmentAttemptRecord) => {
    setAssessmentAttemptsByMission((prev) => ({
      ...prev,
      [attempt.missionId]: attempt,
    }));
  };

  const handlePreviewMission = (mission: PlaceholderMissionSummary) => {
    if (isDevSheetOpen) closeDevSheet();
    if (mission.status === 'ready') {
      handleStartLesson(mission.id);
      return;
    }
    setPreviewMission(mission);
    setActiveSection('missions');
  };

  const handleSelectClass = async (classLevel: ClassLevel) => {
    const result = await saveSelectedClass(classLevel);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordMissionStarted = async (lesson: GrammarLessonDefinition) => {
    const result = await markMissionStarted(lesson.missionId);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordTeachingCompleted = async (lesson: GrammarLessonDefinition) => {
    const result = await markTeachingCompleted(lesson.missionId);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordPracticeCompleted = async (
    lesson: GrammarLessonDefinition,
    kind: 'guided' | 'independent',
  ) => {
    const result = await markPracticeCompleted(lesson.missionId, kind);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordWordLabStars = async (
    lesson: GrammarLessonDefinition,
    activityId: string,
    stars: 1 | 2 | 3,
  ) => {
    const result = await saveWordLabActivityStars(lesson.missionId, activityId, stars);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordWordLabSolvedIds = async (
    lesson: GrammarLessonDefinition,
    solvedIds: string[],
  ) => {
    const result = await saveWordLabSolvedIds(lesson.missionId, solvedIds);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordIndependentSolvedIds = async (
    lesson: GrammarLessonDefinition,
    solvedIds: string[],
  ) => {
    const result = await saveIndependentSolvedIds(lesson.missionId, solvedIds);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleRecordMissionCompleted = async (lesson: GrammarLessonDefinition) => {
    const result = await markMissionCompleted(lesson.missionId);
    setProgress(result.progress);
    setStorageWarning(result.storageAvailable ? null : result.storageMessage ?? null);
  };

  const handleCompleteLessonPractice = async (lesson: GrammarLessonDefinition) => {
    await handleRecordMissionCompleted(lesson);
    setActiveLesson(null);
    writeMissionHash(null);
    setPreviewMission(null);
    setActiveSection('home');
  };

  const resolvedLesson = activeLesson
    ? getLessonForMission(normalizeCanonicalMissionId(activeLesson.missionId))
    : null;

  return (
    <MotionConfig reducedMotion="user">
      {!hasStartedLearning && !resolvedLesson ? (
        <WelcomePage
          onStartLearning={() => {
            const walkthroughDone =
              typeof window !== 'undefined'
                ? localStorage.getItem('grammar_quest_walkthrough_completed')
                : 'true';
            if (!walkthroughDone) {
              setHasStartedLearning(true);
              setIsInitialIntro(true);
              setIsWalkthroughOpen(true);
            } else {
              setHasStartedLearning(true);
            }
          }}
          onStartTour={() => {
            setHasStartedLearning(true);
            setIsInitialIntro(true);
            setIsWalkthroughOpen(true);
          }}
        />
      ) : resolvedLesson ? (
        <GrammarTeachingEngine
          key={resolvedLesson.missionId}
          lesson={resolvedLesson}
          initialPhase={activeLesson?.phase}
          suppressGuideAutoPopup={isWalkthroughOpen}
          missionProgress={getMissionProgressDetail(progress, resolvedLesson.missionId)}
          assessmentAttempt={
            assessmentAttemptsByMission[resolvedLesson.missionId] ?? null
          }
          onPhaseChange={handleLessonPhaseChange}
          onAssessmentSubmitted={handleAssessmentSubmitted}
          onExit={handleExitLesson}
          onRecordMissionStarted={(lesson) => void handleRecordMissionStarted(lesson)}
          onRecordTeachingCompleted={(lesson) => void handleRecordTeachingCompleted(lesson)}
          onRecordPracticeCompleted={(lesson, kind) =>
            void handleRecordPracticeCompleted(lesson, kind)
          }
          onRecordWordLabStars={(lesson, activityId, stars) =>
            void handleRecordWordLabStars(lesson, activityId, stars)
          }
          onRecordWordLabSolvedIds={(lesson, solvedIds) =>
            void handleRecordWordLabSolvedIds(lesson, solvedIds)
          }
          onRecordIndependentSolvedIds={(lesson, solvedIds) =>
            void handleRecordIndependentSolvedIds(lesson, solvedIds)
          }
          onRecordMissionCompleted={(lesson) => void handleRecordMissionCompleted(lesson)}
          onCompleteLessonPractice={(lesson) => void handleCompleteLessonPractice(lesson)}
        />
      ) : (
        <AppShell
          showScrollHint
          scrollContainerRef={mainScrollRef}
          className={[
            'text-[#333333] dark:text-[#E5E2D9]',
            (activeSection === 'home' ||
              activeSection === 'missions' ||
              activeSection === 'guide' ||
              activeSection === 'progress') &&
            !previewMission
              ? 'bg-[#FBF6EA] dark:bg-[#141A2B]'
              : 'bg-[#FDFCF9] dark:bg-[#111626]',
          ].join(' ')}
          header={
            <TopAppBar
              activeSection={activeSection}
              onNavigate={handleNavigate}
            />
          }
          bottomNav={
            <MobileBottomNav
              activeSection={activeSection}
              onNavigate={handleNavigate}
            />
          }
          utilityMaxWidthClassName="max-w-[1120px]"
          scrollHintAriaLabel={
            activeSection === 'missions' && !previewMission
              ? 'Scroll down to see more lessons'
              : 'Scroll down to see more content'
          }
          scrollHintReturnToTopAriaLabel="Scroll back to top"
          scrollHintMinOverflowPx={24}
          scrollRecheckKey={`${activeSection}-${previewMission?.id ?? 'none'}`}
        >
          <div className="min-h-full flex flex-col">
            <main
              className={[
                'flex-1 w-full max-w-[1120px] mx-auto pb-8 md:pb-12',
                (activeSection === 'home' ||
                  activeSection === 'missions' ||
                  activeSection === 'guide' ||
                  activeSection === 'progress') &&
                !previewMission
                  ? 'px-3.5 sm:px-6 pt-3 sm:pt-6'
                  : 'px-3.5 sm:px-6 pt-4 sm:pt-7',
              ].join(' ')}
            >
              {storageWarning ? (
                <div
                  role="status"
                  className="mb-5 flex items-start gap-2.5 rounded-[14px] bg-[#FEE8E7] dark:bg-[#311A1D] border border-[#F7C2BF] dark:border-[#7F3439] px-4 py-3 text-sm text-[#263A70] dark:text-[#F3EFE4]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 text-[#9E2A25] dark:text-[#FCA5A5] mt-0.5" aria-hidden="true" />
                  <span>{storageWarning}</span>
                </div>
              ) : null}

              {import.meta.env && import.meta.env.DEV && isDevSheetOpen && DevCharacterReferenceSheet ? (
                <Suspense
                  fallback={
                    <div className="py-8 text-sm text-[#4B5C8A] dark:text-[#B4B9CE]">Loading developer sheet…</div>
                  }
                >
                  <DevCharacterReferenceSheet onBack={closeDevSheet} />
                </Suspense>
              ) : activeSection === 'home' ? (
                <Dashboard
                  progress={progress}
                  assessmentAttemptsByMission={assessmentAttemptsByMission}
                  onSelectClass={(classLevel) => void handleSelectClass(classLevel)}
                  onStartLesson={(missionId) => handleStartLesson(missionId)}
                  onPreviewMission={handlePreviewMission}
                  onOpenMissions={() => handleNavigate('missions')}
                />
              ) : (
                <FoundationSectionView
                  section={activeSection}
                  progress={progress}
                  assessmentAttemptsByMission={assessmentAttemptsByMission}
                  previewMission={previewMission}
                  onClearPreview={() => setPreviewMission(null)}
                  onSelectPreview={(mission) => setPreviewMission(mission)}
                  onStartLesson={(missionId) => handleStartLesson(missionId)}
                  onOpenAssessment={(missionId) => handleStartLesson(missionId, 'assess')}
                  onOpenLessons={() => handleNavigate('missions')}
                  onBackHome={() => handleNavigate('home')}
                  onStartTour={handleStartTour}
                />
              )}
            </main>

            <footer className="hidden md:block border-t border-[#E5E2D9] dark:border-[#2E3859] bg-white/70 dark:bg-[#161D31]/90 shrink-0">
              <div className="max-w-[1120px] mx-auto px-6 py-4 flex items-center justify-between text-xs text-[#4B5C8A] dark:text-[#B4B9CE]">
                <span>Grammar Quest — Interactive English Grammar</span>
                <span>Saved on this device • No sign-in required</span>
              </div>
            </footer>
          </div>
        </AppShell>
      )}

      <OnboardingWalkthrough
        isOpen={isWalkthroughOpen}
        isInitialIntro={isInitialIntro}
        onClose={() => setIsWalkthroughOpen(false)}
        onComplete={handleCompleteTour}
        onNavigateSection={handleNavigate}
        onOpenLesson={handleOpenWalkthroughLesson}
      />
    </MotionConfig>
  );
}
