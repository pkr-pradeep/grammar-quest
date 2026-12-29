/**
 * ============================================================================
 * GRAMMAR QUEST — LESSON CONTENT REGISTRY
 * ============================================================================
 * Loads versioned JSON lesson definitions by mission ID or class level so the
 * Visual Grammar Teaching Engine remains completely independent of lesson data.
 * ============================================================================
 */

import type { ClassLevel } from '../../schemas/lesson.schema';
import type { GrammarLessonDefinition } from '../../schemas/grammarEngine.schema';
import class9SentenceBasics from '../class9/sentenceBasicsLesson.json';
import class10SentenceBasics from '../class10/sentenceBasicsLesson.json';
import class9Tenses from '../class9/tensesLesson.json';
import class10Tenses from '../class10/tensesLesson.json';
import class9SubjectVerbAgreement from '../class9/subjectVerbAgreementLesson.json';
import class10SubjectVerbAgreement from '../class10/subjectVerbAgreementLesson.json';
import class9SentenceTypes from '../class9/sentenceTypesLesson.json';
import class9ActivePassiveVoice from '../class9/activePassiveVoiceLesson.json';
import class9Prepositions from '../class9/prepositionsLesson.json';
import class9Countables from '../class9/countablesLesson.json';
import class9NounPhrases from '../class9/nounPhrasesLesson.json';
import class9NounTypes from '../class9/nounTypesLesson.json';
import class9Determiners from '../class9/determinersLesson.json';
import class9Pronouns from '../class9/pronounsLesson.json';
import class9Conjunctions from '../class9/conjunctionsLesson.json';
import class9SimpleCompoundComplex from '../class9/simpleCompoundComplexLesson.json';
import class9Clauses from '../class9/clausesLesson.json';
import class9Conditionals from '../class9/conditionalsLesson.json';
import class9NegativesInterrogatives from '../class9/negativesInterrogativesLesson.json';
import class9AuxiliariesModals from '../class9/auxiliariesModalsLesson.json';
import class9NonFiniteVerbs from '../class9/nonFiniteVerbsLesson.json';
import class9PhrasalVerbs from '../class9/phrasalVerbsLesson.json';
import { adaptLegacyNounLesson } from './legacyNounLessonAdapter';

const LESSONS_BY_MISSION_ID: Record<string, GrammarLessonDefinition> = {
  'c9-mission-01': class9SentenceBasics as GrammarLessonDefinition,
  'c10-mission-01': class10SentenceBasics as GrammarLessonDefinition,
  'c9-mission-02': class9Tenses as GrammarLessonDefinition,
  'c10-mission-02': class10Tenses as GrammarLessonDefinition,
  'c9-mission-03': class9SubjectVerbAgreement as GrammarLessonDefinition,
  'c10-mission-03': class10SubjectVerbAgreement as GrammarLessonDefinition,
  'c9-mission-04': class9SentenceTypes as GrammarLessonDefinition,
  'c10-mission-04': class9SentenceTypes as GrammarLessonDefinition,
  'c9-mission-05': class9ActivePassiveVoice as GrammarLessonDefinition,
  'c10-mission-05': class9ActivePassiveVoice as GrammarLessonDefinition,
  'c9-mission-06': class9Prepositions as GrammarLessonDefinition,
  'c10-mission-06': class9Prepositions as GrammarLessonDefinition,
  'c9-mission-07': adaptLegacyNounLesson(class9Countables, 'c9-mission-07'),
  'c10-mission-07': adaptLegacyNounLesson(class9Countables, 'c10-mission-07'),
  'c9-mission-08': adaptLegacyNounLesson(class9NounPhrases, 'c9-mission-08'),
  'c10-mission-08': adaptLegacyNounLesson(class9NounPhrases, 'c10-mission-08'),
  'c9-mission-09': adaptLegacyNounLesson(class9NounTypes, 'c9-mission-09'),
  'c10-mission-09': adaptLegacyNounLesson(class9NounTypes, 'c10-mission-09'),
  'c9-mission-10': adaptLegacyNounLesson(class9Determiners, 'c9-mission-10'),
  'c10-mission-10': adaptLegacyNounLesson(class9Determiners, 'c10-mission-10'),
  'c9-mission-11': adaptLegacyNounLesson(class9Pronouns, 'c9-mission-11'),
  'c10-mission-11': adaptLegacyNounLesson(class9Pronouns, 'c10-mission-11'),
  'c9-mission-12': class9Conjunctions as GrammarLessonDefinition,
  'c10-mission-12': class9Conjunctions as GrammarLessonDefinition,
  'c9-mission-13': class9SimpleCompoundComplex as GrammarLessonDefinition,
  'c10-mission-13': class9SimpleCompoundComplex as GrammarLessonDefinition,
  'c9-mission-14': class9Clauses as GrammarLessonDefinition,
  'c10-mission-14': class9Clauses as GrammarLessonDefinition,
  'c9-mission-15': class9Conditionals as GrammarLessonDefinition,
  'c10-mission-15': class9Conditionals as GrammarLessonDefinition,
  'c9-mission-16': class9NegativesInterrogatives as GrammarLessonDefinition,
  'c10-mission-16': class9NegativesInterrogatives as GrammarLessonDefinition,
  'c9-mission-17': class9AuxiliariesModals as GrammarLessonDefinition,
  'c10-mission-17': class9AuxiliariesModals as GrammarLessonDefinition,
  'c9-mission-18': class9NonFiniteVerbs as GrammarLessonDefinition,
  'c10-mission-18': class9NonFiniteVerbs as GrammarLessonDefinition,
  'c9-mission-19': class9PhrasalVerbs as GrammarLessonDefinition,
  'c10-mission-19': class9PhrasalVerbs as GrammarLessonDefinition,
};

export function getLessonForMission(missionId: string): GrammarLessonDefinition | null {
  return LESSONS_BY_MISSION_ID[missionId] ?? null;
}

export function getSentenceBasicsLesson(classLevel: ClassLevel): GrammarLessonDefinition {
  return (classLevel === 10
    ? class10SentenceBasics
    : class9SentenceBasics) as GrammarLessonDefinition;
}

export function getTensesLesson(classLevel: ClassLevel): GrammarLessonDefinition {
  return (classLevel === 10 ? class10Tenses : class9Tenses) as GrammarLessonDefinition;
}

export function getSubjectVerbAgreementLesson(
  classLevel: ClassLevel,
): GrammarLessonDefinition {
  return (classLevel === 10
    ? class10SubjectVerbAgreement
    : class9SubjectVerbAgreement) as GrammarLessonDefinition;
}

export function hasInteractiveLesson(missionId: string): boolean {
  return Boolean(LESSONS_BY_MISSION_ID[missionId]);
}
