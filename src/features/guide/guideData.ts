/**
 * ============================================================================
 * GRAMMAR QUEST — GRAMMAR GUIDE DATA & VISUAL HELPERS
 * ============================================================================
 * Structured, contrast-verified reference data for the Guide tab:
 *  - 8 Parts of Speech with accessible >= 4.5:1 tile colours & tints
 *  - Swipeable Quick Rules mapped to shared curriculum group themes & icons
 *  - 23-term Glossary with deterministic Term-of-the-Day, search & A-Z index
 * ============================================================================
 */

import {
  CURRICULUM_TOPIC_CATALOG,
  getCategoryIdForMissionId,
  resolveGroupIconKey,
  resolveGroupTileTheme,
  type CurriculumGroupIconKey,
  type CurriculumGroupTileTheme,
} from '../../content/curriculumCatalog';

export interface PartOfSpeechEntry {
  name: string;
  /** Accessible >= 4.5:1 colour against #FFFFFF */
  color: string;
  tint: string;
  darkTint: string;
  /** Accessible >= 4.5:1 colour against dark surface (#111626 / darkTint) */
  darkHighlight: string;
  job: string;
  sentence: string;
  key: string;
}

export interface QuickRuleEntry {
  tag: string;
  rule: string;
  example: string;
  lessonId: string;
}

export interface GlossaryTermEntry {
  term: string;
  definition: string;
  example: string;
  lessonId: string;
}

export const PARTS_OF_SPEECH: PartOfSpeechEntry[] = [
  {
    name: 'Noun',
    color: '#2F5FC9',
    tint: '#E3ECFC',
    darkTint: '#192647',
    darkHighlight: '#93C5FD',
    job: 'Names a person, place, thing or idea.',
    sentence: 'The parrot sat on a branch.',
    key: 'parrot',
  },
  {
    name: 'Pronoun',
    color: '#B82D62',
    tint: '#FCE4EC',
    darkTint: '#361828',
    darkHighlight: '#F9A8D4',
    job: 'Stands in for a noun.',
    sentence: 'She waved at Arjun.',
    key: 'She',
  },
  {
    name: 'Verb',
    color: '#137A4B',
    tint: '#DFF5E8',
    darkTint: '#132E23',
    darkHighlight: '#6EE7B7',
    job: 'Shows an action or a state.',
    sentence: 'Mira reads every night.',
    key: 'reads',
  },
  {
    name: 'Adjective',
    color: '#8A6500',
    tint: '#FFF1C9',
    darkTint: '#332711',
    darkHighlight: '#FCD34D',
    job: 'Describes a noun.',
    sentence: 'A clever robot helped us.',
    key: 'clever',
  },
  {
    name: 'Adverb',
    color: '#B94D16',
    tint: '#FDE9DC',
    darkTint: '#361E14',
    darkHighlight: '#FDBA74',
    job: 'Tells how, when or where.',
    sentence: 'Gyan speaks softly.',
    key: 'softly',
  },
  {
    name: 'Preposition',
    color: '#5B43C2',
    tint: '#ECE6FB',
    darkTint: '#251D44',
    darkHighlight: '#C4B5FD',
    job: 'Links a noun to the rest of the sentence.',
    sentence: 'The book is on the table.',
    key: 'on',
  },
  {
    name: 'Conjunction',
    color: '#0F7F76',
    tint: '#DDF3EE',
    darkTint: '#122E2D',
    darkHighlight: '#5EEAD4',
    job: 'Joins words, phrases or clauses.',
    sentence: 'Tea and snacks are ready.',
    key: 'and',
  },
  {
    name: 'Interjection',
    color: '#C94A3A',
    tint: '#FBE3DF',
    darkTint: '#371B1A',
    darkHighlight: '#FCA5A5',
    job: 'Shows a sudden feeling.',
    sentence: 'Wow, that works!',
    key: 'Wow',
  },
];

export const QUICK_RULES: QuickRuleEntry[] = [
  {
    tag: 'AGREEMENT',
    rule: 'A singular subject takes a singular verb. Find the head word first.',
    example: 'The box of pens is on the table.',
    lessonId: 'c9-mission-03',
  },
  {
    tag: 'SENTENCE PARTS',
    rule: 'The subject names who or what. The predicate says what is said about it.',
    example: 'The school team | won the match.',
    lessonId: 'c9-mission-01',
  },
  {
    tag: 'CLAUSES',
    rule: 'A clause has a subject and a finite verb. A phrase does not.',
    example: 'When it rained, we stayed in.',
    lessonId: 'c9-mission-04',
  },
  {
    tag: 'VOICE',
    rule: 'Passive voice uses a form of be plus a past participle.',
    example: 'The window was broken by the ball.',
    lessonId: 'c9-mission-05',
  },
];

const RAW_GLOSSARY_TERMS: ReadonlyArray<[string, string, string, string]> = [
  ['Agreement', 'Matching a verb to its subject in number and person.', 'The box of pens is on the table.', 'c9-mission-03'],
  ['Auxiliary verb', 'A helping verb used with a main verb.', 'Mira has finished her work.', 'c9-mission-17'],
  ['Case', 'The form of a noun or pronoun showing its role.', 'She gave him a book.', 'c9-mission-07'],
  ['Clause', 'A group of words with a subject and a finite verb.', 'When it rained, we stayed in.', 'c9-mission-04'],
  ['Conjunction', 'A word that joins words, phrases or clauses.', 'Tea and snacks are ready.', 'c9-mission-12'],
  ['Countable noun', 'A noun that can be counted as individual units.', 'Three apples were on the plate.', 'c9-mission-08'],
  ['Determiner', 'A word that introduces or specifies a noun.', 'Those books belong to Mira.', 'c9-mission-09'],
  ['Finite verb', 'A verb form marked for tense and linked to a subject.', 'The birds sing at dawn.', 'c9-mission-04'],
  ['Gerund', 'A V-ing verb form functioning as a noun.', 'Reading improves our vocabulary.', 'c9-mission-18'],
  ['Head word', 'The central word that determines a phrase’s role.', 'A box of pens is missing.', 'c9-mission-03'],
  ['Infinitive', 'The base V1 verb form used with or without to.', 'He wants to join the science club.', 'c9-mission-18'],
  ['Modal verb', 'A special auxiliary showing ability, duty or possibility that never takes -s.', 'Students must wear helmets on the road.', 'c9-mission-17'],
  ['Modifier', 'A word or phrase that adds detail to another element.', 'The bright star appeared.', 'c9-mission-10'],
  ['Non-finite verb', 'A verb form (infinitive, gerund or participle) that stays frozen when subject or tense changes.', 'Walking to school builds stamina.', 'c9-mission-18'],
  ['Object', 'A sentence element affected by or related to a verb.', 'Ravi opened the window.', 'c9-mission-04'],
  ['Participle', 'A verb form that can function in a verb phrase or modifier.', 'The broken window was repaired.', 'c9-mission-18'],
  ['Phrasal verb', 'A verb paired with a particle whose combined meaning differs from the plain verb.', 'Rain forced them to put off the match.', 'c9-mission-19'],
  ['Phrase', 'A group of words functioning together without a finite verb.', 'The book on the table is mine.', 'c9-mission-04'],
  ['Predicate', 'The part of a clause that says something about its subject.', 'The children played outside.', 'c9-mission-01'],
  ['Preposition', 'A word that links a noun or pronoun to another element.', 'The book is on the table.', 'c9-mission-06'],
  ['Subject', 'The person or thing a clause is about.', 'Mira reads every night.', 'c9-mission-01'],
  ['Tense', 'The verb form that locates an action or state in time.', 'They visited the museum.', 'c9-mission-02'],
  ['Voice', 'The verb form showing whether the subject acts or is acted upon.', 'The ball broke the window.', 'c9-mission-05'],
];

export const GLOSSARY_TERMS: GlossaryTermEntry[] = RAW_GLOSSARY_TERMS.map(
  ([term, definition, example, lessonId]) => ({
    term,
    definition,
    example,
    lessonId,
  }),
);

export function resolveLessonGroupVisuals(missionId: string): {
  theme: CurriculumGroupTileTheme;
  iconKey: CurriculumGroupIconKey;
} {
  const categoryId = getCategoryIdForMissionId(missionId);
  const idx = categoryId
    ? CURRICULUM_TOPIC_CATALOG.findIndex((group) => group.id === categoryId)
    : 0;
  const safeIdx = idx >= 0 ? idx : 0;
  const group = CURRICULUM_TOPIC_CATALOG[safeIdx];
  return {
    theme: resolveGroupTileTheme(group, safeIdx),
    iconKey: resolveGroupIconKey(group, safeIdx),
  };
}

export function searchGlossaryTerms(query: string): GlossaryTermEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  return GLOSSARY_TERMS.filter(
    (item) =>
      item.term.toLowerCase().includes(normalized) ||
      item.definition.toLowerCase().includes(normalized),
  ).sort(
    (a, b) =>
      Number(!a.term.toLowerCase().startsWith(normalized)) -
      Number(!b.term.toLowerCase().startsWith(normalized)),
  );
}
