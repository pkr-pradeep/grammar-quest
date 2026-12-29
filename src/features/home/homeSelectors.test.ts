import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURRICULUM_TOPIC_CATALOG,
  getAllCatalogLessons,
} from '../../content/curriculumCatalog';
import { createDefaultProgress } from '../../storage/progressRepository';
import { buildHomeDashboardViewModel } from './homeSelectors';

test('Home totalCatalogCount and catalogSquares match exact shared catalog total', () => {
  const progress = createDefaultProgress(9);
  const vm = buildHomeDashboardViewModel(progress);

  const expectedTotal = CURRICULUM_TOPIC_CATALOG.reduce(
    (sum, group) => sum + group.topics.length,
    0,
  );
  assert.equal(expectedTotal, getAllCatalogLessons().length);
  assert.equal(vm.totalCatalogCount, expectedTotal);
  assert.equal(vm.catalogSquares.length, expectedTotal);
  assert.equal(vm.completedCount, 0);
  assert.equal(vm.catalogSquares.filter((sq) => sq.completed).length, 0);
});

test('UP NEXT lesson resolves shared group colour theme, icon, 5-step summary, and 0 filled step squares when not started', () => {
  const progress = createDefaultProgress(9);
  const vm = buildHomeDashboardViewModel(progress);

  assert.ok(vm.upNext, 'expected an UP NEXT lesson');
  assert.equal(vm.upNext.lesson.id, 'c9-mission-01');
  assert.equal(vm.upNext.lesson.title, 'Subject and Predicate');
  assert.equal(vm.upNext.flavourTitle, 'Repair the Broken Message');
  assert.equal(vm.upNext.stepsSummaryLabel, '5 steps: Story, Learn, Guided, Practice, Test');
  assert.deepEqual(vm.upNext.journeySteps, ['Story', 'Learn', 'Guided', 'Practice', 'Test']);
  assert.deepEqual(vm.upNext.stepCompletedFlags, [false, false, false, false, false]);
  assert.equal(vm.upNext.groupTheme.bg, '#F6B93B');
  assert.equal(vm.upNext.groupTheme.isLightBg, true);
  assert.equal(vm.upNext.groupIconKey, 'blocks');
});

test('UP NEXT step squares fill incrementally as stages complete and switches to Verbs teal when c9-mission-01 is finished', () => {
  const inProgress = createDefaultProgress(10);
  inProgress.activeMissionId = 'c9-mission-01';
  inProgress.missionProgressById = {
    'c9-mission-01': {
      missionId: 'c9-mission-01',
      started: true,
      teachingStagesCompleted: true,
      guidedPracticeCompleted: true,
      independentPracticeCompleted: false,
      completed: false,
      startedAt: '2026-01-01T00:00:00.000Z',
      completedAt: null,
      updatedAt: '2026-01-01T00:05:00.000Z',
    },
  };

  const vmPartial = buildHomeDashboardViewModel(inProgress, {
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
      score: 9,
      totalQuestions: 10,
      percentage: 90,
      correctCount: 9,
      incorrectCount: 1,
      unansweredCount: 0,
      submittedAt: '2026-01-01T00:06:00.000Z',
      updatedAt: '2026-01-01T00:06:00.000Z',
      revisionRecommendations: [],
    },
  });

  assert.equal(vmPartial.upNext?.status, 'in-progress');
  // Story, Learn, Guided completed; Practice not completed; Test submitted
  assert.deepEqual(vmPartial.upNext?.stepCompletedFlags, [true, true, true, false, true]);

  // Now mark the first group's 6 lessons complete so UP NEXT moves to Verbs, Time & Agreement (#0F7F76 teal)
  const completedFirstGroup = createDefaultProgress(9);
  completedFirstGroup.completedMissionIds = CURRICULUM_TOPIC_CATALOG[0].topics
    .map((t) => t.missionIdByClass?.[9] ?? t.missionIdByClass?.[10])
    .filter((id): id is string => Boolean(id));

  const vmNextGroup = buildHomeDashboardViewModel(completedFirstGroup);
  assert.equal(vmNextGroup.completedCount, 6);
  assert.equal(vmNextGroup.catalogSquares.filter((sq) => sq.completed).length, 6);
  assert.equal(vmNextGroup.upNext?.lesson.categoryId, 'cat-verbs-agreement');
  assert.equal(vmNextGroup.upNext?.groupTheme.bg, '#0F7F76');
  assert.equal(vmNextGroup.upNext?.groupTheme.isLightBg, false);
  assert.equal(vmNextGroup.upNext?.groupIconKey, 'clock');
});

test('Also ready caps at 2 incomplete lessons excluding UP NEXT', () => {
  const progress = createDefaultProgress(9);
  const vm = buildHomeDashboardViewModel(progress);

  assert.equal(vm.alsoReady.length, 2);
  assert.ok(vm.alsoReady.every((item) => item.lesson.id !== vm.upNext?.lesson.id));
});
