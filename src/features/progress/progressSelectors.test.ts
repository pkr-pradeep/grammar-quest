import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURRICULUM_TOPIC_CATALOG,
  getAvailableLessons,
  getCanonicalMissionId,
} from '../../content/curriculumCatalog';
import { createDefaultProgress } from '../../storage/progressRepository';
import { buildProgressViewModel } from './progressSelectors';

test('Progress overview totals, SVG ring dash math, and 5 group mini-tiles align with ready catalog', () => {
  const progress = createDefaultProgress(9);
  const vm = buildProgressViewModel(progress);
  const expectedReadyCount = getAvailableLessons().length;

  assert.equal(vm.totalReadyCount, expectedReadyCount);
  assert.equal(vm.completedCount, 0);
  assert.equal(vm.inProgressCount, 0);
  assert.equal(vm.notStartedCount, expectedReadyCount);
  assert.equal(
    vm.statusCounts['in-progress'] +
      vm.statusCounts['not-started'] +
      vm.statusCounts.completed,
    vm.totalReadyCount,
  );
  assert.equal(vm.completionPercent, 0);
  assert.equal(vm.ringFilledLength, 0);
  assert.equal(vm.groupTiles.length, CURRICULUM_TOPIC_CATALOG.length);
  assert.ok(vm.groupTiles.every((tile) => !tile.isLit && !tile.isGroupCompleted));
});

test('Group mini-tiles light up on progress, filter lesson rows & hero, and unlock assessments', () => {
  const progress = createDefaultProgress(10);
  const firstGroupReadyIds = CURRICULUM_TOPIC_CATALOG[0].topics
    .map((t) => t.missionIdByClass?.[9] ?? t.missionIdByClass?.[10])
    .filter((id): id is string => Boolean(id))
    .map(getCanonicalMissionId);

  // Complete all lessons in Group 1 so Group 1 is 100% lit/completed, and start first lesson in Group 2
  progress.completedMissionIds = [...firstGroupReadyIds];
  progress.activeMissionId = 'c9-mission-02';
  progress.missionProgressById = {
    'c9-mission-02': {
      missionId: 'c9-mission-02',
      started: true,
      teachingStagesCompleted: true,
      guidedPracticeCompleted: false,
      independentPracticeCompleted: false,
      completed: false,
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: null,
      updatedAt: '2026-01-01T00:10:00.000Z',
    },
  };

  const vmAll = buildProgressViewModel(progress, {
    'c9-mission-01': {
      id: 'c9-mission-01',
      attemptId: 'attempt-1',
      assessmentId: 'assessment-c9-mission-01',
      missionId: 'c9-mission-01',
      classLevel: 10,
      topic: 'Subject and Predicate',
      selectedAnswers: {},
      currentQuestionIndex: 10,
      status: 'submitted',
      score: 10,
      totalQuestions: 10,
      percentage: 100,
      correctCount: 10,
      incorrectCount: 0,
      unansweredCount: 0,
      submittedAt: '2026-01-01T00:05:00.000Z',
      updatedAt: '2026-01-01T00:05:00.000Z',
      revisionRecommendations: [],
    },
  });

  assert.equal(vmAll.groupTiles[0].isLit, true);
  assert.equal(vmAll.groupTiles[0].isGroupCompleted, true);
  assert.equal(vmAll.groupTiles[1].isLit, true);
  assert.equal(vmAll.groupTiles[1].isGroupCompleted, false);
  assert.equal(vmAll.groupTiles[2].isLit, false);
  assert.equal(vmAll.heroEntry?.lesson.id, 'c9-mission-02');
  assert.deepEqual(vmAll.heroEntry?.coreStageFlags, [true, false, false]);
  assert.equal(vmAll.heroEntry?.nextStepLabel, 'Guided is next');
  assert.ok(vmAll.ringFilledLength > 0);

  const completedMission1 = vmAll.entriesByStatus.completed.find(
    (e) => e.lesson.id === 'c9-mission-01',
  );
  assert.equal(completedMission1?.isTestUnlocked, true);
  assert.equal(completedMission1?.assessmentAttempt?.score, 10);

  // Filter by Group 1 -> all done, hero is null, statusCounts sum only Group 1
  const vmGroup1 = buildProgressViewModel(progress, {}, 'cat-sentence-clauses');
  assert.equal(vmGroup1.selectedGroup?.group.id, 'cat-sentence-clauses');
  assert.equal(vmGroup1.statusCounts.completed, firstGroupReadyIds.length);
  assert.equal(vmGroup1.statusCounts['in-progress'], 0);
  assert.equal(vmGroup1.statusCounts['not-started'], 0);
  assert.equal(vmGroup1.heroEntry, null);
});
