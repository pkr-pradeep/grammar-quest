/**
 * ============================================================================
 * GRAMMAR QUEST — SENTENCE BUILDER ACTIVITY (LAB C)
 * ============================================================================
 * Students tap scrambled word tiles to assemble a sentence in order, see the
 * Subject and Predicate structure reveal on check, and receive immediate feedback.
 * Supports the 3-Layer Deck Guided architecture via GuidedActivityDelegate.
 * ============================================================================
 */

import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { SentenceConstructionActivity } from '../../../schemas/grammarEngine.schema';
import { Button } from '../../../components';
import { WordTile } from './WordTile';
import { PracticeFeedback } from './PracticeFeedback';
import { ActivityCharacterNote, ActivityHintBox } from './ActivityCharacterNote';
import { playLearningFeedback } from '../../../services/feedback/feedbackService';
import type { GuidedActivityDelegate, GuidedFeedbackData } from './guidedTypes';

export interface SentenceBuilderProps {
  activity: SentenceConstructionActivity;
  isActive?: boolean;
  onSolved?: () => void;
  isEmbedded?: boolean;
  onDelegateChange?: (delegate: GuidedActivityDelegate) => void;
}

export const SentenceBuilder: React.FC<SentenceBuilderProps> = ({
  activity,
  isActive = true,
  onSolved,
  isEmbedded = false,
  onDelegateChange,
}) => {
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<GuidedFeedbackData | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintResetNonce, setHintResetNonce] = useState(0);

  const tileMap = new Map(activity.tiles.map((t) => [t.id, t]));
  const remainingTiles = activity.tiles.filter((t) => !placedIds.includes(t.id));
  const hasSelection = placedIds.length > 0;
  const canReset = placedIds.length > 0 || checkedState !== 'idle';
  const allPlaced = placedIds.length === activity.tiles.length;

  const handleAddTile = (id: string) => {
    if (checkedState === 'correct') return;
    setCheckedState('idle');
    setFeedback(null);
    setPlacedIds((prev) => [...prev, id]);
  };

  const handleRemoveTile = (id: string) => {
    if (checkedState === 'correct') return;
    setCheckedState('idle');
    setFeedback(null);
    setPlacedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleCheck = () => {
    const isExact =
      placedIds.length === activity.correctOrderIds.length &&
      activity.correctOrderIds.every((id, idx) => placedIds[idx] === id);

    if (isExact) {
      playLearningFeedback('correct');
      setCheckedState('correct');
      setFeedback({
        status: 'correct',
        title: activity.correctTitle ?? 'Clear sentence constructed',
        message: activity.correctFeedback,
      });
      onSolved?.();
    } else {
      playLearningFeedback('incorrect');
      setCheckedState('incorrect');
      setFeedback({
        status: 'try-again',
        title: activity.incorrectTitle ?? 'Check the word order',
        message: activity.incorrectFeedback,
      });
    }
  };

  const handleReset = () => {
    setPlacedIds([]);
    setCheckedState('idle');
    setFeedback(null);
    setShowHint(false);
    setHintResetNonce((n) => n + 1);
  };

  const handleRevealAnswer = () => {
    setPlacedIds(activity.correctOrderIds);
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
      primaryLabel: 'Check Sentence',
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
    placedIds,
  ]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-heading text-base sm:text-lg font-semibold text-[#263A70] dark:text-[#F3EFE4]">
          {activity.title}
        </h3>
        <p className="text-sm text-[#333333] dark:text-[#E5E2D9]">{activity.instruction}</p>
        <p className="text-xs font-medium text-[#4B5C8A] dark:text-[#B4B9CE]">{activity.promptContext}</p>
      </div>

      {activity.characterTip ? (
        <ActivityCharacterNote
          tip={activity.characterTip}
          eventId={`activity:${activity.id}:character-tip`}
          isActive={isActive}
        />
      ) : null}

      {/* Sentence Assembly Tray */}
      <div className="rounded-[16px] bg-white dark:bg-[#1B2238] border-2 border-dashed border-[#CFC9BA] dark:border-[#3A466D] p-4 min-h-[76px] flex flex-wrap items-center gap-2">
        {placedIds.length === 0 ? (
          <span className="text-xs sm:text-sm text-[#5A6478] dark:text-[#B4B9CE]">
            Tap word tiles below in order to build your sentence here…
          </span>
        ) : (
          placedIds.map((id) => {
            const tile = tileMap.get(id);
            if (!tile) return null;
            return (
              <WordTile
                key={tile.id}
                text={tile.text}
                category={checkedState === 'correct' ? tile.category : undefined}
                tone={checkedState === 'correct' ? tile.groupRole : 'active'}
                onClick={() => handleRemoveTile(tile.id)}
                ariaLabel={`Remove ${tile.text}`}
              />
            );
          })
        )}
      </div>

      {/* Scrambled Tile Bank */}
      {remainingTiles.length > 0 ? (
        <div className="rounded-[16px] bg-[#FDFCF9] dark:bg-[#141A2B] border border-[#E5E2D9] dark:border-[#2E3859] p-3.5 space-y-2">
          <p className="text-xs font-medium text-[#4B5C8A] dark:text-[#B4B9CE]">Available word tiles:</p>
          <div className="flex flex-wrap gap-2">
            {remainingTiles.map((tile) => (
              <WordTile
                key={tile.id}
                text={tile.text}
                onClick={() => handleAddTile(tile.id)}
              />
            ))}
          </div>
        </div>
      ) : null}

      {activity.hint && checkedState !== 'correct' ? (
        <ActivityHintBox
          hint={activity.hint}
          isOpen={showHint}
          onToggle={() => setShowHint((h) => !h)}
          onRevealAnswer={handleRevealAnswer}
          resetKey={`${activity.id}-${hintResetNonce}`}
        />
      ) : null}

      {/* Standalone controls (hidden when embedded in WordLaboratory) */}
      {!isEmbedded ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" size="sm" onClick={handleCheck} disabled={!allPlaced}>
            Check Sentence
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={placedIds.length === 0}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Clear
          </Button>
        </div>
      ) : null}

      {/* Feedback & Subject/Predicate Split Reveal */}
      {checkedState === 'correct' ? (
        <div className="space-y-3">
          {!isEmbedded ? (
            <PracticeFeedback
              status="correct"
              title={activity.correctTitle ?? 'Clear sentence constructed'}
              message={activity.correctFeedback}
            />
          ) : null}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-[12px] bg-[#FFF4D6] dark:bg-[#2C2314] border border-[#F59B19] dark:border-[#B4771E] p-3">
              <span className="text-xs font-semibold text-[#8A4B08] dark:text-[#F6B93B]">
                {activity.part1Label ?? 'Subject'}:
              </span>
              <p className="font-semibold text-[#263A70] dark:text-[#F3EFE4] mt-0.5">{activity.subjectText}</p>
            </div>
            <div className="rounded-[12px] bg-[#D7F5EE] dark:bg-[#132C2B] border border-[#1FA89B] dark:border-[#227C74] p-3">
              <span className="text-xs font-semibold text-[#0A5C55] dark:text-[#62D6C8]">
                {activity.part2Label ?? 'Predicate'}:
              </span>
              <p className="font-semibold text-[#263A70] dark:text-[#F3EFE4] mt-0.5">{activity.predicateText}</p>
            </div>
          </div>
        </div>
      ) : null}

      {!isEmbedded && checkedState === 'incorrect' ? (
        <PracticeFeedback
          status="try-again"
          title={activity.incorrectTitle ?? 'Check the word order'}
          message={activity.incorrectFeedback}
        />
      ) : null}
    </div>
  );
};
