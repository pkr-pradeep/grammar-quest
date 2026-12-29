/**
 * ============================================================================
 * GRAMMAR QUEST — PROGRESS SCREEN SELECTORS
 * ============================================================================
 * Deterministic view-model builders for the Progress tab:
 *  - Computes overall completion percentage & SVG ring dash values
 *  - Computes per-group mini-floor tile metrics (lit state, ready/completed
 *    counts, themes, icons) from CURRICULUM_TOPIC_CATALOG
 *  - Computes Hero "Continue where you left off" item (respecting group filter)
 *  - Computes status counts & lesson rows across In progress / Not started /
 *    Completed with 5-step (Story, Learn, Guided, Practice, Test) flags and
 *    assessment readiness/attempt status
 * ============================================================================
 */

import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import type {
  MissionProgressDetail,
  StudentProgressRecord,
} from '../../schemas/lesson.schema';
import {
  CURRICULUM_TOPIC_CATALOG,
  getAvailableLessons,
  getCanonicalMissionId,
  resolveGroupIconKey,
  resolveGroupTileTheme,
  resolveUnifiedLessonStatus,
  type CatalogLessonSummary,
  type CurriculumCategoryGroup,
  type CurriculumGroupIconKey,
  type CurriculumGroupTileTheme,
  type UnifiedLessonStatus,
} from '../../content/curriculumCatalog';
import { hasFormalAssessment } from '../../content/assessments/assessmentRegistry';
import {
  getLessonJourneyStepFlags,
  getLessonJourneySteps,
  getLessonStepProgress,
  type HomeStepProgress,
  type LearningJourneyStageLabel,
} from '../home/homeSelectors';
import { getMissionProgressDetail } from '../../storage/progressRepository';

export type ProgressGroupFilter = 'all' | string;

export interface ProgressGroupMiniTile {
  group: CurriculumCategoryGroup;
  shortLabel: string;
  theme: CurriculumGroupTileTheme;
  iconKey: CurriculumGroupIconKey;
  readyCount: number;
  inProgressCount: number;
  completedCount: number;
  /** True once at least one lesson in the group has been started or completed */
  isLit: boolean;
  /** True when all ready lessons in the group are completed */
  isGroupCompleted: boolean;
}

export interface ProgressLessonEntry {
  lesson: CatalogLessonSummary;
  status: UnifiedLessonStatus;
  detail: MissionProgressDetail;
  groupTheme: CurriculumGroupTileTheme;
  groupIconKey: CurriculumGroupIconKey;
  journeySteps: LearningJourneyStageLabel[];
  stepCompletedFlags: boolean[];
  coreStageFlags: [boolean, boolean, boolean];
  stepProgress: HomeStepProgress | null;
  nextStepLabel: string;
  hasTest: boolean;
  assessmentAttempt: AssessmentAttemptRecord | null;
  isTestUnlocked: boolean;
}

export interface ProgressViewModel {
  totalReadyCount: number;
  completedCount: number;
  inProgressCount: number;
  notStartedCount: number;
  completionPercent: number;
  ringCircumference: number;
  ringFilledLength: number;
  groupTiles: ProgressGroupMiniTile[];
  selectedGroup: ProgressGroupMiniTile | null;
  overviewHint: string;
  heroEntry: ProgressLessonEntry | null;
  statusCounts: Record<UnifiedLessonStatus, number>;
  entriesByStatus: Record<UnifiedLessonStatus, ProgressLessonEntry[]>;
}

const GROUP_SHORT_LABELS: Record<string, string> = {
  'cat-sentence-clauses': 'Sentences',
  'cat-verbs-agreement': 'Verbs',
  'cat-nouns-modifiers': 'Nouns',
  'cat-connectors': 'Links',
  'cat-voice-speech': 'Voice',
};

const CORE_STAGE_LABELS = ['Learn', 'Guided', 'Practice'] as const;

function resolveNextStepLabel(
  status: UnifiedLessonStatus,
  coreStageFlags: [boolean, boolean, boolean],
): string {
  if (status === 'completed') return 'Completed';
  if (status === 'not-started') return 'Not started';

  const nextIdx = coreStageFlags.findIndex((done) => !done);
  const label = CORE_STAGE_LABELS[nextIdx >= 0 ? nextIdx : 2];
  return `${label} is next`;
}

function parseUpdatedAtMs(iso?: string | null): number {
  if (!iso) return Number.NaN;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : Number.NaN;
}

export function buildProgressViewModel(
  progress: StudentProgressRecord,
  assessmentAttemptsByMission: Record<string, AssessmentAttemptRecord> = {},
  groupFilter: ProgressGroupFilter = 'all',
): ProgressViewModel {
  const readyLessons = getAvailableLessons();
  const groupMetaById = new Map<
    string,
    { theme: CurriculumGroupTileTheme; iconKey: CurriculumGroupIconKey }
  >();

  CURRICULUM_TOPIC_CATALOG.forEach((group, index) => {
    groupMetaById.set(group.id, {
      theme: resolveGroupTileTheme(group, index),
      iconKey: resolveGroupIconKey(group, index),
    });
  });

  const allEntries: ProgressLessonEntry[] = readyLessons.map((lesson) => {
    const canonicalId = getCanonicalMissionId(lesson.id);
    const status = resolveUnifiedLessonStatus(progress, canonicalId);
    const detail = getMissionProgressDetail(progress, canonicalId);
    const meta = groupMetaById.get(lesson.categoryId) ?? {
      theme: resolveGroupTileTheme(CURRICULUM_TOPIC_CATALOG[0], 0),
      iconKey: resolveGroupIconKey(CURRICULUM_TOPIC_CATALOG[0], 0),
    };
    const journeySteps = getLessonJourneySteps(lesson);
    const attempt =
      assessmentAttemptsByMission[canonicalId] ??
      assessmentAttemptsByMission[lesson.id] ??
      null;
    const stepCompletedFlags = getLessonJourneyStepFlags(
      journeySteps,
      detail,
      attempt,
    );
    const stepProgress = getLessonStepProgress(lesson, detail);
    const hasTest = hasFormalAssessment(canonicalId);
    const isSubmitted =
      attempt?.status === 'submitted' &&
      attempt.score !== null &&
      attempt.percentage !== null;
    const isTestUnlocked = Boolean(
      hasTest && (status === 'completed' || isSubmitted),
    );

    const coreStageFlags: [boolean, boolean, boolean] = [
      Boolean(status === 'completed' || detail.teachingStagesCompleted),
      Boolean(status === 'completed' || detail.guidedPracticeCompleted),
      Boolean(status === 'completed' || detail.independentPracticeCompleted),
    ];

    return {
      lesson,
      status,
      detail,
      groupTheme: meta.theme,
      groupIconKey: meta.iconKey,
      journeySteps,
      stepCompletedFlags,
      coreStageFlags,
      stepProgress,
      nextStepLabel: resolveNextStepLabel(status, coreStageFlags),
      hasTest,
      assessmentAttempt: attempt,
      isTestUnlocked,
    };
  });

  const totalReadyCount = allEntries.length;
  const completedCount = allEntries.filter(
    (entry) => entry.status === 'completed',
  ).length;
  const inProgressCount = allEntries.filter(
    (entry) => entry.status === 'in-progress',
  ).length;
  const notStartedCount = allEntries.filter(
    (entry) => entry.status === 'not-started',
  ).length;
  const completionPercent =
    totalReadyCount > 0
      ? Math.round((completedCount / totalReadyCount) * 100)
      : 0;

  const ringRadius = 26;
  const ringCircumference = Number((2 * Math.PI * ringRadius).toFixed(2));
  const ringFilledLength = Number(
    (
      ringCircumference *
      (totalReadyCount > 0 ? completedCount / totalReadyCount : 0)
    ).toFixed(2),
  );

  const groupTiles: ProgressGroupMiniTile[] = CURRICULUM_TOPIC_CATALOG.map(
    (group, index) => {
      const groupEntries = allEntries.filter(
        (entry) => entry.lesson.categoryId === group.id,
      );
      const readyCount = groupEntries.length;
      const doneInGroup = groupEntries.filter(
        (entry) => entry.status === 'completed',
      ).length;
      const activeInGroup = groupEntries.filter(
        (entry) => entry.status === 'in-progress',
      ).length;
      const meta = groupMetaById.get(group.id) ?? {
        theme: resolveGroupTileTheme(group, index),
        iconKey: resolveGroupIconKey(group, index),
      };

      return {
        group,
        shortLabel:
          GROUP_SHORT_LABELS[group.id] ?? group.title.split(' ')[0] ?? 'Group',
        theme: meta.theme,
        iconKey: meta.iconKey,
        readyCount,
        inProgressCount: activeInGroup,
        completedCount: doneInGroup,
        isLit: doneInGroup > 0 || activeInGroup > 0,
        isGroupCompleted: readyCount > 0 && doneInGroup === readyCount,
      };
    },
  );

  const selectedGroup =
    groupFilter !== 'all'
      ? groupTiles.find((tile) => tile.group.id === groupFilter) ?? null
      : null;

  const filteredEntries = selectedGroup
    ? allEntries.filter(
        (entry) => entry.lesson.categoryId === selectedGroup.group.id,
      )
    : allEntries;

  const entriesByStatus: Record<UnifiedLessonStatus, ProgressLessonEntry[]> = {
    'in-progress': filteredEntries.filter(
      (entry) => entry.status === 'in-progress',
    ),
    'not-started': filteredEntries.filter(
      (entry) => entry.status === 'not-started',
    ),
    completed: filteredEntries.filter((entry) => entry.status === 'completed'),
  };

  const statusCounts: Record<UnifiedLessonStatus, number> = {
    'in-progress': entriesByStatus['in-progress'].length,
    'not-started': entriesByStatus['not-started'].length,
    completed: entriesByStatus.completed.length,
  };

  const canonicalActiveId = progress.activeMissionId
    ? getCanonicalMissionId(progress.activeMissionId)
    : null;

  const sortedInProgress = [...entriesByStatus['in-progress']].sort((a, b) => {
    const timeA = parseUpdatedAtMs(a.detail.updatedAt);
    const timeB = parseUpdatedAtMs(b.detail.updatedAt);
    if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
      return timeB - timeA;
    }
    const aIsActive = a.lesson.id === canonicalActiveId ? 1 : 0;
    const bIsActive = b.lesson.id === canonicalActiveId ? 1 : 0;
    return bIsActive - aIsActive;
  });

  const heroEntry =
    sortedInProgress[0] ?? entriesByStatus['not-started'][0] ?? null;

  const overviewHint = selectedGroup
    ? `${selectedGroup.group.title}: ${selectedGroup.completedCount}/${selectedGroup.readyCount} done · Tap tile to show all`
    : totalReadyCount > 0 && completedCount === totalReadyCount
      ? 'Every ready tile is lit! Revisit any lesson or test.'
      : inProgressCount > 0
        ? `${inProgressCount} in progress · ${notStartedCount} ready to start`
        : 'Pick a lesson below to light up your first tile.';

  return {
    totalReadyCount,
    completedCount,
    inProgressCount,
    notStartedCount,
    completionPercent,
    ringCircumference,
    ringFilledLength,
    groupTiles,
    selectedGroup,
    overviewHint,
    heroEntry,
    statusCounts,
    entriesByStatus,
  };
}
