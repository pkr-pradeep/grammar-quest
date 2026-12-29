/**
 * ============================================================================
 * GRAMMAR QUEST â€” STUDENT SECTION VIEWS (LESSONS EXPLORER, GUIDE, MY PROGRESS)
 * ============================================================================
 * Renders:
 *  - Lessons section -> Structured TopicExplorer (all 22 grammar lessons)
 *  - Guide section -> Core concept summaries & direct lesson launch
 *  - Progress section -> Dynamic locally-saved progress & gated Test actions
 * ============================================================================
 */

import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  BarChart3,
  ClipboardCheck,
  Clock,
  MessageSquareText,
  PlayCircle,
  ShieldCheck,
  Check,
  Search,
  Shuffle,
  List,
  ChevronRight,
  X,
} from 'lucide-react';
import type {
  AppSection,
  PlaceholderMissionSummary,
  StudentProgressRecord,
} from '../../schemas/lesson.schema';
import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import {
  getAvailableLessons,
  resolveUnifiedLessonStatus,
  type UnifiedLessonStatus,
} from '../../content/curriculumCatalog';
import { getLessonForMission } from '../../content/lessons/lessonRegistry';
import { getMissionProgressDetail } from '../../storage/progressRepository';
import {
  Badge,
  Button,
  Card,
  Character,
  MissionIllustration,
  Progress,
} from '../../components';
import { TopicExplorer } from '../missions/TopicExplorer';
import { FeedbackPreferences } from '../preferences/FeedbackPreferences';
import { FeedbackFormModal } from './FeedbackFormModal';
import { useFeedbackPreferences } from '../../hooks/useFeedbackPreferences';
import { updateFeedbackPreferences } from '../../services/feedback/feedbackService';

const guideStyle = document.createElement('style');
guideStyle.textContent = '.guide-quick-rules{scrollbar-width:none}.guide-quick-rules::-webkit-scrollbar{display:none}';
if (typeof document !== 'undefined' && !document.getElementById('guide-quick-rules-style')) { guideStyle.id = 'guide-quick-rules-style'; document.head.appendChild(guideStyle); }

const PARTS_OF_SPEECH = [
  { name: 'Noun', color: '#3E6FD9', tint: '#E3ECFC', job: 'Names a person, place, thing or idea.', sentence: 'The parrot sat on a branch.', key: 'parrot' },
  { name: 'Pronoun', color: '#D6457A', tint: '#FCE4EC', job: 'Stands in for a noun.', sentence: 'She waved at Arjun.', key: 'She' },
  { name: 'Verb', color: '#1E9A5E', tint: '#DFF5E8', job: 'Shows an action or a state.', sentence: 'Mira reads every night.', key: 'reads' },
  { name: 'Adjective', color: '#8A6500', tint: '#FFF1C9', job: 'Describes a noun.', sentence: 'A clever robot helped us.', key: 'clever' },
  { name: 'Adverb', color: '#B94D16', tint: '#FDE9DC', job: 'Tells how, when or where.', sentence: 'Gyan speaks softly.', key: 'softly' },
  { name: 'Preposition', color: '#7B5BD6', tint: '#ECE6FB', job: 'Links a noun to the rest of the sentence.', sentence: 'The book is on the table.', key: 'on' },
  { name: 'Conjunction', color: '#0F7F76', tint: '#DDF3EE', job: 'Joins words, phrases or clauses.', sentence: 'Tea and snacks are ready.', key: 'and' },
  { name: 'Interjection', color: '#C94A3A', tint: '#FBE3DF', job: 'Shows a sudden feeling.', sentence: 'Wow, that works!', key: 'Wow' },
];

const GLOSSARY_TERMS = [
  ['Agreement','Matching a verb to its subject in number and person.','The box of pens is on the table.','c9-mission-03'],
  ['Auxiliary verb','A helping verb used with a main verb.','Mira has finished her work.','c9-mission-17'],
  ['Case','The form of a noun or pronoun showing its role.','She gave him a book.','c9-mission-07'],
  ['Clause','A group of words with a subject and a finite verb.','When it rained, we stayed in.','c9-mission-04'],
  ['Conjunction','A word that joins words, phrases or clauses.','Tea and snacks are ready.','c9-mission-12'],
  ['Countable noun','A noun that can be counted as individual units.','Three apples were on the plate.','c9-mission-08'],
  ['Determiner','A word that introduces or specifies a noun.','Those books belong to Mira.','c9-mission-09'],
  ['Finite verb','A verb form marked for tense and linked to a subject.','The birds sing at dawn.','c9-mission-04'],
  ['Gerund','A V-ing verb form functioning as a noun.','Reading improves our vocabulary.','c9-mission-18'],
  ['Head word','The central word that determines a phraseâ€™s role.','A box of pens is missing.','c9-mission-03'],
  ['Infinitive','The base V1 verb form used with or without to.','He wants to join the science club.','c9-mission-18'],
  ['Modal verb','A special auxiliary showing ability, duty or possibility that never takes -s.','Students must wear helmets on the road.','c9-mission-17'],
  ['Modifier','A word or phrase that adds detail to another element.','The bright star appeared.','c9-mission-10'],
  ['Non-finite verb','A verb form (infinitive, gerund or participle) that stays frozen when subject or tense changes.','Walking to school builds stamina.','c9-mission-18'],
  ['Object','A sentence element affected by or related to a verb.','Ravi opened the window.','c9-mission-04'],
  ['Participle','A verb form that can function in a verb phrase or modifier.','The broken window was repaired.','c9-mission-18'],
  ['Phrasal verb','A verb paired with a particle whose combined meaning differs from the plain verb.','Rain forced them to put off the match.','c9-mission-19'],
  ['Phrase','A group of words functioning together without a finite verb.','The book on the table is mine.','c9-mission-04'],
  ['Predicate','The part of a clause that says something about its subject.','The children played outside.','c9-mission-01'],
  ['Preposition','A word that links a noun or pronoun to another element.','The book is on the table.','c9-mission-06'],
  ['Subject','The person or thing a clause is about.','Mira reads every night.','c9-mission-01'],
  ['Tense','The verb form that locates an action or state in time.','They visited the museum.','c9-mission-02'],
  ['Voice','The verb form showing whether the subject acts or is acted upon.','The ball broke the window.','c9-mission-05'],
].map(([term, definition, example, lessonId]) => ({ term, definition, example, lessonId }));

const QUICK_RULES = [
  { tag: 'AGREEMENT', rule: 'A singular subject takes a singular verb. Find the head word first.', example: 'The box of pens is on the table.', lessonId: 'c9-mission-03' },
  { tag: 'SENTENCE PARTS', rule: 'The subject names who or what. The predicate says what is said about it.', example: 'The school team | won the match.', lessonId: 'c9-mission-01' },
  { tag: 'CLAUSES', rule: 'A clause has a subject and a finite verb. A phrase does not.', example: 'When it rained, we stayed in.', lessonId: 'c9-mission-04' },
  { tag: 'VOICE', rule: 'Passive voice uses a form of be plus a past participle.', example: 'The window was broken by the ball.', lessonId: 'c9-mission-05' },
];

const GUIDE_CONCEPT_NOTES: Record<string, string> = {
  'c9-mission-01':
    'The Subject names who or what the sentence is about. The Predicate tells what is said about the Subject and contains the finite verb.',
  'c9-mission-04':
    'Sentence purpose determines sentence type and word order. A finite verb separates a Clause from a Phrase, and predicates follow core S-V-O-C-A clause patterns.',
  'c9-mission-02':
    'Time (Past, Present, Future) and Tense work together to show when an action happens and whether it is habitual, ongoing, or completed.',
  'c9-mission-03':
    'A finite verb agrees with the true Subject head-word in Number and Person, ignoring intervening phrases.',
  'c9-mission-05':
    'Active Voice puts the doer in Subject position; Passive Voice promotes the receiver using matching be + Past Participle (V-en / V3).',
  'c9-mission-06':
    'Prepositions bridge nouns and pronouns to show time, place, direction, and meansâ€”with context shaping every choice.',
  'c9-mission-12':
    'Conjunctions join words, phrases, or clausesâ€”using coordinating links for equal parts and subordinators for cause, time, condition, or contrast.',
  'c9-mission-13':
    'Count finite verbs and linkers to distinguish 1-clause Simple sentences, equal-clause Compound sentences, and Main + Dependent Complex sentences.',
  'c9-mission-14':
    'Subordinate clauses act as Nouns (Subject/Object slots), Relative Adjectives (defining vs comma-wrapped non-defining), or Adverbs (time, reason, purpose, concession).',
  'c9-mission-15':
    'Conditionals pair an if/unless Condition Clause with a matching Result Clause across Zero (fact), First (real future), Second (imaginary), and Third (unreal past) levels.',
  'c9-mission-16':
    'Negatives and questions balance helping verbs cleanly, invert auxiliaries before Subjects (except Subject Wh-questions), match question tags, and preserve meaning in transformations.',
  'c9-mission-17':
    'Primary auxiliaries (be, have, do) change for tense and subject agreement, while pure modals (can, must, should, may) keep one invariant form plus bare V1 without stacking.',
  'c9-mission-18':
    'Non-finite verbs (to-infinitives, bare infinitives, gerunds, and participles) stay frozen when subject or tense changes, acting as nouns, adjectives, or modifiers.',
  'c9-mission-19':
    'Phrasal verbs combine a verb with an adverbial or prepositional particle into a single idiomatic meaning; separable phrasals always place object pronouns before the particle.',
};

function GuideSections({ selectedPart, onSelectPart, glossaryQuery, onGlossaryQuery, selectedTerm, onSelectTerm, isGlossaryOpen, onGlossaryOpen, glossaryLetter, onGlossaryLetter, searchRef, browseRef, closeRef, progress, onStartLesson }: any) {
  const dayIndex = Math.floor(Date.now() / 86400000) % GLOSSARY_TERMS.length;
  const term = selectedTerm ?? GLOSSARY_TERMS[dayIndex];
  const query = glossaryQuery.trim().toLowerCase();
  const matches = query ? GLOSSARY_TERMS.filter((item) => item.term.toLowerCase().includes(query) || item.definition.toLowerCase().includes(query)).sort((a,b) => Number(!a.term.toLowerCase().startsWith(query))-Number(!b.term.toLowerCase().startsWith(query))) : [];
  const letters = ['All', ...Array.from(new Set(GLOSSARY_TERMS.map((item) => item.term[0].toUpperCase()))).sort()];
  const byLetter = GLOSSARY_TERMS.filter((item) => glossaryLetter === 'All' || item.term[0].toUpperCase() === glossaryLetter).sort((a,b) => a.term.localeCompare(b.term));
  const startedIds = new Set(GLOSSARY_TERMS.filter((item) => getMissionProgressDetail(progress, item.lessonId).started).map((item) => item.lessonId));
  const loadTerm = (item: (typeof GLOSSARY_TERMS)[number]) => { onSelectTerm(item); onGlossaryQuery(''); };
  React.useEffect(() => { if (isGlossaryOpen) closeRef.current?.focus(); }, [isGlossaryOpen, closeRef]);
  React.useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && isGlossaryOpen) { onGlossaryOpen(false); browseRef.current?.focus(); } }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [isGlossaryOpen, onGlossaryOpen, browseRef]);
  const sectionTitle = (title: string, hint?: string) => <div className="flex items-baseline justify-between"><h2 className="font-heading text-lg font-bold text-[#263A70]">{title}</h2>{hint && <span className="text-xs text-[#4B5C8A]">{hint}</span>}</div>;
  return <div className="space-y-5">
    <section className="space-y-2">{sectionTitle('Parts of speech','Tap one')}<div className="grid grid-cols-4 gap-2">{PARTS_OF_SPEECH.map((part) => <button key={part.name} type="button" aria-pressed={selectedPart.name===part.name} onClick={()=>onSelectPart(part)} style={{backgroundColor:part.tint,borderColor:selectedPart.name===part.name?part.color:'transparent'}} className="flex min-h-[58px] items-center justify-center rounded-[14px] border-2 px-1 text-center text-[11.5px] font-extrabold text-[#263A70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263A70]"><span>{part.name}</span></button>)}</div><div className="space-y-2 rounded-2xl p-3" style={{backgroundColor:selectedPart.tint}}><span className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{backgroundColor:selectedPart.color}}>{selectedPart.name}</span><p className="text-sm font-semibold text-[#263A70]">{selectedPart.job}</p><p className="rounded-xl bg-white p-3 text-sm text-[#333333]">{selectedPart.sentence.split(selectedPart.key).map((piece: string,i: number,arr: string[])=><React.Fragment key={i}>{piece}{i<arr.length-1&&<strong className="border-b-2 px-0.5 font-extrabold" style={{backgroundColor:selectedPart.tint,color:selectedPart.color,borderColor:selectedPart.color}}>{selectedPart.key}</strong>}</React.Fragment>)}</p></div></section>
    <section className="space-y-2">{sectionTitle('Quick rules','Swipe')}<div className="guide-quick-rules -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2">{QUICK_RULES.map((rule)=><article key={rule.tag} className="w-[250px] shrink-0 snap-start rounded-[18px] border border-[#E5E2D9] bg-white p-3.5"><p className="text-[11px] font-extrabold tracking-wider text-[#7B5BD6]">{rule.tag}</p><p className="mt-1 text-[14.5px] font-extrabold text-[#263A70]">{rule.rule}</p><p className="mt-2 rounded-xl bg-[#FFF4D6] p-2 text-[13px] text-[#333333]">{rule.example}</p><button className="mt-2 text-left text-xs font-semibold text-[#4B5C8A] underline" onClick={()=>onStartLesson(rule.lessonId)}>From: {getAvailableLessons().find((lesson)=>lesson.id===rule.lessonId)?.title ?? 'Lesson'}</button></article>)}</div></section>
    <section className="space-y-2">{sectionTitle('Glossary',`${GLOSSARY_TERMS.length} terms`)}<label className="flex h-[46px] items-center gap-2 rounded-2xl border border-[#E5E2D9] bg-white px-3"><Search className="h-4 w-4 text-[#4B5C8A]"/><input ref={searchRef} aria-label="Search glossary terms" value={glossaryQuery} onChange={(e)=>onGlossaryQuery(e.target.value)} placeholder="Look up a term, e.g. clause" className="min-w-0 flex-1 bg-transparent text-sm outline-none"/></label>{query ? <div role="list" className="space-y-1">{matches.slice(0,4).map((item)=><button role="listitem" key={item.term} onClick={()=>loadTerm(item)} className="block min-h-11 w-full rounded-xl bg-white px-3 py-2 text-left"><b className="text-sm text-[#263A70]">{item.term}</b><span className="block truncate text-xs text-[#4B5C8A]">{item.definition}</span></button>)}{matches.length>4&&<button onClick={()=>{onGlossaryOpen(true);onGlossaryLetter('All')}} className="min-h-11 text-sm font-bold text-[#263A70]">See all {matches.length} matches in A → Z</button>}{!matches.length&&<p className="p-3 text-sm text-[#4B5C8A]">No term matches â€œ{glossaryQuery}â€. Try a shorter word, or browse A → Z.</p>}</div>:<><article aria-live="polite" className="space-y-2 rounded-[20px] bg-[#ECE6FB] p-3.5"><div className="flex items-center justify-between"><p className="text-[11px] font-extrabold tracking-wider text-[#5B43C2]">{selectedTerm?'TERM':'TERM OF THE DAY'}</p><button disabled={GLOSSARY_TERMS.length<2} onClick={()=>onSelectTerm(GLOSSARY_TERMS[(GLOSSARY_TERMS.indexOf(term)+1)%GLOSSARY_TERMS.length])} className="flex min-h-9 items-center gap-1 rounded-full bg-white px-3 text-xs font-bold disabled:opacity-50"><Shuffle className="h-3.5 w-3.5"/>Another</button></div><h3 className="text-[22px] font-extrabold text-[#263A70]">{term.term}</h3><p className="text-sm text-[#333333]">{term.definition}</p><p className="rounded-xl bg-white p-2 text-sm text-[#333333]">{term.example}</p><button onClick={()=>onStartLesson(term.lessonId)} className="text-xs text-[#4B5C8A] underline">Used in {getAvailableLessons().find((lesson)=>lesson.id===term.lessonId)?.title ?? 'a lesson'}</button></article>{startedIds.size>0&&<div><p className="mb-1 text-[11px] font-extrabold tracking-wide text-[#6B6557]">FROM YOUR LESSONS</p><div className="flex gap-2 overflow-x-auto">{GLOSSARY_TERMS.filter((item)=>startedIds.has(item.lessonId)).map((item)=><button key={item.term} onClick={()=>loadTerm(item)} className={`min-h-9 shrink-0 rounded-full border px-3 text-xs font-bold ${term.term===item.term?'border-[#5B43C2] bg-[#ECE6FB]':'border-[#E5E2D9] bg-white'}`}>{item.term}</button>)}</div></div>}<button ref={browseRef} onClick={()=>{onGlossaryOpen(true);onGlossaryLetter('All')}} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#E5E2D9] bg-white font-bold text-[#263A70]"><List className="h-4 w-4"/>Browse A → Z</button></>}</section>
    {isGlossaryOpen&&<div className="fixed inset-0 z-[100] flex items-end bg-black/40" onMouseDown={(e)=>{if(e.target===e.currentTarget){onGlossaryOpen(false);browseRef.current?.focus();}}}><section role="dialog" aria-modal="true" aria-label="Glossary A → Z" className="h-[86dvh] w-full overflow-y-auto rounded-t-3xl bg-[#FDFCF9] p-4"><div className="flex items-center justify-between"><div><h2 className="text-xl font-bold text-[#263A70]">Glossary A → Z</h2><p className="text-xs text-[#4B5C8A]">{GLOSSARY_TERMS.length} terms</p></div><button ref={closeRef} aria-label="Close glossary" onClick={()=>{onGlossaryOpen(false);browseRef.current?.focus();}} className="h-11 w-11 rounded-full bg-white text-[#263A70]"><X className="mx-auto h-5 w-5" aria-hidden="true"/></button></div><div role="tablist" aria-label="Filter glossary by letter" className="mt-3 flex gap-1 overflow-x-auto">{letters.map((letter)=><button role="tab" aria-selected={glossaryLetter===letter} key={letter} onClick={()=>onGlossaryLetter(letter)} className={`min-h-11 min-w-11 rounded-full px-2 text-xs font-bold ${glossaryLetter===letter?'bg-[#263A70] text-white':'bg-white text-[#263A70]'}`}>{letter}</button>)}</div><div className="mt-3">{byLetter.map((item,index)=><div key={item.term}>{(index===0||byLetter[index-1].term[0].toUpperCase()!==item.term[0].toUpperCase())&&<h3 className="py-2 text-[13px] font-extrabold text-[#5B43C2]">{item.term[0].toUpperCase()}</h3>}<button onClick={()=>{loadTerm(item);onGlossaryOpen(false);browseRef.current?.focus();}} className="w-full border-b border-[#E5E2D9] py-2 text-left"><b className="block text-[14.5px] text-[#263A70]">{item.term}</b><span className="block truncate text-[12.5px] text-[#4B5C8A]">{item.definition}</span></button></div>)}</div></section></div>}
  </div>;
}

function getPrimaryActionText(status: UnifiedLessonStatus): string {
  if (status === 'completed') return 'Review';
  if (status === 'in-progress') return 'Continue';
  return 'Start';
}

interface FoundationSectionViewProps {
  section: Exclude<AppSection, 'home'>;
  progress: StudentProgressRecord;
  assessmentAttemptsByMission?: Record<string, AssessmentAttemptRecord>;
  previewMission: PlaceholderMissionSummary | null;
  onClearPreview: () => void;
  onSelectPreview: (mission: PlaceholderMissionSummary) => void;
  onStartLesson: (missionId: string) => void;
  onOpenAssessment?: (missionId: string) => void;
  onBackHome: () => void;
  onStartTour?: () => void;
}

export const FoundationSectionView: React.FC<FoundationSectionViewProps> = ({
  section,
  progress,
  assessmentAttemptsByMission = {},
  previewMission,
  onClearPreview,
  onSelectPreview,
  onStartLesson,
  onOpenAssessment,
  onBackHome,
  onStartTour,
}) => {
  const [isFeedbackOpen, setIsFeedbackOpen] = React.useState(false);
  const [selectedPart, setSelectedPart] = React.useState(PARTS_OF_SPEECH[0]);
  const [glossaryQuery, setGlossaryQuery] = React.useState('');
  const [selectedTerm, setSelectedTerm] = React.useState<(typeof GLOSSARY_TERMS)[number] | null>(null);
  const [isGlossaryOpen, setIsGlossaryOpen] = React.useState(false);
  const [glossaryLetter, setGlossaryLetter] = React.useState('All');
  const glossarySearchRef = React.useRef<HTMLInputElement>(null);
  const browseButtonRef = React.useRef<HTMLButtonElement>(null);
  const glossaryCloseRef = React.useRef<HTMLButtonElement>(null);
  const settings = useFeedbackPreferences();
  const [progressTab, setProgressTab] = React.useState<UnifiedLessonStatus>('in-progress');
  const progressListRef = React.useRef<HTMLDivElement>(null);
  const availableLessons = getAvailableLessons();
  const completedCount = availableLessons.filter(
    (lesson) => resolveUnifiedLessonStatus(progress, lesson.id) === 'completed',
  ).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {!(section === 'missions' && !previewMission) ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onClearPreview();
              onBackHome();
            }}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Back to Home
          </Button>
        </div>
      ) : null}

      {/* Upcoming Preview Fallback (if directly navigated) */}
      {previewMission ? (
        <Card surface="cream" padding="md" elevated className="sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[16px] bg-white border border-[#F2DFB6] flex items-center justify-center shrink-0">
              <MissionIllustration
                kind={previewMission.iconKind}
                className="w-12 h-12 sm:w-14 sm:h-14"
              />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">Coming soon</Badge>
                {previewMission.estimatedMinutes ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5C8A] tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Estimated time: {previewMission.estimatedMinutes} min
                  </span>
                ) : null}
              </div>
              <h1 className="font-heading text-xl sm:text-2xl font-semibold text-[#263A70]">
                {previewMission.title}
              </h1>
              <p className="text-sm font-medium text-[#A15C00]">
                {previewMission.topicLabel}
              </p>
            </div>
          </div>

          <Card surface="white" padding="md" className="space-y-2">
            <p className="text-sm sm:text-base text-[#333333]">
              {previewMission.shortDescription}
            </p>
            <p className="text-sm text-[#4B5C8A]">
              This lesson is not available yet. Please check back soon.
            </p>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button variant="navy" onClick={() => onClearPreview()}>
              Back to Lessons
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Lessons Page */}
      {section === 'missions' && !previewMission ? (
        <TopicExplorer
          completedMissionIds={progress.completedMissionIds}
          progress={progress}
          assessmentAttemptsByMission={assessmentAttemptsByMission}
          onStartMissionLesson={(missionId) => onStartLesson(missionId)}
          onOpenAssessment={onOpenAssessment}
          onPreviewMission={onSelectPreview}
        />
      ) : null}

      {/* Grammar Guide Page */}
      {section === 'guide' && !previewMission ? (
        <div className="space-y-4">
          <h1 className="font-heading text-2xl font-bold text-[#263A70]">Guide</h1>
          <p className="-mt-4 text-sm text-[#4B5C8A]">Your grammar toolkit. Look things up fast, any time.</p>
          <GuideSections
            selectedPart={selectedPart} onSelectPart={setSelectedPart}
            glossaryQuery={glossaryQuery} onGlossaryQuery={setGlossaryQuery}
            selectedTerm={selectedTerm} onSelectTerm={setSelectedTerm}
            isGlossaryOpen={isGlossaryOpen} onGlossaryOpen={setIsGlossaryOpen}
            glossaryLetter={glossaryLetter} onGlossaryLetter={setGlossaryLetter}
            searchRef={glossarySearchRef} browseRef={browseButtonRef} closeRef={glossaryCloseRef}
            progress={progress} onStartLesson={onStartLesson}
          />
          <div className="rounded-[18px] border border-[#E5E2D9] bg-white px-4">
            <h2 className="pt-2 text-base font-extrabold text-[#263A70]">Help &amp; settings</h2>
            <button className="flex min-h-[52px] w-full items-center justify-between text-left text-sm font-semibold text-[#263A70]" onClick={onStartTour} data-tour="replay-tour-btn"><span>App tour with Śukaji</span><ChevronRight className="h-4 w-4"/></button>
            <button className="flex min-h-[52px] w-full items-center justify-between border-t border-[#E5E2D9] text-left text-sm font-semibold text-[#263A70]" onClick={() => setIsFeedbackOpen(true)}><span>Send feedback</span><ChevronRight className="h-4 w-4"/></button>
            {(['soundEnabled','hapticsEnabled'] as const).map((key) => { const label = key === 'soundEnabled' ? 'Sound effects' : 'Haptic feedback'; const checked = settings[key]; return <label key={key} className="flex min-h-[52px] cursor-pointer items-center justify-between border-t border-[#E5E2D9] text-sm font-semibold text-[#263A70]">{label}<span className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 ${checked?'bg-[#0F7F76]':'bg-[#B9B9B9]'}`}><input role="switch" aria-label={label} aria-checked={checked} type="checkbox" checked={checked} onChange={(event) => updateFeedbackPreferences({ [key]: event.currentTarget.checked })} className="peer sr-only"/><span aria-hidden="true" className={`h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200 ${checked?'translate-x-5':'translate-x-0'}`}/></span></label>; })}
          </div>
          <FeedbackFormModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
          {/* Legacy Guide lesson list removed. */}
          {false && <div className="flex flex-col gap-3">
            {availableLessons.map((lesson) => {
              const status = resolveUnifiedLessonStatus(progress, lesson.id);
              const badgeTone =
                status === 'completed'
                  ? 'turquoise'
                  : status === 'in-progress'
                    ? 'sunshine'
                    : 'neutral';
              const badgeText =
                status === 'completed'
                  ? 'Completed'
                  : status === 'in-progress'
                    ? 'In progress'
                    : 'Not started';
              const actionText = getPrimaryActionText(status);

              return (
                <Card key={lesson.id} surface="white" padding="md" className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#9C4F08]">
                      {lesson.categoryTitle}
                    </span>
                    <Badge tone={badgeTone}>{badgeText}</Badge>
                  </div>
                  <h2 className="font-heading text-base sm:text-lg font-semibold text-[#263A70]">
                    {lesson.title}
                  </h2>
                  <p className="text-sm text-[#4B5C8A]">
                    {GUIDE_CONCEPT_NOTES[lesson.id] ?? lesson.conceptSummary}
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<PlayCircle className="w-4 h-4" />}
                      onClick={() => onStartLesson(lesson.id)}
                    >
                      {actionText}
                    </Button>
                    {lesson.estimatedMinutes ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6B6557] tabular-nums">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Estimated time: {lesson.estimatedMinutes} min</span>
                      </span>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>}
        </div>
      ) : null}

      {/* My Progress Page */}
      {section === 'progress' && !previewMission ? (() => {
        const states = availableLessons.map((lesson) => ({ lesson, status: resolveUnifiedLessonStatus(progress, lesson.id), detail: getMissionProgressDetail(progress, lesson.id) }));
        const counts = { 'in-progress': states.filter((x) => x.status === 'in-progress').length, 'not-started': states.filter((x) => x.status === 'not-started').length, completed: states.filter((x) => x.status === 'completed').length };
        const done = counts.completed;
        const inProgress = states.filter((x) => x.status === 'in-progress');
        const notStarted = states.filter((x) => x.status === 'not-started');
        const hero = inProgress[0] ?? notStarted[0];
        const selected = states.filter((x) => x.status === progressTab);
        const tab = (status: UnifiedLessonStatus, label: string) => <button key={status} role="tab" aria-selected={progressTab === status} onClick={() => { setProgressTab(status); progressListRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }} className={`min-h-11 flex-1 rounded-xl px-1 py-1 transition-colors ${progressTab === status ? 'bg-white shadow-sm' : ''}`}><span className="block text-[15px] font-extrabold text-[#1B2559]">{counts[status]}</span><span className="block text-xs font-bold text-[#6B6557]">{label}</span></button>;
        return <div className="space-y-3 text-[#1B2559]">
          <header><h1 className="text-[26px] font-extrabold leading-tight">Progress</h1><p className="text-[13.5px] text-[#6B6557]">Your lessons, saved on this device</p></header>
          <section className="flex items-center gap-4 rounded-[20px] border-[1.5px] border-[#E9E1CB] bg-[#FFFDF6] p-3.5" aria-label="Overall progress">
            <div className="relative grid h-16 w-16 shrink-0 place-items-center"><svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90"><circle cx="32" cy="32" r="26" fill="none" stroke="#EFE7D0" strokeWidth="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="#F6B93B" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${2*Math.PI*26}`} strokeDashoffset={`${2*Math.PI*26*(1-done/Math.max(1,availableLessons.length))}`}/></svg><span className="text-[15px] font-extrabold">{done}/{availableLessons.length}</span></div><div><p className="text-base font-extrabold">{done} of {availableLessons.length} lessons completed</p><p className="text-[13px] text-[#6B6557]">{done === 0 ? `${inProgress.length} in progress. Finish Practice to complete a lesson.` : `${inProgress.length} in progress, ${notStarted.length} not started.`}</p></div>
          </section>
          {hero ? <section className="animate-[progressFade_.4s_ease-out] rounded-[22px] bg-[#1B2559] px-4 py-3.5 text-white"><p className="text-[11px] font-extrabold tracking-[.08em] text-[#F6B93B]">CONTINUE WHERE YOU LEFT OFF</p><h2 className="mt-1 text-lg font-extrabold">{hero.lesson.title}</h2><p className="text-[12.5px] text-white/75">{hero.lesson.categoryTitle} Â· {hero.lesson.estimatedMinutes ?? 0} min</p><div className="mt-2 flex items-center justify-between gap-2"><span className="text-xs">{hero.status === 'in-progress' ? 'Learn is next' : 'Not started'}</span><button onClick={() => onStartLesson(hero.lesson.id)} className="min-h-11 rounded-full bg-[#F6B93B] px-5 text-[15px] font-extrabold text-[#1B2559] motion-safe:animate-pulse">{hero.status === 'in-progress' ? 'Continue' : 'Start'}</button></div></section> : null}
          <div role="tablist" aria-label="Lesson status" className="flex gap-1 rounded-2xl bg-[#F1E9D2] p-1">{tab('in-progress','In progress')}{tab('not-started','Not started')}{tab('completed','Completed')}</div>
          <section ref={progressListRef} role="region" aria-label={`${progressTab} lessons`} className="space-y-2 scroll-mt-2">
            {selected.length ? selected.map(({lesson,status,detail}, index) => { const stageDone=[detail.teachingStagesCompleted,detail.guidedPracticeCompleted,detail.independentPracticeCompleted]; const next=stageDone.findIndex((x)=>!x); const stageLabel=status==='completed'?'Completed':status==='not-started'?'Not started':`${['Learn','Guided','Practice'][Math.max(0,next)]} is next`; const aria=getPrimaryActionText(status); return <button key={lesson.id} aria-label={`${aria} ${lesson.title}`} onClick={()=>onStartLesson(lesson.id)} style={{animationDelay:`${index*50}ms`}} className="flex min-h-[76px] w-full items-center gap-2 rounded-[18px] border-[1.5px] border-[#E9E1CB] bg-[#FFFDF6] px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] motion-safe:animate-[progressFade_.4s_ease-out_both]"><span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl font-bold ${status==='in-progress'?'bg-[#FCE9BE]':'bg-[#F1ECDD'}`}>{lesson.title.charAt(0)}</span><span className="min-w-0 flex-1"><span className="block line-clamp-2 text-[14.5px] font-bold">{lesson.title}</span><span className="block truncate text-xs text-[#6B6557]">{lesson.categoryTitle} Â· {lesson.estimatedMinutes ?? 0} min</span><span className="flex items-center gap-2"><span aria-hidden="true" className="flex w-[84px] gap-0.5">{stageDone.map((complete,i)=><i key={i} className={`h-1.5 flex-1 rounded-full ${complete?'bg-[#0F7F76]':status==='in-progress'&&i===next?'bg-[#F6B93B]':'bg-[#E7DFC7]'}`}/>)}</span><span className="text-[11.5px] font-bold">{stageLabel}</span></span></span><span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${status==='in-progress'?'bg-[#F6B93B]':'border border-[#E9E1CB] bg-white'}`}><PlayCircle className="h-5 w-5"/></span></button>; }) : <div className="rounded-[18px] border border-dashed border-[#E9E1CB] bg-[#FFFDF6] p-4 text-center"><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#D9FAF5] text-[#0F7F76]"><Check/></span><p className="mt-2 text-[15px] font-extrabold">No {progressTab === 'completed' ? 'completed' : progressTab === 'in-progress' ? 'in-progress' : 'not-started'} lessons yet</p><p className="text-[13px] text-[#6B6557]">Finish Learn, Guided and Practice in a lesson and it will show up here.</p></div>}
          </section>
          <div className="flex items-center justify-center gap-2 py-1 text-center text-xs text-[#6B6557]"><ShieldCheck className="h-4 w-4 text-[#0F7F76]" aria-hidden="true"/>Progress stays on this device. No account needed.</div>
        </div>;
      })() : null}
    </motion.div>
  );
};

