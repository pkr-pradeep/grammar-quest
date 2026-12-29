/**
 * ============================================================================
 * GRAMMAR QUEST — DUAL SUBJECT + PREDICATE IDENTIFICATION ACTIVITY
 * ============================================================================
 * Guides the learner to:
 *  1. Select the Subject tokens and verify,
 *  2. Select the Predicate tokens and verify,
 *  3. View the complete Subject + Predicate structure with feedback.
 * Supports the 3-Layer Deck Guided architecture via GuidedActivityDelegate.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import { Layers, MessageSquare, RotateCcw } from 'lucide-react';
import type { IdentifyBothActivity as IdentifyBothActivityData } from '../../../schemas/grammarEngine.schema';
import { Button } from '../../../components';
import { WordToken } from './WordToken';
import { WordGroup } from './WordGroup';
import { PracticeFeedback } from './PracticeFeedback';
import { ActivityHintBox } from './ActivityCharacterNote';
import { playLearningFeedback } from '../../../services/feedback/feedbackService';
import type { GuidedActivityDelegate, GuidedFeedbackData } from './guidedTypes';

export interface IdentifyBothActivityProps {
  activity: IdentifyBothActivityData;
  onSolved?: () => void;
  isEmbedded?: boolean;
  onDelegateChange?: (delegate: GuidedActivityDelegate) => void;
}

function sameTokenSet(a: string[], b: string[]): boolean {
  const setA = new Set(a);
  const setB = new Set(b);
  return setA.size === setB.size && [...setB].every((id) => setA.has(id));
}

export const IdentifyBothActivity: React.FC<IdentifyBothActivityProps> = ({
  activity,
  onSolved,
  isEmbedded = false,
  onDelegateChange,
}) => {
  const [phase, setPhase] = useState<'subject' | 'predicate' | 'done'>('subject');
  const [subjectSelection, setSubjectSelection] = useState<string[]>([]);
  const [predicateSelection, setPredicateSelection] = useState<string[]>([]);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<GuidedFeedbackData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintResetNonce, setHintResetNonce] = useState(0);

  const feedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isEmbedded && (errorMsg || phase === 'done')) {
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [errorMsg, phase, isEmbedded]);

  const activeSelection = phase === 'subject' ? subjectSelection : predicateSelection;
  const hasSelection = activeSelection.length > 0;
  const canReset = subjectSelection.length > 0 || predicateSelection.length > 0;

  const toggleToken = (tokenId: string) => {
    if (phase === 'done') return;
    setErrorMsg(null);
    setCheckedState('idle');
    setFeedback(null);

    if (phase === 'subject') {
      setSubjectSelection((prev) =>
        prev.includes(tokenId) ? prev.filter((id) => id !== tokenId) : [...prev, tokenId],
      );
    } else {
      if (activity.subjectTokenIds.includes(tokenId)) return;
      setPredicateSelection((prev) =>
        prev.includes(tokenId) ? prev.filter((id) => id !== tokenId) : [...prev, tokenId],
      );
    }
  };

  const handleCheck = () => {
    if (phase === 'subject') {
      if (sameTokenSet(subjectSelection, activity.subjectTokenIds)) {
        playLearningFeedback('correct');
        setErrorMsg(null);
        setCheckedState('idle');
        setFeedback(null);
        setPhase('predicate');
      } else {
        playLearningFeedback('incorrect');
        setErrorMsg(activity.incorrectSubjectFeedback);
        setCheckedState('incorrect');
        setFeedback({
          status: 'try-again',
          title: 'Check the boundary',
          message: activity.incorrectSubjectFeedback,
        });
      }
      return;
    }

    if (phase === 'predicate') {
      if (sameTokenSet(predicateSelection, activity.predicateTokenIds)) {
        playLearningFeedback('correct');
        setErrorMsg(null);
        setCheckedState('correct');
        setFeedback({
          status: 'correct',
          title: 'Both parts identified!',
          message: activity.correctFeedback,
        });
        setPhase('done');
        onSolved?.();
      } else {
        playLearningFeedback('incorrect');
        setErrorMsg(activity.incorrectPredicateFeedback);
        setCheckedState('incorrect');
        setFeedback({
          status: 'try-again',
          title: 'Check the boundary',
          message: activity.incorrectPredicateFeedback,
        });
      }
    }
  };

  const handleReset = () => {
    setPhase('subject');
    setSubjectSelection([]);
    setPredicateSelection([]);
    setCheckedState('idle');
    setFeedback(null);
    setErrorMsg(null);
    setShowHint(false);
    setHintResetNonce((n) => n + 1);
  };

  const handleRevealAnswer = () => {
    setSubjectSelection(activity.subjectTokenIds);
    setPredicateSelection(activity.predicateTokenIds);
    setPhase('done');
    setCheckedState('correct');
    setErrorMsg(null);
    setShowHint(false);
    setFeedback({
      status: 'correct',
      title: 'Answer revealed',
      message: activity.correctFeedback,
    });
    onSolved?.();
  };

  const handleTryAgain = () => {
    setCheckedState('idle');
    setFeedback(null);
    setErrorMsg(null);
  };

  // Sync state up to GuidedActivityDelegate when embedded
  useEffect(() => {
    if (!isEmbedded || !onDelegateChange) return;
    const primaryLabel =
      phase === 'subject'
        ? 'Confirm Subject'
        : phase === 'predicate'
          ? 'Confirm Predicate'
          : 'Done';

    onDelegateChange({
      hasSelection,
      canReset,
      checkedState,
      primaryLabel,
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
    phase,
    feedback,
    subjectSelection,
    predicateSelection,
  ]);

  const subjectTokens = activity.sentence.tokens.filter((t) => t.groupRole === 'subject');
  const predicateTokens = activity.sentence.tokens.filter((t) => t.groupRole === 'predicate');

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-heading text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4]">
          {activity.title}
        </h3>
        <p className="text-sm text-[#333333] dark:text-[#B4B9CE]">{activity.instruction}</p>
      </div>

      {/* Phase Banner */}
      <div
        className={[
          'rounded-[12px] border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold transition-colors',
          phase === 'subject'
            ? 'bg-[#FFF4D6] border-[#F59B19] text-[#263A70] dark:bg-[#2C2314] dark:border-[#B4771E] dark:text-[#F3EFE4]'
            : phase === 'predicate'
              ? 'bg-[#D9FAF5] border-[#1FA89A] text-[#263A70] dark:bg-[#132C2B] dark:border-[#227C74] dark:text-[#F3EFE4]'
              : 'bg-[#D9FAF5] border-[#1FA89A] text-[#0E5A42] dark:bg-[#132C2B] dark:border-[#227C74] dark:text-[#62D6C8]',
        ].join(' ')}
      >
        <span className="inline-flex items-center gap-1.5">
          {phase === 'subject' ? (
            <Layers className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {phase === 'subject'
              ? 'Part 1 of 2: Tap every word in the Subject (Who or What)'
              : phase === 'predicate'
                ? 'Part 2 of 2: Now tap every word in the Predicate (starts with the verb)'
                : 'Complete structure verified!'}
          </span>
        </span>
      </div>

      {/* Sentence Token Stage */}
      <div className="rounded-[16px] bg-white dark:bg-[#141A2B] border border-[#E5E2D9] dark:border-[#2E3859] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {activity.sentence.tokens.map((token, idx) => {
            const isConfirmedSubject =
              phase !== 'subject' && activity.subjectTokenIds.includes(token.id);
            const isConfirmedPredicate =
              phase === 'done' && activity.predicateTokenIds.includes(token.id);
            const isSelectedNow =
              (phase === 'subject' && subjectSelection.includes(token.id)) ||
              (phase === 'predicate' && predicateSelection.includes(token.id));

            // Answer marking
            let markingState: 'selected' | 'correct' | 'wrong' | 'normal' = 'normal';
            if (isConfirmedSubject || isConfirmedPredicate) {
              markingState = 'correct';
            } else if (checkedState === 'incorrect') {
              if (phase === 'subject' && subjectSelection.includes(token.id)) {
                markingState = activity.subjectTokenIds.includes(token.id) ? 'selected' : 'wrong';
              } else if (phase === 'predicate' && predicateSelection.includes(token.id)) {
                markingState = activity.predicateTokenIds.includes(token.id) ? 'selected' : 'wrong';
              }
            } else if (isSelectedNow) {
              markingState = 'selected';
            }

            const isDimmed = phase === 'done' && !isConfirmedSubject && !isConfirmedPredicate;

            return (
              <WordToken
                key={token.id}
                token={token}
                index={idx}
                isSelected={isSelectedNow}
                markingState={markingState}
                isDimmed={isDimmed}
                highlightedGroupRole={
                  isConfirmedSubject
                    ? 'subject'
                    : isConfirmedPredicate
                      ? 'predicate'
                      : null
                }
                showCategoryBadge={phase === 'done'}
                showHeadWordMarker={phase === 'done'}
                animateEntrance={false}
                onSelect={(t) => toggleToken(t.id)}
              />
            );
          })}
        </div>

        {phase !== 'done' && activity.hint ? (
          <ActivityHintBox
            hint={activity.hint}
            isOpen={showHint}
            onToggle={() => setShowHint((h) => !h)}
            onRevealAnswer={handleRevealAnswer}
            resetKey={`${activity.id}-${hintResetNonce}`}
            leftContent={
              <span className="tabular-nums">
                Selected words:{' '}
                <strong className="text-[#263A70] dark:text-[#F3EFE4]">{activeSelection.length}</strong>
              </span>
            }
          />
        ) : (
          <div className="pt-1 text-xs text-[#4B5C8A] dark:text-[#B4B9CE]">
            <span className="tabular-nums">
              Selected words:{' '}
              <strong className="text-[#263A70] dark:text-[#F3EFE4]">
                {phase === 'done'
                  ? activity.sentence.tokens.length
                  : activeSelection.length}
              </strong>
            </span>
          </div>
        )}
      </div>

      {/* Standalone controls (hidden when embedded in WordLaboratory) */}
      {!isEmbedded && phase !== 'done' ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            size="sm"
            onClick={handleCheck}
            disabled={activeSelection.length === 0}
          >
            {phase === 'subject' ? 'Confirm Subject' : 'Check Sentence Structure'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={subjectSelection.length === 0 && predicateSelection.length === 0}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Reset
          </Button>
        </div>
      ) : null}

      {/* Standalone feedback (hidden when embedded in WordLaboratory) */}
      {!isEmbedded && errorMsg ? (
        <div ref={feedbackRef}>
          <PracticeFeedback
            status="try-again"
            title="Check the boundary"
            message={errorMsg}
          />
        </div>
      ) : null}

      {/* Structural Card Reveal on Completion */}
      {phase === 'done' ? (
        <div ref={feedbackRef} className="space-y-3">
          {!isEmbedded ? (
            <PracticeFeedback
              status="correct"
              title="Both parts identified!"
              message={activity.correctFeedback}
            />
          ) : null}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <WordGroup
              role="subject"
              tokens={subjectTokens}
              headWord={activity.sentence.structureSummary.subjectHeadWord}
            />
            <WordGroup
              role="predicate"
              tokens={predicateTokens}
              headWord={activity.sentence.structureSummary.predicateHeadWord}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
};
