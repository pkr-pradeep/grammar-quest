/**
 * ============================================================================
 * GRAMMAR QUEST — WORD REPLACEMENT, MISSING WORDS & ERROR LAB ACTIVITIES (D–F)
 * ============================================================================
 * Reusable JSON-driven views for:
 * D. Word replacement (live preview + meaning/grammatical impact)
 * E. Missing words (complete torn sentence with immediate feedback)
 * F. Error identification (diagnose incomplete or broken sentence structure)
 * Supports the 3-Layer Deck Guided architecture via GuidedActivityDelegate.
 * ============================================================================
 */

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, X } from 'lucide-react';
import type {
  ErrorIdentificationActivity,
  MissingWordsActivity,
  WordReplacementActivity,
} from '../../../schemas/grammarEngine.schema';
import { GROUP_ROLE_META } from '../categoryMeta';
import { WordTile } from './WordTile';
import { PracticeFeedback } from './PracticeFeedback';
import { ActivityCharacterNote, ActivityHintBox } from './ActivityCharacterNote';
import { playLearningFeedback } from '../../../services/feedback/feedbackService';
import type { GuidedActivityDelegate, GuidedFeedbackData } from './guidedTypes';

/* --------------------------------------------------------------------------
   D. Word Replacement Activity
   -------------------------------------------------------------------------- */
export const WordReplacementView: React.FC<{
  activity: WordReplacementActivity;
  isActive?: boolean;
  onSolved?: () => void;
  isEmbedded?: boolean;
  onDelegateChange?: (delegate: GuidedActivityDelegate) => void;
}> = ({ activity, isActive = true, onSolved, isEmbedded = false, onDelegateChange }) => {
  const prefersReducedMotion = useReducedMotion();
  const [selectedOptId, setSelectedOptId] = useState<string>(activity.options[0]?.id ?? '');
  const [exploredIds, setExploredIds] = useState<string[]>([]);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<GuidedFeedbackData | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintResetNonce, setHintResetNonce] = useState(0);

  const selectedOption =
    activity.options.find((o) => o.id === selectedOptId) ?? activity.options[0];
  const slotMeta = GROUP_ROLE_META[activity.slotGroupRole];

  const handleSelectWord = (optId: string) => {
    const pickedOption =
      activity.options.find((o) => o.id === optId) ?? selectedOption;
    setSelectedOptId(optId);
    const nextExplored = exploredIds.includes(optId)
      ? exploredIds
      : [...exploredIds, optId];
    setExploredIds(nextExplored);

    if (nextExplored.length >= 2) {
      setCheckedState('correct');
      setFeedback({
        status: 'correct',
        title: `Using "${pickedOption?.word ?? ''}"`,
        message: `${pickedOption?.meaningEffect ?? ''} ${pickedOption?.roleImpactNote ?? ''} — ${activity.takeaway}`,
      });
      playLearningFeedback('correct');
      onSolved?.();
    }
  };

  const handleCheck = () => {
    if (exploredIds.length >= 2) {
      setCheckedState('correct');
      setFeedback({
        status: 'correct',
        title: `Using "${selectedOption.word}"`,
        message: `${selectedOption.meaningEffect} ${selectedOption.roleImpactNote} — ${activity.takeaway}`,
      });
      onSolved?.();
    } else {
      setCheckedState('incorrect');
      setFeedback({
        status: 'try-again',
        title: 'Compare options',
        message: 'Tap at least two word choices to see how the meaning shifts before checking!',
      });
    }
  };

  const handleReset = () => {
    setSelectedOptId(activity.options[0]?.id ?? '');
    setExploredIds([]);
    setCheckedState('idle');
    setFeedback(null);
    setShowHint(false);
    setHintResetNonce((n) => n + 1);
  };

  const handleRevealAnswer = () => {
    const explored = activity.options.slice(0, 2);
    const target = explored[1] ?? explored[0];
    if (!target) return;
    setSelectedOptId(target.id);
    setExploredIds(explored.map((o) => o.id));
    setCheckedState('correct');
    setShowHint(false);
    setFeedback({
      status: 'correct',
      title: `Answer revealed: "${target.word}"`,
      message: `${target.meaningEffect} ${target.roleImpactNote} — ${activity.takeaway}`,
    });
    onSolved?.();
  };

  const handleTryAgain = () => {
    setCheckedState('idle');
    setFeedback(null);
  };

  // Sync state up to GuidedActivityDelegate when embedded
  useEffect(() => {
    if (!isEmbedded || !onDelegateChange) return;
    onDelegateChange({
      hasSelection: Boolean(selectedOptId),
      canReset: exploredIds.length > 0,
      checkedState,
      primaryLabel: exploredIds.length >= 2 ? 'Check Answer' : 'Compare Options',
      feedback,
      onCheck: handleCheck,
      onReset: handleReset,
      onTryAgain: handleTryAgain,
    });
  }, [
    isEmbedded,
    onDelegateChange,
    selectedOptId,
    exploredIds,
    checkedState,
    feedback,
  ]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-heading text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4]">
          {activity.title}
        </h3>
        <p className="text-sm text-[#333333] dark:text-[#E5E2D9]">{activity.instruction}</p>
      </div>

      {activity.characterTip ? (
        <ActivityCharacterNote
          tip={activity.characterTip}
          eventId={`activity:${activity.id}:character-tip`}
          isActive={isActive}
        />
      ) : null}

      {/* Live Sentence Preview */}
      <div className="rounded-[16px] bg-white dark:bg-[#1B2238] border border-[#E5E2D9] dark:border-[#2E3859] p-4 space-y-3">
        <div className="text-xs font-semibold text-[#4B5C8A] dark:text-[#B4B9CE]">
          {activity.slotLabel ?? `Active slot inside ${slotMeta.label}:`}
        </div>

        <p className="text-base sm:text-xl font-semibold text-[#263A70] dark:text-[#F3EFE4] leading-relaxed flex flex-wrap items-center gap-1.5">
          <span>{activity.beforeText}</span>
          <motion.span
            key={selectedOption.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className={`inline-flex items-center px-3 py-1 rounded-[10px] border-2 ${slotMeta.bgClass} ${slotMeta.borderClass} text-[#263A70] dark:text-[#F3EFE4] font-bold`}
          >
            {selectedOption.word}
          </motion.span>
          <span>{activity.afterText}</span>
        </p>

        <div className="space-y-1.5 pt-1">
          <p className="text-xs font-medium text-[#4B5C8A] dark:text-[#B4B9CE]">
            Tap at least two word options to compare how meaning changes:
          </p>
          <div className="flex flex-wrap gap-2">
            {activity.options.map((opt) => (
              <WordTile
                key={opt.id}
                text={opt.word}
                category={opt.category}
                isSelected={selectedOptId === opt.id}
                onClick={() => handleSelectWord(opt.id)}
              />
            ))}
          </div>
        </div>

        {activity.hint && checkedState !== 'correct' ? (
          <ActivityHintBox
            hint={activity.hint}
            isOpen={showHint}
            onToggle={() => setShowHint((h) => !h)}
            onRevealAnswer={handleRevealAnswer}
            resetKey={`${activity.id}-${hintResetNonce}`}
          />
        ) : null}
      </div>

      {!isEmbedded ? (
        <PracticeFeedback
          status={exploredIds.length >= 2 ? 'correct' : 'info'}
          title={`Using "${selectedOption.word}"`}
          message={`${selectedOption.meaningEffect} ${selectedOption.roleImpactNote} — ${activity.takeaway}`}
        />
      ) : null}
    </div>
  );
};

/* --------------------------------------------------------------------------
   E. Missing Words Activity
   -------------------------------------------------------------------------- */
export const MissingWordsView: React.FC<{
  activity: MissingWordsActivity;
  isActive?: boolean;
  onSolved?: () => void;
  isEmbedded?: boolean;
  onDelegateChange?: (delegate: GuidedActivityDelegate) => void;
}> = ({ activity, isActive = true, onSolved, isEmbedded = false, onDelegateChange }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<GuidedFeedbackData | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintResetNonce, setHintResetNonce] = useState(0);

  const selectedOption = activity.options.find((o) => o.id === selectedId) ?? null;
  const hasSelection = Boolean(selectedId);
  const canReset = Boolean(selectedId) || checkedState !== 'idle';

  const handlePickOption = (optId: string) => {
    if (checkedState === 'correct') return;
    setSelectedId(optId);
    setCheckedState('idle');
    setFeedback(null);
  };

  const handleCheck = () => {
    if (!selectedOption) return;
    if (selectedOption.isCorrect) {
      playLearningFeedback('correct');
      setCheckedState('correct');
      setFeedback({
        status: 'correct',
        title: activity.correctTitle ?? 'Complete sentence restored!',
        message: selectedOption.feedback,
      });
      onSolved?.();
    } else {
      playLearningFeedback('incorrect');
      setCheckedState('incorrect');
      setFeedback({
        status: 'try-again',
        title: activity.incorrectTitle ?? 'Check the missing link',
        message: selectedOption.feedback,
      });
    }
  };

  const handleReset = () => {
    setSelectedId(null);
    setCheckedState('idle');
    setFeedback(null);
    setShowHint(false);
    setHintResetNonce((n) => n + 1);
  };

  const handleRevealAnswer = () => {
    const correctOpt = activity.options.find((o) => o.isCorrect);
    if (!correctOpt) return;
    setSelectedId(correctOpt.id);
    setCheckedState('correct');
    setShowHint(false);
    setFeedback({
      status: 'correct',
      title: 'Answer revealed',
      message: correctOpt.feedback,
    });
    onSolved?.();
  };

  const handleTryAgain = () => {
    setCheckedState('idle');
    setFeedback(null);
  };

  // Sync state up to GuidedActivityDelegate when embedded
  useEffect(() => {
    if (!isEmbedded || !onDelegateChange) return;
    onDelegateChange({
      hasSelection,
      canReset,
      checkedState,
      primaryLabel: 'Check Answer',
      feedback,
      onCheck: handleCheck,
      onReset: handleReset,
      onTryAgain: handleTryAgain,
    });
  }, [
    isEmbedded,
    onDelegateChange,
    hasSelection,
    canReset,
    checkedState,
    feedback,
    selectedId,
  ]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-heading text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4]">
          {activity.title}
        </h3>
        <p className="text-sm text-[#333333] dark:text-[#E5E2D9]">{activity.instruction}</p>
      </div>

      {activity.characterTip ? (
        <ActivityCharacterNote
          tip={activity.characterTip}
          eventId={`activity:${activity.id}:character-tip`}
          isActive={isActive}
        />
      ) : null}

      <div className="rounded-[16px] bg-white dark:bg-[#1B2238] border border-[#E5E2D9] dark:border-[#2E3859] p-4 space-y-3">
        {/* Sentence Blank Frame */}
        <div className="rounded-[12px] bg-[#FFF4D6] dark:bg-[#2C2314] border border-[#F59B19] dark:border-[#B4771E] px-3.5 py-2.5">
          <p className="text-xs font-semibold text-[#8A4B08] dark:text-[#F6B93B]">
            Complete the Sentence
          </p>
          <p className="text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4] mt-0.5 flex flex-wrap items-center gap-1.5">
            <span>{activity.sentenceBeforeBlank}</span>
            <span className="inline-block px-2.5 py-0.5 rounded-[8px] bg-white dark:bg-[#141A2B] border border-[#F59B19] dark:border-[#F6B93B] text-[#263A70] dark:text-[#F6B93B] font-bold min-w-[60px] text-center">
              {selectedOption ? selectedOption.text : '____'}
            </span>
            <span>{activity.sentenceAfterBlank}</span>
          </p>
        </div>

        <p className="text-xs font-medium text-[#4B5C8A] dark:text-[#B4B9CE]">
          Choose the missing word to complete the sentence accurately:
        </p>

        {/* Options */}
        <div className="space-y-2">
          {activity.options.map((opt) => {
            const isSelected = selectedId === opt.id;

            let optionStyle =
              'bg-[#FDFCF9] dark:bg-[#141A2B] border-[#E5E2D9] dark:border-[#3A466D] text-[#263A70] dark:text-[#F3EFE4] hover:border-[#1B2250] dark:hover:border-[#F6B93B]';
            let iconElement: React.ReactNode = null;

            if (checkedState === 'correct') {
              if (isSelected) {
                optionStyle =
                  'bg-[#E1F7EE] dark:bg-[#132C2B] border-[#7CCBA6] dark:border-[#227C74] text-[#0F4A33] dark:text-[#62D6C8] font-bold';
                iconElement = (
                  <Check className="w-4 h-4 text-[#0F4A33] dark:text-[#62D6C8] stroke-[3] shrink-0" />
                );
              } else {
                optionStyle =
                  'bg-[#FDFCF9] dark:bg-[#141A2B] border-[#E5E2D9] dark:border-[#2E3859] text-[#5B6178] dark:text-[#8E96B0] opacity-60';
              }
            } else if (checkedState === 'incorrect' && isSelected) {
              optionStyle =
                'bg-[#FDECEC] dark:bg-[#311A1D] border-[#E9A3A3] dark:border-[#A8484D] text-[#8F1D1D] dark:text-[#F5897E] font-bold';
              iconElement = (
                <X className="w-4 h-4 text-[#8F1D1D] dark:text-[#F5897E] stroke-[3] shrink-0" />
              );
            } else if (isSelected) {
              optionStyle =
                'bg-[#DDF6EC] dark:bg-[#2C2314] border-[#1B2250] dark:border-[#F6B93B] text-[#1B2250] dark:text-[#F3EFE4] font-bold shadow-xs';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={checkedState === 'correct'}
                onClick={() => handlePickOption(opt.id)}
                aria-pressed={isSelected}
                className={[
                  'w-full text-left rounded-[14px] border-2 px-3.5 py-3 min-h-[48px] text-sm transition-all touch-manipulation flex items-center justify-between gap-2',
                  checkedState === 'correct' ? 'cursor-default' : 'cursor-pointer',
                  optionStyle,
                ].join(' ')}
              >
                <span>{opt.text}</span>
                {iconElement}
              </button>
            );
          })}
        </div>

        {activity.hint && checkedState !== 'correct' ? (
          <ActivityHintBox
            hint={activity.hint}
            isOpen={showHint}
            onToggle={() => setShowHint((h) => !h)}
            onRevealAnswer={handleRevealAnswer}
            resetKey={`${activity.id}-${hintResetNonce}`}
          />
        ) : null}
      </div>

      {!isEmbedded && selectedOption ? (
        <PracticeFeedback
          status={selectedOption.isCorrect ? 'correct' : 'try-again'}
          title={
            selectedOption.isCorrect
              ? (activity.correctTitle ?? 'Accurate choice')
              : (activity.incorrectTitle ?? 'Try another word')
          }
          message={selectedOption.feedback}
        />
      ) : null}
    </div>
  );
};

/* --------------------------------------------------------------------------
   F. Error Identification Activity
   -------------------------------------------------------------------------- */
export const ErrorIdentificationView: React.FC<{
  activity: ErrorIdentificationActivity;
  isActive?: boolean;
  onSolved?: () => void;
  isEmbedded?: boolean;
  onDelegateChange?: (delegate: GuidedActivityDelegate) => void;
}> = ({ activity, isActive = true, onSolved, isEmbedded = false, onDelegateChange }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<GuidedFeedbackData | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintResetNonce, setHintResetNonce] = useState(0);

  const selectedOption = activity.options.find((o) => o.id === selectedId) ?? null;
  const hasSelection = Boolean(selectedId);
  const canReset = Boolean(selectedId) || checkedState !== 'idle';

  const handlePickOption = (optId: string) => {
    if (checkedState === 'correct') return;
    setSelectedId(optId);
    setCheckedState('idle');
    setFeedback(null);
  };

  const handleCheck = () => {
    if (!selectedOption) return;
    if (selectedOption.isCorrect) {
      playLearningFeedback('correct');
      setCheckedState('correct');
      setFeedback({
        status: 'correct',
        title: activity.correctTitle ?? 'Accurate diagnosis!',
        message: selectedOption.feedback,
      });
      onSolved?.();
    } else {
      playLearningFeedback('incorrect');
      setCheckedState('incorrect');
      setFeedback({
        status: 'try-again',
        title: activity.incorrectTitle ?? 'Check again',
        message: selectedOption.feedback,
      });
    }
  };

  const handleReset = () => {
    setSelectedId(null);
    setCheckedState('idle');
    setFeedback(null);
    setShowHint(false);
    setHintResetNonce((n) => n + 1);
  };

  const handleRevealAnswer = () => {
    const correctOpt = activity.options.find((o) => o.isCorrect);
    if (!correctOpt) return;
    setSelectedId(correctOpt.id);
    setCheckedState('correct');
    setShowHint(false);
    setFeedback({
      status: 'correct',
      title: 'Answer revealed',
      message: correctOpt.feedback,
    });
    onSolved?.();
  };

  const handleTryAgain = () => {
    setCheckedState('idle');
    setFeedback(null);
  };

  // Sync state up to GuidedActivityDelegate when embedded
  useEffect(() => {
    if (!isEmbedded || !onDelegateChange) return;
    onDelegateChange({
      hasSelection,
      canReset,
      checkedState,
      primaryLabel: 'Check Answer',
      feedback,
      onCheck: handleCheck,
      onReset: handleReset,
      onTryAgain: handleTryAgain,
    });
  }, [
    isEmbedded,
    onDelegateChange,
    hasSelection,
    canReset,
    checkedState,
    feedback,
    selectedId,
  ]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-heading text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4]">
          {activity.title}
        </h3>
        <p className="text-sm text-[#333333] dark:text-[#E5E2D9]">{activity.instruction}</p>
      </div>

      {activity.characterTip ? (
        <ActivityCharacterNote
          tip={activity.characterTip}
          eventId={`activity:${activity.id}:character-tip`}
          isActive={isActive}
        />
      ) : null}

      <div className="rounded-[16px] bg-white dark:bg-[#1B2238] border border-[#E5E2D9] dark:border-[#2E3859] p-4 space-y-3">
        {/* Broken Noticeboard Draft */}
        <div className="rounded-[12px] bg-[#FEE8E7] dark:bg-[#311A1D] border border-[#F7C2BF] dark:border-[#A8484D] px-3.5 py-2.5">
          <p className="text-xs font-semibold text-[#9E2A25] dark:text-[#F5897E]">
            {activity.draftBadgeLabel ?? 'Broken Noticeboard Draft'}
          </p>
          <p className="text-base font-semibold text-[#263A70] dark:text-[#F3EFE4] mt-0.5">
            {activity.brokenSentence}
          </p>
        </div>

        <p className="text-sm font-semibold text-[#263A70] dark:text-[#F3EFE4]">{activity.question}</p>

        {/* Diagnostic Options */}
        <div className="space-y-2">
          {activity.options.map((opt) => {
            const isSelected = selectedId === opt.id;

            let optionStyle =
              'bg-[#FDFCF9] dark:bg-[#141A2B] border-[#E5E2D9] dark:border-[#3A466D] text-[#263A70] dark:text-[#F3EFE4] hover:border-[#1B2250] dark:hover:border-[#F6B93B]';
            let iconElement: React.ReactNode = null;

            if (checkedState === 'correct') {
              if (isSelected) {
                optionStyle =
                  'bg-[#E1F7EE] dark:bg-[#132C2B] border-[#7CCBA6] dark:border-[#227C74] text-[#0F4A33] dark:text-[#62D6C8] font-bold';
                iconElement = (
                  <Check className="w-4 h-4 text-[#0F4A33] dark:text-[#62D6C8] stroke-[3] shrink-0" />
                );
              } else {
                optionStyle =
                  'bg-[#FDFCF9] dark:bg-[#141A2B] border-[#E5E2D9] dark:border-[#2E3859] text-[#5B6178] dark:text-[#8E96B0] opacity-60';
              }
            } else if (checkedState === 'incorrect' && isSelected) {
              optionStyle =
                'bg-[#FDECEC] dark:bg-[#311A1D] border-[#E9A3A3] dark:border-[#A8484D] text-[#8F1D1D] dark:text-[#F5897E] font-bold';
              iconElement = (
                <X className="w-4 h-4 text-[#8F1D1D] dark:text-[#F5897E] stroke-[3] shrink-0" />
              );
            } else if (isSelected) {
              optionStyle =
                'bg-[#DDF6EC] dark:bg-[#2C2314] border-[#1B2250] dark:border-[#F6B93B] text-[#1B2250] dark:text-[#F3EFE4] font-bold shadow-xs';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={checkedState === 'correct'}
                onClick={() => handlePickOption(opt.id)}
                aria-pressed={isSelected}
                className={[
                  'w-full text-left rounded-[14px] border-2 px-3.5 py-3 min-h-[48px] text-sm transition-all touch-manipulation flex items-center justify-between gap-2',
                  checkedState === 'correct' ? 'cursor-default' : 'cursor-pointer',
                  optionStyle,
                ].join(' ')}
              >
                <span>{opt.label}</span>
                {iconElement}
              </button>
            );
          })}
        </div>

        {activity.hint && checkedState !== 'correct' ? (
          <ActivityHintBox
            hint={activity.hint}
            isOpen={showHint}
            onToggle={() => setShowHint((h) => !h)}
            onRevealAnswer={handleRevealAnswer}
            resetKey={`${activity.id}-${hintResetNonce}`}
          />
        ) : null}
      </div>

      {/* Repaired Sentence Display on Success */}
      {checkedState === 'correct' ? (
        <div className="rounded-[14px] bg-[#FFF1D5] dark:bg-[#2C2314] border border-[#F2DFB6] dark:border-[#B4771E] px-4 py-3">
          <p className="text-xs font-semibold text-[#A15C00] dark:text-[#F6B93B]">
            {activity.repairedBadgeLabel ?? 'Complete Repaired Sentence'}
          </p>
          <p className="text-sm sm:text-base font-semibold text-[#263A70] dark:text-[#F3EFE4] mt-0.5">
            {activity.repairedSentence}
          </p>
        </div>
      ) : null}

      {!isEmbedded && selectedOption ? (
        <PracticeFeedback
          status={selectedOption.isCorrect ? 'correct' : 'try-again'}
          title={
            selectedOption.isCorrect
              ? (activity.correctTitle ?? 'Accurate diagnosis')
              : (activity.incorrectTitle ?? 'Check again')
          }
          message={selectedOption.feedback}
        />
      ) : null}
    </div>
  );
};
