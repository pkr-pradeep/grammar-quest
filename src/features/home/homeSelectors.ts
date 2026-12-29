/**
 * ============================================================================
 * GRAMMAR QUEST — HOME DASHBOARD SELECTORS
 * ============================================================================
 * Pure, deterministic view-model builders for the compact Home dashboard.
 * Computes dynamic progress counts & catalog square states, group tile themes
 * and icons, step completion squares, Up next selection, and Also ready tiles
 * strictly from verified catalog and lesson definitions plus local progress.
 * ============================================================================
 */

import type {
  MissionProgressDetail,
  StudentProgressRecord,
} from '../../schemas/lesson.schema';
import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import {
  CURRICULUM_TOPIC_CATALOG,
  getAllCatalogLessons,
  getAvailableLessons,
  getCanonicalMissionId,
  resolveGroupIconKey,
  resolveGroupTileTheme,
  resolveUnifiedLessonStatus,
  type CatalogLessonSummary,
  type CurriculumGroupIconKey,
  type CurriculumGroupTileTheme,
  type UnifiedLessonStatus,
} from '../../content/curriculumCatalog';
import { getLessonForMission } from '../../content/lessons/lessonRegistry';
import { hasFormalAssessment } from '../../content/assessments/assessmentRegistry';
import { getMissionProgressDetail } from '../../storage/progressRepository';

export type LearningJourneyStageLabel =
  | 'Story'
  | 'Learn'
  | 'Guided'
  | 'Practice'
  | 'Test';

export interface HomeStepProgress {
  current: number;
  total: number;
}

export interface HomeCatalogProgressSquare {
  id: string;
  completed: boolean;
}

export interface HomeLessonCardItem {
  lesson: CatalogLessonSummary;
  status: UnifiedLessonStatus;
  flavourTitle: string | null;
  groupTheme: CurriculumGroupTileTheme;
  groupIconKey: CurriculumGroupIconKey;
  journeySteps: LearningJourneyStageLabel[];
  stepCompletedFlags: boolean[];
  stepsSummaryLabel: string;
  journeySummary: string;
  stepProgress: HomeStepProgress | null;
}

export interface HomeDashboardViewModel {
  totalCatalogCount: number;
  eligibleCount: number;
  completedCount: number;
  completionPercent: number;
  catalogSquares: HomeCatalogProgressSquare[];
  allEligibleCompleted: boolean;
  upNext: HomeLessonCardItem | null;
  alsoReady: HomeLessonCardItem[];
}

export function getOptionalFlavourTitle(lesson: CatalogLessonSummary): string | null {
  const primary = lesson.title.trim();
  const secondary = lesson.lessonTitle?.trim() ?? '';
  if (!secondary || secondary === primary) {
    return null;
  }
  return secondary;
}

export function getLessonJourneySteps(
  lesson: CatalogLessonSummary,
): LearningJourneyStageLabel[] {
  const def = getLessonForMission(lesson.id);
  const steps: LearningJourneyStageLabel[] = [];

  if (def?.storyIntro && def.storyIntro.beats.length > 0) {
    steps.push('Story');
  }
  if (def?.teachingSequence && def.teachingSequence.length > 0) {
    steps.push('Learn');
  }
  if (def?.wordLabActivities && def.wordLabActivities.length > 0) {
    steps.push('Guided');
  }
  if (def?.independentPractice && def.independentPractice.length > 0) {
    steps.push('Practice');
  }
  if (hasFormalAssessment(lesson.id)) {
    steps.push('Test');
  }

  return steps;
}

export function getLessonJourneyStepFlags(
  journeySteps: LearningJourneyStageLabel[],
  detail: MissionProgressDetail,
  assessmentAttempt?: AssessmentAttemptRecord | null,
): boolean[] {
  return journeySteps.map((step) => {
    switch (step) {
      case 'Story':
        return Boolean(
          detail.completed ||
            detail.teachingStagesCompleted ||
            detail.guidedPracticeCompleted ||
            detail.independentPracticeCompleted ||
            (detail.wordLabSolvedIds?.length ?? 0) > 0,
        );
      case 'Learn':
        return Boolean(detail.completed || detail.teachingStagesCompleted);
      case 'Guided':
        return Boolean(detail.completed || detail.guidedPracticeCompleted);
      case 'Practice':
        return Boolean(detail.completed || detail.independentPracticeCompleted);
      case 'Test':
        return assessmentAttempt?.status === 'submitted';
    }
  });
}

export function getLessonStepProgress(
  lesson: CatalogLessonSummary,
  detail: MissionProgressDetail,
): HomeStepProgress | null {
  if (!detail.started || detail.completed) {
    return null;
  }

  const def = getLessonForMission(lesson.id);
  const corePhases: Array<'story' | 'learn' | 'guided' | 'practice'> = [];

  if (def?.storyIntro && def.storyIntro.beats.length > 0) {
    corePhases.push('story');
  }
  if (def?.teachingSequence && def.teachingSequence.length > 0) {
    corePhases.push('learn');
  }
  if (def?.wordLabActivities && def.wordLabActivities.length > 0) {
    corePhases.push('guided');
  }
  if (def?.independentPractice && def.independentPractice.length > 0) {
    corePhases.push('practice');
  }

  if (corePhases.length === 0) {
    return null;
  }

  const findPhaseIndex = (
    preferred: Array<'story' | 'learn' | 'guided' | 'practice'>,
  ): number => {
    for (const candidate of preferred) {
      const idx = corePhases.indexOf(candidate);
      if (idx !== -1) return idx;
    }
    return 0;
  };

  let activeIndex = 0;

  if (detail.independentPracticeCompleted) {
    activeIndex = corePhases.length - 1;
  } else if (detail.guidedPracticeCompleted) {
    activeIndex = findPhaseIndex(['practice', 'guided', 'learn', 'story']);
  } else if ((detail.independentSolvedIds?.length ?? 0) > 0) {
    activeIndex = findPhaseIndex(['practice', 'guided', 'learn', 'story']);
  } else if (
    detail.teachingStagesCompleted ||
    (detail.wordLabSolvedIds?.length ?? 0) > 0 ||
    Object.keys(detail.wordLabStarsByActivityId ?? {}).length > 0
  ) {
    activeIndex = findPhaseIndex(['guided', 'practice', 'learn', 'story']);
  } else {
    activeIndex = 0;
  }

  return {
    current: Math.min(Math.max(1, activeIndex + 1), corePhases.length),
    total: corePhases.length,
  };
}

function parseTimestampMs(iso?: string | null): number {
  if (!iso) return Number.NaN;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : Number.NaN;
}

function resolveGroupVisuals(categoryId: string): {
  groupTheme: CurriculumGroupTileTheme;
  groupIconKey: CurriculumGroupIconKey;
} {
  const idx = CURRICULUM_TOPIC_CATALOG.findIndex((g) => g.id === categoryId);
  const safeIdx = idx >= 0 ? idx : 0;
  const group = CURRICULUM_TOPIC_CATALOG[safeIdx];
  return {
    groupTheme: resolveGroupTileTheme(group, safeIdx),
    groupIconKey: resolveGroupIconKey(group, safeIdx),
  };
}

function buildLessonCardItem(
  lesson: CatalogLessonSummary,
  status: UnifiedLessonStatus,
  detail: MissionProgressDetail,
  assessmentAttempt?: AssessmentAttemptRecord | null,
): HomeLessonCardItem {
  const journeySteps = getLessonJourneySteps(lesson);
  const stepCompletedFlags = getLessonJourneyStepFlags(
    journeySteps,
    detail,
    assessmentAttempt,
  );
  const { groupTheme, groupIconKey } = resolveGroupVisuals(lesson.categoryId);
  const stepWord = journeySteps.length === 1 ? 'step' : 'steps';
  const stepsSummaryLabel =
    journeySteps.length > 0
      ? `${journeySteps.length} ${stepWord}: ${journeySteps.join(', ')}`
      : '';

  return {
    lesson,
    status,
    flavourTitle: getOptionalFlavourTitle(lesson),
    groupTheme,
    groupIconKey,
    journeySteps,
    stepCompletedFlags,
    stepsSummaryLabel,
    journeySummary: journeySteps.join(' · '),
    stepProgress: getLessonStepProgress(lesson, detail),
  };
}

function normalizeProgressForHome(
  progress: StudentProgressRecord,
): StudentProgressRecord {
  const completedSet = new Set(
    (progress.completedMissionIds ?? []).map(getCanonicalMissionId),
  );
  const byId: Record<string, MissionProgressDetail> = {};

  for (const [rawId, detail] of Object.entries(
    progress.missionProgressById ?? {},
  )) {
    const canonicalId = getCanonicalMissionId(rawId);
    const existing = byId[canonicalId];
    if (!existing) {
      byId[canonicalId] = { ...detail, missionId: canonicalId };
    } else {
      const existingMs = parseTimestampMs(existing.updatedAt);
      const nextMs = parseTimestampMs(detail.updatedAt);
      const laterUpdatedAt =
        !Number.isNaN(nextMs) && (Number.isNaN(existingMs) || nextMs >= existingMs)
          ? detail.updatedAt
          : existing.updatedAt;
      byId[canonicalId] = {
        ...existing,
        missionId: canonicalId,
        started: existing.started || detail.started,
        teachingStagesCompleted:
          existing.teachingStagesCompleted || detail.teachingStagesCompleted,
        guidedPracticeCompleted:
          existing.guidedPracticeCompleted || detail.guidedPracticeCompleted,
        independentPracticeCompleted:
          existing.independentPracticeCompleted ||
          detail.independentPracticeCompleted,
        completed: existing.completed || detail.completed,
        wordLabStarsByActivityId: {
          ...(detail.wordLabStarsByActivityId ?? {}),
          ...(existing.wordLabStarsByActivityId ?? {}),
        },
        wordLabSolvedIds: Array.from(
          new Set([
            ...(existing.wordLabSolvedIds ?? []),
            ...(detail.wordLabSolvedIds ?? []),
          ]),
        ),
        independentSolvedIds: Array.from(
          new Set([
            ...(existing.independentSolvedIds ?? []),
            ...(detail.independentSolvedIds ?? []),
          ]),
        ),
        updatedAt: laterUpdatedAt,
      };
    }
  }

  return {
    ...progress,
    activeMissionId: progress.activeMissionId
      ? getCanonicalMissionId(progress.activeMissionId)
      : null,
    completedMissionIds: Array.from(completedSet),
    missionProgressById: byId,
  };
}

export function buildHomeDashboardViewModel(
  rawProgress: StudentProgressRecord,
  assessmentAttemptsByMission: Record<string, AssessmentAttemptRecord> = {},
): HomeDashboardViewModel {
  const progress = normalizeProgressForHome(rawProgress);
  const allCatalogLessons = getAllCatalogLessons();
  const totalCatalogCount = allCatalogLessons.length;

  const catalogSquares: HomeCatalogProgressSquare[] = allCatalogLessons.map((lesson) => ({
    id: lesson.id,
    completed:
      lesson.status === 'ready' &&
      resolveUnifiedLessonStatus(progress, lesson.id) === 'completed',
  }));

  const eligibleLessons = getAvailableLessons();
  const eligibleCount = eligibleLessons.length;

  const entries = eligibleLessons.map((lesson, catalogIndex) => {
    const detail = getMissionProgressDetail(progress, lesson.id);
    const status = resolveUnifiedLessonStatus(progress, lesson.id);
    return {
      lesson,
      detail,
      status,
      catalogIndex,
    };
  });

  const completedCount = entries.filter(
    (entry) => entry.status === 'completed',
  ).length;
  const completionPercent =
    totalCatalogCount > 0 ? Math.round((completedCount / totalCatalogCount) * 100) : 0;
  const allEligibleCompleted =
    eligibleCount > 0 && completedCount === eligibleCount;

  const incompleteEntries = entries.filter(
    (entry) => entry.status !== 'completed',
  );
  const inProgressEntries = incompleteEntries.filter(
    (entry) => entry.status === 'in-progress',
  );

  let upNextEntry: (typeof entries)[number] | null = null;

  if (inProgressEntries.length > 0) {
    const canonicalActiveId = progress.activeMissionId
      ? getCanonicalMissionId(progress.activeMissionId)
      : null;

    const sortedInProgress = [...inProgressEntries].sort((a, b) => {
      const timeA = parseTimestampMs(a.detail.updatedAt);
      const timeB = parseTimestampMs(b.detail.updatedAt);

      if (!Number.isNaN(timeA) && !Number.isNaN(timeB) && timeA !== timeB) {
        return timeB - timeA;
      }
      if (!Number.isNaN(timeB) && Number.isNaN(timeA)) return 1;
      if (!Number.isNaN(timeA) && Number.isNaN(timeB)) return -1;

      const aIsActive = a.lesson.id === canonicalActiveId ? 1 : 0;
      const bIsActive = b.lesson.id === canonicalActiveId ? 1 : 0;
      if (aIsActive !== bIsActive) {
        return bIsActive - aIsActive;
      }

      return a.catalogIndex - b.catalogIndex;
    });

    upNextEntry = sortedInProgress[0];
  } else if (incompleteEntries.length > 0) {
    upNextEntry = incompleteEntries[0];
  }

  const upNext = upNextEntry
    ? buildLessonCardItem(
        upNextEntry.lesson,
        upNextEntry.status,
        upNextEntry.detail,
        assessmentAttemptsByMission[upNextEntry.lesson.id] ?? null,
      )
    : null;

  const alsoReady = incompleteEntries
    .filter((entry) => entry.lesson.id !== upNextEntry?.lesson.id)
    .slice(0, 2)
    .map((entry) =>
      buildLessonCardItem(
        entry.lesson,
        entry.status,
        entry.detail,
        assessmentAttemptsByMission[entry.lesson.id] ?? null,
      ),
    );

  return {
    totalCatalogCount,
    eligibleCount,
    completedCount,
    completionPercent,
    catalogSquares,
    allEligibleCompleted,
    upNext,
    alsoReady,
  };
}
