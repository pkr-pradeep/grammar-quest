/**
 * ============================================================================
 * GRAMMAR QUEST — GRAMMAR GUIDE (TILED FLOOR VISUAL LANGUAGE)
 * ============================================================================
 * Grammar reference & toolkit styled with the shared TileFloor language:
 *  1. Parts of speech — 4x2 interactive grout tile floor + coloured spotlight
 *  2. Quick rules — horizontal snap cards with grout framing & group bands
 *  3. Glossary — 46px search, group-striped match list, violet encaustic
 *     Term-of-the-Day tile, lesson chips, & A-Z bottom sheet (ModalDialog)
 *  4. Help & settings — grout-framed rows for App Tour, Feedback, Sound & Haptics
 * ============================================================================
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Compass,
  List,
  MessageSquareText,
  Moon,
  Search,
  Shuffle,
  Vibrate,
  Volume2,
  X,
} from 'lucide-react';
import type { StudentProgressRecord } from '../../schemas/lesson.schema';
import { getAvailableLessons } from '../../content/curriculumCatalog';
import { getMissionProgressDetail } from '../../storage/progressRepository';
import { useFeedbackPreferences } from '../../hooks/useFeedbackPreferences';
import { useTheme } from '../../hooks/useTheme';
import { updateFeedbackPreferences } from '../../services/feedback/feedbackService';
import {
  GroupTileIcon,
  ModalDialog,
  TileCornerPattern,
  TileGroutFloor,
  TileInnerFrame,
} from '../../components';
import { FeedbackFormModal } from '../placeholders/FeedbackFormModal';
import {
  GLOSSARY_TERMS,
  PARTS_OF_SPEECH,
  QUICK_RULES,
  resolveLessonGroupVisuals,
  searchGlossaryTerms,
  type GlossaryTermEntry,
  type PartOfSpeechEntry,
} from './guideData';

export interface GuideViewProps {
  progress: StudentProgressRecord;
  onStartLesson: (missionId: string) => void;
  onStartTour?: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({
  progress,
  onStartLesson,
  onStartTour,
}) => {
  const [selectedPart, setSelectedPart] = useState<PartOfSpeechEntry>(
    PARTS_OF_SPEECH[0],
  );
  const [glossaryQuery, setGlossaryQuery] = useState('');
  const [selectedTerm, setSelectedTerm] = useState<GlossaryTermEntry | null>(
    null,
  );
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [glossaryLetter, setGlossaryLetter] = useState('All');
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const searchRef = useRef<HTMLInputElement | null>(null);
  const browseRef = useRef<HTMLButtonElement | null>(null);
  const settings = useFeedbackPreferences();
  const { isDark, toggleTheme } = useTheme();
  const availableLessons = useMemo(() => getAvailableLessons(), []);

  useEffect(() => {
    const id = 'guide-quick-rules-style';
    if (typeof document !== 'undefined' && !document.getElementById(id)) {
      const style = document.createElement('style');
      style.id = id;
      style.textContent =
        '.guide-quick-rules{scrollbar-width:none}.guide-quick-rules::-webkit-scrollbar{display:none}';
      document.head.appendChild(style);
    }
  }, []);

  const dayIndex = Math.floor(Date.now() / 86400000) % GLOSSARY_TERMS.length;
  const term = selectedTerm ?? GLOSSARY_TERMS[dayIndex];
  const query = glossaryQuery.trim();
  const matches = useMemo(
    () => (query ? searchGlossaryTerms(query) : []),
    [query],
  );

  const letters = useMemo(
    () => [
      'All',
      ...Array.from(
        new Set(GLOSSARY_TERMS.map((item) => item.term[0].toUpperCase())),
      ).sort(),
    ],
    [],
  );

  const byLetter = useMemo(
    () =>
      GLOSSARY_TERMS.filter(
        (item) =>
          glossaryLetter === 'All' ||
          item.term[0].toUpperCase() === glossaryLetter,
      ).sort((a, b) => a.term.localeCompare(b.term)),
    [glossaryLetter],
  );

  const startedIds = useMemo(
    () =>
      new Set(
        GLOSSARY_TERMS.filter(
          (item) => getMissionProgressDetail(progress, item.lessonId).started,
        ).map((item) => item.lessonId),
      ),
    [progress],
  );

  const loadTerm = (item: GlossaryTermEntry) => {
    setSelectedTerm(item);
    setGlossaryQuery('');
  };

  const sectionHeader = (title: string, hint?: string) => (
    <div className="flex items-baseline justify-between gap-2">
      <h2 className="text-[16.5px] font-extrabold leading-tight text-[#1B2559] dark:text-[#F3EFE4]">
        {title}
      </h2>
      {hint ? (
        <span className="text-[12px] font-bold text-[#6B6557] dark:text-[#B4B9CE]">{hint}</span>
      ) : null}
    </div>
  );

  return (
    <div className="gq-guide-floor space-y-4">
      {/* Header matching Home, Lessons & Progress */}
      <header>
        <h1 className="text-[26px] leading-[1.1] font-extrabold tracking-[-0.02em] text-[#1B2559] dark:text-[#F3EFE4]">
          Guide
        </h1>
        <p className="text-[13.5px] leading-[1.35] text-[#6B6557] dark:text-[#B4B9CE] mt-1">
          Your grammar toolkit. Look things up fast, any time.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
        {/* Left Column on Desktop: Parts of Speech + Quick Rules */}
        <div className="lg:col-span-7 space-y-4">
          {/* 1. Parts of Speech */}
          <section aria-label="Parts of speech" className="space-y-2">
            {sectionHeader('Parts of speech', 'Tap one')}

            <div className="pb-1.5">
              <TileGroutFloor gridClassName="grid-cols-4">
                {PARTS_OF_SPEECH.map((part) => {
                  const isSelected = selectedPart.name === part.name;
                  return (
                    <button
                      key={part.name}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedPart(part)}
                      style={{
                        backgroundColor: isSelected
                          ? part.color
                          : isDark
                            ? part.darkTint
                            : part.tint,
                        color: isSelected
                          ? '#FFFFFF'
                          : isDark
                            ? '#F3EFE4'
                            : '#1B2559',
                      }}
                      className={[
                        'relative flex min-h-[54px] items-center justify-center px-1 text-center text-[11.5px] sm:text-[12px] font-extrabold select-none cursor-pointer',
                        'transition-[transform,filter,background-color,color] duration-[120ms] ease-out active:scale-[0.97]',
                        'focus-visible:z-20 focus-visible:outline-[3px] focus-visible:-outline-offset-[2px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                      ].join(' ')}
                    >
                      <span className="relative z-10">{part.name}</span>
                    </button>
                  );
                })}
              </TileGroutFloor>
            </div>

            {/* Selected Part Detail Tile */}
            <div className="pb-1.5">
              <TileGroutFloor gridClassName="grid-cols-1">
                <div className="relative flex items-stretch bg-[#FFFDF6] dark:bg-[#1B2238] overflow-hidden">
                  <span
                    aria-hidden="true"
                    className="w-3 shrink-0 self-stretch"
                    style={{ backgroundColor: selectedPart.color }}
                  />
                  <div className="min-w-0 flex-1 p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center rounded-full px-3 py-1 text-[11.5px] font-extrabold text-white"
                        style={{ backgroundColor: selectedPart.color }}
                      >
                        {selectedPart.name}
                      </span>
                    </div>
                    <p className="text-[14px] font-bold text-[#1B2559] dark:text-[#F3EFE4] leading-snug">
                      {selectedPart.job}
                    </p>
                    <p
                      className="rounded-[12px] border border-[#EAE2CC] dark:border-[#344068] px-3 py-2.5 text-[13.5px] font-medium text-[#1B2559] dark:text-[#F3EFE4]"
                      style={{
                        backgroundColor: isDark
                          ? selectedPart.darkTint
                          : selectedPart.tint,
                      }}
                    >
                      {selectedPart.sentence
                        .split(selectedPart.key)
                        .map((piece, i, arr) => (
                          <React.Fragment key={i}>
                            {piece}
                            {i < arr.length - 1 ? (
                              <strong
                                className="rounded-[4px] border-b-2 bg-white dark:bg-[#111626] px-1 font-extrabold"
                                style={{
                                  color: isDark
                                    ? selectedPart.darkHighlight
                                    : selectedPart.color,
                                  borderColor: isDark
                                    ? selectedPart.darkHighlight
                                    : selectedPart.color,
                                }}
                              >
                                {selectedPart.key}
                              </strong>
                            ) : null}
                          </React.Fragment>
                        ))}
                    </p>
                  </div>
                </div>
              </TileGroutFloor>
            </div>
          </section>

          {/* 2. Quick Rules */}
          <section aria-label="Quick rules" className="space-y-2">
            {sectionHeader('Quick rules', 'Swipe')}
            <div className="guide-quick-rules -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2.5">
              {QUICK_RULES.map((rule) => {
                const visuals = resolveLessonGroupVisuals(rule.lessonId);
                const lessonTitle =
                  availableLessons.find((lesson) => lesson.id === rule.lessonId)
                    ?.title ?? 'Lesson';
                return (
                  <div
                    key={rule.tag}
                    className="w-[264px] shrink-0 snap-start rounded-[20px] bg-[#D9CCA6] dark:bg-[#2A3350] p-[3px] gq-floor-grout"
                  >
                    <article className="h-full rounded-[17px] bg-[#FFFDF6] dark:bg-[#1B2238] p-3.5 flex flex-col justify-between gap-2.5 relative overflow-hidden">
                      <div className="space-y-2">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold tracking-[0.06em] uppercase"
                          style={{
                            backgroundColor: visuals.theme.bg,
                            color: visuals.theme.text,
                          }}
                        >
                          {rule.tag}
                        </span>
                        <p className="text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] leading-[1.3]">
                          {rule.rule}
                        </p>
                        <p className="rounded-[12px] bg-[#FFF4D6] dark:bg-[#2C2314] border border-[#F2E0B0] dark:border-[#6E5322] px-2.5 py-2 text-[13px] font-medium text-[#1B2559] dark:text-[#F3EFE4]">
                          {rule.example}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onStartLesson(rule.lessonId)}
                        className="min-h-[44px] -mb-1.5 inline-flex items-center text-left text-[12px] font-bold text-[#4B5C8A] dark:text-[#B4B9CE] hover:text-[#1B2559] dark:hover:text-[#F3EFE4] underline cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                      >
                        From: {lessonTitle}
                      </button>
                    </article>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column on Desktop: Glossary + Help & Settings */}
        <div className="lg:col-span-5 space-y-4">
          {/* 3. Glossary */}
          <section aria-label="Glossary" className="space-y-2.5">
            {sectionHeader('Glossary', `${GLOSSARY_TERMS.length} terms`)}

            {/* 46px Search Field */}
            <div className="relative">
              <label htmlFor="guide-glossary-search" className="sr-only">
                Search glossary terms
              </label>
              <Search
                className="w-[18px] h-[18px] text-[#6B6557] dark:text-[#9CA3BD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="guide-glossary-search"
                ref={searchRef}
                type="search"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Look up a term, e.g. clause"
                className="w-full h-[46px] pl-10 pr-10 rounded-[16px] bg-white dark:bg-[#1B2238] border-[1.5px] border-[#E4DCC6] dark:border-[#333E63] text-[14.5px] font-medium text-[#1B2559] dark:text-[#F3EFE4] placeholder:text-[#6B6557] dark:placeholder:text-[#9CA3BD] focus:outline-none focus:border-[#1B2559] dark:focus:border-[#FFC64B] focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B] [&::-webkit-search-cancel-button]:appearance-none"
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setGlossaryQuery('')}
                  aria-label="Clear glossary search"
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-[14px] text-[#6B6557] dark:text-[#9CA3BD] hover:text-[#1B2559] dark:hover:text-[#F3EFE4] cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {query ? (
              <div role="list" className="space-y-2">
                {matches.length > 0 ? (
                  <>
                    <div className="pb-1.5">
                      <TileGroutFloor gridClassName="grid-cols-1">
                        {matches.slice(0, 4).map((item) => {
                          const visuals = resolveLessonGroupVisuals(
                            item.lessonId,
                          );
                          return (
                            <button
                              key={item.term}
                              type="button"
                              role="listitem"
                              onClick={() => loadTerm(item)}
                              className="w-full min-h-[60px] bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] pr-3 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                            >
                              <span className="flex items-stretch min-w-0 flex-1">
                                <span
                                  aria-hidden="true"
                                  className="w-11 shrink-0 self-stretch flex items-center justify-center"
                                  style={{
                                    backgroundColor: visuals.theme.bg,
                                    color: visuals.theme.text,
                                  }}
                                >
                                  <GroupTileIcon
                                    iconKey={visuals.iconKey}
                                    className="w-[18px] h-[18px]"
                                  />
                                </span>
                                <span className="min-w-0 flex-1 py-2.5 pl-3">
                                  <strong className="block text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                                    {item.term}
                                  </strong>
                                  <span className="block truncate text-[12px] font-medium text-[#6B6557] dark:text-[#B4B9CE]">
                                    {item.definition}
                                  </span>
                                </span>
                              </span>
                              <ChevronRight
                                className="w-4 h-4 text-[#6B6557] dark:text-[#9CA3BD] shrink-0"
                                aria-hidden="true"
                              />
                            </button>
                          );
                        })}
                      </TileGroutFloor>
                    </div>
                    {matches.length > 4 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setGlossaryLetter('All');
                          setIsGlossaryOpen(true);
                        }}
                        className="min-h-[44px] px-1 text-[13.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] underline cursor-pointer"
                      >
                        See all {matches.length} matches in A → Z
                      </button>
                    ) : null}
                  </>
                ) : (
                  <p className="rounded-[18px] border-[1.5px] border-dashed border-[#D6CBAE] dark:border-[#3D4A70] bg-[#FFFDF6] dark:bg-[#1B2238] p-4 text-[13.5px] font-medium text-[#6B6557] dark:text-[#B4B9CE]">
                    No term matches “{glossaryQuery}”. Try a shorter word, or browse A → Z.
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Term of the Day / Selected Term Encaustic Tile */}
                <div className="pb-1.5">
                  <TileGroutFloor gridClassName="grid-cols-1">
                    <article
                      aria-live="polite"
                      style={{ backgroundColor: '#5B43C2', color: '#FFFFFF' }}
                      className="relative overflow-hidden p-4 space-y-2.5"
                    >
                      <TileCornerPattern isLightBg={false} />
                      <TileInnerFrame isLightBg={false} />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <p className="text-[11px] font-extrabold tracking-[0.08em] uppercase text-white">
                          {selectedTerm ? 'TERM' : 'TERM OF THE DAY'}
                        </p>
                        <button
                          type="button"
                          disabled={GLOSSARY_TERMS.length < 2}
                          onClick={() =>
                            setSelectedTerm(
                              GLOSSARY_TERMS[
                                (GLOSSARY_TERMS.indexOf(term) + 1) %
                                  GLOSSARY_TERMS.length
                              ],
                            )
                          }
                          className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full bg-white hover:bg-[#F5F2FA] text-[#5B43C2] text-[12px] font-extrabold shadow-[0_2px_0_rgba(15,20,45,0.16)] disabled:opacity-50 cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Another</span>
                        </button>
                      </div>

                      <div className="relative z-10 space-y-1.5">
                        <h3 className="text-[22px] leading-tight font-extrabold text-white">
                          {term.term}
                        </h3>
                        <p className="text-[13.5px] leading-snug text-white">
                          {term.definition}
                        </p>
                      </div>

                      <p className="relative z-10 rounded-[12px] bg-white dark:bg-[#1B2238] px-3 py-2 text-[13px] font-semibold text-[#1B2559] dark:text-[#F3EFE4]">
                        {term.example}
                      </p>

                      <button
                        type="button"
                        onClick={() => onStartLesson(term.lessonId)}
                        className="relative z-10 min-h-[36px] text-left text-[12px] font-bold text-white underline cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        Used in{' '}
                        {availableLessons.find(
                          (lesson) => lesson.id === term.lessonId,
                        )?.title ?? 'a lesson'}
                      </button>
                    </article>
                  </TileGroutFloor>
                </div>

                {startedIds.size > 0 ? (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-extrabold tracking-[0.06em] text-[#6B6557] dark:text-[#B4B9CE] uppercase">
                      FROM YOUR LESSONS
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {GLOSSARY_TERMS.filter((item) =>
                        startedIds.has(item.lessonId),
                      ).map((item) => {
                        const isActive = term.term === item.term;
                        return (
                          <button
                            key={item.term}
                            type="button"
                            onClick={() => loadTerm(item)}
                            className={[
                              'min-h-[40px] shrink-0 rounded-full border-[1.5px] px-3.5 text-[12.5px] font-extrabold transition-colors cursor-pointer',
                              'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                              isActive
                                ? 'border-[#5B43C2] bg-[#5B43C2] text-white'
                                : 'border-[#E4DCC6] dark:border-[#333E63] bg-[#FFFDF6] dark:bg-[#1B2238] text-[#1B2559] dark:text-[#E5E2D9] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47]',
                            ].join(' ')}
                          >
                            {item.term}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                <button
                  ref={browseRef}
                  type="button"
                  onClick={() => {
                    setGlossaryLetter('All');
                    setIsGlossaryOpen(true);
                  }}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-[#D9CCA6] dark:border-[#3A466D] bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4] transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                >
                  <List className="w-4 h-4" aria-hidden="true" />
                  <span>Browse A → Z</span>
                </button>
              </>
            )}
          </section>

          {/* 4. Help & Settings inside Grout Stack */}
          <section aria-label="Help & settings" className="space-y-2">
            <h2 className="text-[16.5px] font-extrabold leading-tight text-[#1B2559] dark:text-[#F3EFE4]">
              Help &amp; settings
            </h2>

            <div className="pb-1.5">
              <TileGroutFloor gridClassName="grid-cols-1">
                {onStartTour ? (
                  <button
                    type="button"
                    onClick={onStartTour}
                    data-tour="replay-tour-btn"
                    className="flex min-h-[56px] w-full items-center justify-between gap-2.5 bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] pr-3.5 text-left transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                  >
                    <span className="flex items-stretch min-w-0 flex-1">
                      <span
                        aria-hidden="true"
                        className="w-11 shrink-0 self-stretch flex items-center justify-center bg-[#F6B93B] text-[#1B2559]"
                      >
                        <Compass className="w-[18px] h-[18px]" strokeWidth={2.2} />
                      </span>
                      <span className="flex items-center pl-3.5 text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                        App tour with Śukaji
                      </span>
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-[#6B6557] dark:text-[#9CA3BD] shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={() => setIsFeedbackOpen(true)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-2.5 bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] pr-3.5 text-left transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:-outline-offset-[3px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
                >
                  <span className="flex items-stretch min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className="w-11 shrink-0 self-stretch flex items-center justify-center bg-[#0F7F76] text-white"
                    >
                      <MessageSquareText
                        className="w-[18px] h-[18px]"
                        strokeWidth={2.2}
                      />
                    </span>
                    <span className="flex items-center pl-3.5 text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                      Send feedback
                    </span>
                  </span>
                  <ChevronRight
                    className="w-4 h-4 text-[#6B6557] dark:text-[#9CA3BD] shrink-0"
                    aria-hidden="true"
                  />
                </button>

                <label className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-2.5 bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] pr-3.5 transition-colors">
                  <span className="flex items-stretch min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className="w-11 shrink-0 self-stretch flex items-center justify-center bg-[#1B2559] dark:bg-[#2B3D75] text-[#F6B93B]"
                    >
                      <Moon className="w-[18px] h-[18px]" strokeWidth={2.2} />
                    </span>
                    <span className="flex items-center pl-3.5 text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                      Dark mode
                    </span>
                  </span>

                  <span
                    className={[
                      'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200',
                      isDark ? 'bg-[#0F7F76]' : 'bg-[#B9B9B9] dark:bg-[#3A466D]',
                    ].join(' ')}
                  >
                    <input
                      role="switch"
                      aria-label="Dark mode"
                      aria-checked={isDark}
                      type="checkbox"
                      checked={isDark}
                      onChange={toggleTheme}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={[
                        'h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200',
                        isDark ? 'translate-x-5' : 'translate-x-0',
                      ].join(' ')}
                    />
                  </span>
                </label>

                {(['soundEnabled', 'hapticsEnabled'] as const).map((key) => {
                  const isSound = key === 'soundEnabled';
                  const label = isSound ? 'Sound effects' : 'Haptic feedback';
                  const checked = settings[key];
                  return (
                    <label
                      key={key}
                      className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-2.5 bg-[#FFFDF6] dark:bg-[#1B2238] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] pr-3.5 transition-colors"
                    >
                      <span className="flex items-stretch min-w-0 flex-1">
                        <span
                          aria-hidden="true"
                          className="w-11 shrink-0 self-stretch flex items-center justify-center text-white"
                          style={{
                            backgroundColor: isSound ? '#5B43C2' : '#2F5FC9',
                          }}
                        >
                          {isSound ? (
                            <Volume2 className="w-[18px] h-[18px]" strokeWidth={2.2} />
                          ) : (
                            <Vibrate className="w-[18px] h-[18px]" strokeWidth={2.2} />
                          )}
                        </span>
                        <span className="flex items-center pl-3.5 text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                          {label}
                        </span>
                      </span>

                      <span
                        className={[
                          'relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors duration-200',
                          checked ? 'bg-[#0F7F76]' : 'bg-[#B9B9B9] dark:bg-[#3A466D]',
                        ].join(' ')}
                      >
                        <input
                          role="switch"
                          aria-label={label}
                          aria-checked={checked}
                          type="checkbox"
                          checked={checked}
                          onChange={(event) =>
                            updateFeedbackPreferences({
                              [key]: event.currentTarget.checked,
                            })
                          }
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={[
                            'h-[22px] w-[22px] rounded-full bg-white shadow-sm transition-transform duration-200',
                            checked ? 'translate-x-5' : 'translate-x-0',
                          ].join(' ')}
                        />
                      </span>
                    </label>
                  );
                })}
              </TileGroutFloor>
            </div>
          </section>
        </div>
      </div>

      {/* Glossary A -> Z Bottom Sheet matching TopicExplorer */}
      <ModalDialog
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
        ariaLabelledBy="glossary-sheet-title"
        placement="bottom-sheet"
        closeOnBackdropClick={true}
        closeOnEscape={true}
        returnFocusRef={browseRef}
        dialogClassName="gq-floor-sheet w-full max-w-[520px] max-h-[82dvh] flex flex-col overflow-hidden rounded-t-[24px] sm:rounded-[24px] bg-[#FFFDF6] dark:bg-[#1B2238] dark:border dark:border-[#3A466D] shadow-[0_-12px_32px_rgba(27,37,89,0.22)] dark:shadow-[0_-12px_36px_rgba(0,0,0,0.5)]"
      >
        <div
          className="px-4 sm:px-5 pt-3 pb-3.5 shrink-0"
          style={{ backgroundColor: '#5B43C2', color: '#FFFFFF' }}
        >
          <div
            className="w-10 h-1 rounded-full bg-white/35 mx-auto mb-2.5"
            aria-hidden="true"
          />
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="glossary-sheet-title"
                className="text-[18px] leading-[1.2] font-extrabold text-white"
              >
                Glossary A → Z
              </h2>
              <p className="text-[12px] font-medium text-white mt-0.5">
                {GLOSSARY_TERMS.length} terms
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsGlossaryOpen(false)}
              aria-label="Close glossary"
              className="w-11 h-11 -mr-1.5 -mt-1 rounded-full inline-flex items-center justify-center text-white hover:bg-white/15 transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filter glossary by letter"
          className="px-4 sm:px-5 py-2.5 flex gap-1 overflow-x-auto border-b border-[#E5E2D9] dark:border-[#2E3859] bg-[#FBF6EA] dark:bg-[#141A2B] shrink-0"
        >
          {letters.map((letter) => {
            const isSelected = glossaryLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setGlossaryLetter(letter)}
                className={[
                  'min-h-[44px] min-w-[44px] rounded-full px-2.5 text-[12px] font-extrabold transition-colors cursor-pointer shrink-0',
                  'focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]',
                  isSelected
                    ? 'bg-[#1B2559] dark:bg-[#F6B93B] text-white dark:text-[#1B2559]'
                    : 'bg-white dark:bg-[#1B2238] border border-[#E4DCC6] dark:border-[#333E63] text-[#1B2559] dark:text-[#E5E2D9] hover:bg-[#FFF8E6] dark:hover:bg-[#222B47]',
                ].join(' ')}
              >
                {letter}
              </button>
            );
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {byLetter.map((item, index) => (
            <div key={item.term}>
              {index === 0 ||
              byLetter[index - 1].term[0].toUpperCase() !==
                item.term[0].toUpperCase() ? (
                <h3 className="pt-2 pb-1 text-[13px] font-extrabold text-[#5B43C2] dark:text-[#C4B5FD]">
                  {item.term[0].toUpperCase()}
                </h3>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  loadTerm(item);
                  setIsGlossaryOpen(false);
                }}
                className="w-full min-h-[48px] border-b border-[#E5E2D9] dark:border-[#2E3859] py-2 text-left hover:bg-[#FFF8E6] dark:hover:bg-[#222B47] px-1 rounded-[8px] transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:-outline-offset-[2px] focus-visible:outline-[#1B2559] dark:focus-visible:outline-[#FFC64B]"
              >
                <strong className="block text-[14.5px] font-extrabold text-[#1B2559] dark:text-[#F3EFE4]">
                  {item.term}
                </strong>
                <span className="block truncate text-[12.5px] text-[#6B6557] dark:text-[#B4B9CE]">
                  {item.definition}
                </span>
              </button>
            </div>
          ))}
        </div>
      </ModalDialog>

      <FeedbackFormModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </div>
  );
};
