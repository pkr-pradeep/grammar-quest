/**
 * ============================================================================
 * GRAMMAR QUEST — IDENTIFY GROUP ACTIVITY (LAB A)
 * ============================================================================
 * Reusable activity where students tap individual words belonging to the
 * target grammatical group (Subject, Predicate, Finite Verb, etc.), check
 * their selection, and receive immediate explanatory feedback.
 * Supports the 3-Layer Deck Guided architecture via GuidedActivityDelegate.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { IdentifyGroupActivity as IdentifyGroupActivityData } from '../../../schemas/grammarEngine.schema';
import { Button } from '../../../components';
import { WordToken } from './WordToken';
import { WordGroup } from './WordGroup';
import { PracticeFeedback } from './PracticeFeedback';
import { ActivityCharacterNote, ActivityHintBox } from './ActivityCharacterNote';
import { playLearningFeedback } from '../../../services/feedback/feedbackService';
import type { GuidedActivityDelegate, GuidedFeedbackData } from './guidedTypes';

export interface IdentifyGroupActivityProps {
  activity: IdentifyGroupActivityData;
  isActive?: boolean;
  onSolved?: () => void;
  isEmbedded?: boolean;
  onDelegateChange?: (delegate: GuidedActivityDelegate) => void;
}

export const IdentifyGroupActivity: React.FC<IdentifyGroupActivityProps> = ({
  activity,
  isActive = true,
  onSolved,
  isEmbedded = false,
  onDelegateChange,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<GuidedFeedbackData | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintResetNonce, setHintResetNonce] = useState(0);

  const feedbackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isEmbedded && checkedState !== 'idle') {
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [checkedState, isEmbedded]);

  const hasSelection = selectedIds.length > 0;
  const canReset = selectedIds.length > 0 || checkedState !== 'idle';

  const toggleToken = (tokenId: string) => {
    if (checkedState === 'correct') return;
    setCheckedState('idle');
    setFeedback(null);
    setSelectedIds((prev) =>
      prev.includes(tokenId) ? prev.filter((id) => id !== tokenId) : [...prev, tokenId],
    );
  };

  const handleCheck = () => {
    const selectedSet = new Set(selectedIds);
    const correctSet = new Set(activity.correctTokenIds);
    const isExactMatch =
      selectedSet.size === correctSet.size &&
      [...correctSet].every((id) => selectedSet.has(id));

    if (isExactMatch) {
      playLearningFeedback('correct');
      setCheckedState('correct');
      setFeedback({
        status: 'correct',
        title: activity.correctTitle ?? 'Correct group selected',
        message: activity.correctFeedback,
      });
      onSolved?.();
    } else {
      playLearningFeedback('incorrect');
      setCheckedState('incorrect');
      setFeedback({
        status: 'try-again',
        title: activity.incorrectTitle ?? 'Check the boundary',
        message: activity.incorrectFeedback,
      });
    }
  };

  const handleReset = () => {
    setSelectedIds([]);
    setCheckedState('idle');
    setFeedback(null);
    setShowHint(false);
    setHintResetNonce((n) => n + 1);
  };

  const handleRevealAnswer = () => {
    setSelectedIds(activity.correctTokenIds);
    setCheckedState('correct');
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
    selectedIds,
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

      {activity.characterTip ? (
        <ActivityCharacterNote
          tip={activity.characterTip}
          eventId={`activity:${activity.id}:character-tip`}
          isActive={isActive}
        />
      ) : null}

      {/* Tap-to-select sentence tokens */}
      <div className="rounded-[16px] bg-white dark:bg-[#141A2B] border border-[#E5E2D9] dark:border-[#2E3859] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {activity.sentence.tokens.map((token, idx) => {
            const isSelected = selectedIds.includes(token.id);
            const isCorrectRole = activity.correctTokenIds.includes(token.id);

            let markingState: 'selected' | 'correct' | 'wrong' | 'normal' = 'normal';
            if (checkedState === 'correct') {
              markingState = isCorrectRole ? 'correct' : 'normal';
            } else if (checkedState === 'incorrect') {
              markingState =
                isSelected && !isCorrectRole
                  ? 'wrong'
                  : isSelected
                    ? 'selected'
                    : 'normal';
            } else if (isSelected) {
              markingState = 'selected';
            }

            const isDimmed = checkedState === 'correct' && !isCorrectRole;

            return (
              <WordToken
                key={token.id}
                token={token}
                index={idx}
                isSelected={isSelected}
                markingState={markingState}
                isDimmed={isDimmed}
                showCategoryBadge={checkedState === 'correct'}
                showHeadWordMarker={checkedState === 'correct'}
                animateEntrance={false}
                onSelect={(t) => toggleToken(t.id)}
              />
            );
          })}
        </div>

        {checkedState !== 'correct' && activity.hint ? (
          <ActivityHintBox
            hint={activity.hint}
            isOpen={showHint}
            onToggle={() => setShowHint((h) => !h)}
            onRevealAnswer={handleRevealAnswer}
            resetKey={`${activity.id}-${hintResetNonce}`}
            leftContent={
              <span className="tabular-nums">
                Selected words: <strong className="text-[#263A70] dark:text-[#F3EFE4]">{selectedIds.length}</strong>
              </span>
            }
          />
        ) : (
          <div className="pt-1 text-xs text-[#4B5C8A] dark:text-[#B4B9CE]">
            <span className="tabular-nums">
              Selected words: <strong className="text-[#263A70] dark:text-[#F3EFE4]">{selectedIds.length}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Standalone controls (hidden when embedded in WordLaboratory) */}
      {!isEmbedded ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            size="sm"
            onClick={handleCheck}
            disabled={selectedIds.length === 0}
          >
            Check Answer
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={selectedIds.length === 0 && checkedState === 'idle'}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Clear
          </Button>
        </div>
      ) : null}

      {/* Standalone feedback (hidden when embedded in WordLaboratory) */}
      {!isEmbedded && checkedState === 'correct' ? (
        <div ref={feedbackRef} className="space-y-3">
          <PracticeFeedback
            status="correct"
            title={activity.correctTitle ?? 'Correct group selected'}
            message={activity.correctFeedback}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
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

      {!isEmbedded && checkedState === 'incorrect' ? (
        <div ref={feedbackRef}>
          <PracticeFeedback
            status="try-again"
            title={activity.incorrectTitle ?? 'Check the boundary'}
            message={activity.incorrectFeedback}
          />
        </div>
      ) : null}
    </div>
  );
};
