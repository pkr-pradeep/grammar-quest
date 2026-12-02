import type {
  CategoriseActivity,
  GrammarLessonDefinition,
  IndependentPracticeItem,
  StorySceneVariant,
  TeachingStep,
} from '../../schemas/grammarEngine.schema';

interface LegacyTeachingStep {
  stepNumber: number;
  title: string;
  subtitle: string;
  teachingNotes: string[];
  targetSentenceId: string;
  interactiveKind: string;
  instruction: string;
}

interface LegacyCategoriseActivity {
  activityId: string;
  title: string;
  instruction: string;
  activityKind: string;
  completeFeedback?: string;
  incorrectFeedback?: string;
  items: {
    id: string;
    text: string;
    correctCategory: string;
    explanation: string;
  }[];
}

interface LegacyPracticeQuestion {
  id: string;
  questionText: string;
  sentenceId?: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  explanation: string;
}

interface LegacyNounLesson
  extends Omit<
    GrammarLessonDefinition,
    'teachingSequence' | 'wordLabActivities' | 'independentPractice' | 'completionSummary'
  > {
  teachingSequence: LegacyTeachingStep[];
  wordLabActivities: LegacyCategoriseActivity[];
  independentPractice?: {
    title: string;
    instructions: string;
    sentenceId?: string;
    questions: LegacyPracticeQuestion[];
  };
  missionCompletion: {
    headline: string;
    celebrationMessage: string;
    rewardLabel: string;
    sceneVariant?: StorySceneVariant;
  };
}

function toTeachingStep(
  lesson: LegacyNounLesson,
  step: LegacyTeachingStep,
): TeachingStep {
  const sentence =
    lesson.sentences.find((item) => item.id === step.targetSentenceId) ?? lesson.sentences[0];
  const quotedTarget = /['“](.+?)['”]/.exec(step.instruction)?.[1]?.toLowerCase();
  const focusTokenIds = quotedTarget
    ? sentence.tokens
        .filter((token) => token.text.toLowerCase() === quotedTarget)
        .map((token) => token.id)
    : [];
  const isExploration = focusTokenIds.length === 0;

  return {
    id: `${lesson.lessonId}-step-${step.stepNumber}`,
    stepNumber: step.stepNumber,
    type: isExploration ? 'explain-meaning' : 'interact-explore',
    visualMode: isExploration ? 'free-explore' : 'headword-spotlight',
    title: step.title,
    badgeLabel: `Step ${step.stepNumber}`,
    shortPrompt: isExploration
      ? `Explore the example: ${step.subtitle}`
      : step.instruction,
    explanation: step.teachingNotes.join(' '),
    characterId: lesson.situationBrief.characterId,
    characterExpression: lesson.situationBrief.characterExpression,
    sentenceId: sentence.id,
    focusTokenIds,
    allowFreeExplore: isExploration,
    provenance: lesson.sourceReferences[0]?.provenance ?? 'original-practice',
    sourceRefIds: lesson.sourceReferences.map((source) => source.id),
  };
}

function toCategoriseActivity(
  lesson: LegacyNounLesson,
  activity: LegacyCategoriseActivity,
): CategoriseActivity {
  const categoryIds = [...new Set(activity.items.map((item) => item.correctCategory))];
  return {
    id: activity.activityId,
    kind: 'categorise',
    tabLabel: 'A. Sort',
    title: activity.title,
    instruction: activity.instruction,
    promptText: activity.instruction,
    categories: categoryIds.map((id) => ({
      id,
      label: id.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
      helperText: `Place each item that is a ${id.replace(/-/g, ' ')} here.`,
    })),
    items: activity.items,
    completeFeedback:
      activity.completeFeedback ??
      `Great work. You sorted the ${lesson.topic.toLowerCase()} correctly.`,
    incorrectFeedback:
      activity.incorrectFeedback ??
      'Review each item and the rule that identifies its category.',
    provenance: lesson.sourceReferences[0]?.provenance ?? 'original-practice',
    sourceRefIds: lesson.sourceReferences.map((source) => source.id),
  };
}

function toPracticeItems(
  lesson: LegacyNounLesson,
): IndependentPracticeItem[] {
  const practice = lesson.independentPractice;
  if (!practice) return [];
  return practice.questions.map((question) => {
    const sentence =
      lesson.sentences.find((item) => item.id === question.sentenceId) ??
      lesson.sentences.find((item) => item.id === practice.sentenceId) ??
      lesson.sentences[0];
    const subjectTokenIds =
      sentence.groups.find((group) => group.role === 'subject')?.tokenIds ?? [];
    const predicateTokenIds =
      sentence.groups.find((group) => group.role === 'predicate')?.tokenIds ?? [];

    return {
      id: question.id,
      mode: 'choice-diagnose',
      cueLevel: 'gentle',
      speakerCharacterId: lesson.situationBrief.characterId,
      title: practice.title,
      instruction: practice.instructions,
      sentence,
      subjectTokenIds,
      predicateTokenIds,
      imperativeQuestion: question.questionText,
      imperativeOptions: question.options,
      successFeedback:
        question.options.find((option) => option.isCorrect)?.feedback ?? question.explanation,
      hint: question.explanation,
      provenance: 'original-practice',
      sourceRefIds: lesson.sourceReferences.map((source) => source.id),
    };
  });
}

export function adaptLegacyNounLesson(
  source: unknown,
  requestedMissionId: string,
): GrammarLessonDefinition {
  const lesson = source as LegacyNounLesson;
  const classLevel: GrammarLessonDefinition['classLevel'] = requestedMissionId.startsWith('c10-')
    ? 10
    : 9;

  return {
    ...lesson,
    lessonId: `${requestedMissionId}-lesson`,
    missionId: requestedMissionId,
    classLevel,
    teachingSequence: lesson.teachingSequence.map((step) => toTeachingStep(lesson, step)),
    wordLabActivities: lesson.wordLabActivities.map((activity) =>
      toCategoriseActivity(lesson, activity),
    ),
    independentPractice: toPracticeItems(lesson),
    completionSummary: {
      sceneVariant: lesson.missionCompletion.sceneVariant,
      headline: lesson.missionCompletion.headline,
      celebrationMessage: lesson.missionCompletion.celebrationMessage,
      learnedPoints: lesson.learningObjectives.grammarOutcomes,
      repairedMessages: lesson.sentences.map((sentence) => sentence.rawText),
      rewardLabel: lesson.missionCompletion.rewardLabel,
    },
  };
}
