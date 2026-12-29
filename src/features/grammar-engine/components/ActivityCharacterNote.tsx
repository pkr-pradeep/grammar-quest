/**
 * ============================================================================
 * GRAMMAR QUEST — ACTIVITY CHARACTER NOTE & HINT CONTROLS
 * ============================================================================
 * Compact, accessible helper strips used inside interactive Guided & Practice
 * activities so Mira, Arjun, and ShukaJi provide natural encouragement and hints.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import { Eye, HelpCircle } from 'lucide-react';
import type { ActivityCharacterTip } from '../../../schemas/grammarEngine.schema';
import { useAppScroll } from '../../../components';
import { SPEAKER_THEMES, SpeakerPortrait } from '../speakerTheme';
import { playCharacterDialogue, playLearningFeedback } from '../../../services/feedback/feedbackService';
import { useFeedbackEvent } from '../../../hooks/useFeedbackEvent';

export const ActivityCharacterNote: React.FC<{
  tip: ActivityCharacterTip;
  eventId: string;
  isActive?: boolean;
}> = ({ tip, eventId, isActive = true }) => {
  const theme = SPEAKER_THEMES[tip.characterId];
  useFeedbackEvent(
    isActive ? `${eventId}:${tip.characterId}` : null,
    () => playCharacterDialogue(tip.characterId, eventId),
  );

  return (
    <div
      className="rounded-[14px] px-3 py-2.5 flex items-center gap-2.5"
      style={{
        backgroundColor: theme.tintVar,
        border: `1.5px solid ${theme.borderVar}`,
      }}
    >
      <SpeakerPortrait
        characterId={tip.characterId}
        expression={tip.expression ?? 'explaining'}
        pose="explaining"
        sizePx={40}
        ringWidthPx={2}
      />
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className="font-character px-1.5 py-0.5 rounded-[6px] text-white text-[13px] leading-none"
            style={{ backgroundColor: theme.solid }}
          >
            {theme.name}
          </span>
          <span
            className="text-xs font-semibold leading-none"
            style={{ color: theme.fgVar }}
          >
            {theme.roleLabel}
          </span>
        </div>
        <p className="text-sm sm:text-[15px] text-[#263A70] dark:text-[#F3EFE4] leading-[1.45] font-medium">
          {tip.quote}
        </p>
      </div>
    </div>
  );
};

export interface ActivityHintBoxProps {
  hint: string;
  isOpen: boolean;
  onToggle: () => void;
  /** Optional callback to reveal the answer after 3 hint tries. */
  onRevealAnswer?: () => void;
  /** Reset key/nonce (e.g. activity ID + reset counter) to clear hint tries on reset. */
  resetKey?: string | number;
  /** Optional left slot aligned opposite the hint link (e.g. selected word counter). */
  leftContent?: React.ReactNode;
  /** Number of hint tries required before "Reveal answer" replaces "Need a hint?" (default: 3). */
  maxHintTries?: number;
}

export const ActivityHintBox: React.FC<ActivityHintBoxProps> = ({
  hint,
  isOpen,
  onToggle,
  onRevealAnswer,
  resetKey,
  leftContent,
  maxHintTries = 3,
}) => {
  const { scrollContainerRef } = useAppScroll();
  const hintBoxRef = useRef<HTMLDivElement | null>(null);
  const [hintTries, setHintTries] = useState(0);
  const [highlightNonce, setHighlightNonce] = useState(0);
  const [isHighlighted, setIsHighlighted] = useState(false);

  // Reset hint try counter & highlight state when activity changes or resets
  useEffect(() => {
    setHintTries(0);
    setHighlightNonce(0);
    setIsHighlighted(false);
  }, [resetKey]);

  const canRevealAnswer = Boolean(onRevealAnswer) && hintTries >= maxHintTries;

  // Auto-scroll (up or down) to actual hint text and highlight its border
  useEffect(() => {
    if (!isOpen || highlightNonce === 0) return;

    setIsHighlighted(true);
    const timer = window.setTimeout(() => {
      setIsHighlighted(false);
    }, 2400);

    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = hintBoxRef.current;
        if (!el) return;

        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
        const container = scrollContainerRef?.current;

        if (container) {
          const containerRect = container.getBoundingClientRect();
          const elRect = el.getBoundingClientRect();
          const elTopInContainer =
            elRect.top - containerRect.top + container.scrollTop;
          const viewHeight = container.clientHeight;
          const elHeight = elRect.height;
          const availableHeight = Math.max(120, viewHeight - 56);
          const desiredTop = Math.max(
            0,
            elTopInContainer - Math.max(20, (availableHeight - elHeight) / 2),
          );
          container.scrollTo({ top: desiredTop, behavior });
        } else {
          el.scrollIntoView({ behavior, block: 'center' });
        }
      });
    });

    return () => {
      window.clearTimeout(timer);
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [isOpen, highlightNonce, scrollContainerRef]);

  const handleToggle = () => {
    if (canRevealAnswer && onRevealAnswer) {
      playLearningFeedback('correct');
      onRevealAnswer();
      return;
    }

    if (!isOpen) {
      playLearningFeedback('hint');
      setHintTries((count) => count + 1);
      setHighlightNonce((n) => n + 1);
    }
    onToggle();
  };

  return (
    <div className="space-y-2">
      <div
        className={[
          'flex flex-wrap items-center gap-2',
          leftContent ? 'justify-between pt-1' : 'justify-start',
        ].join(' ')}
      >
        {leftContent ? <div className="text-xs text-[#4B5C8A] dark:text-[#B4B9CE]">{leftContent}</div> : null}

        <button
          type="button"
          data-tour="guided-hint-trigger"
          onClick={handleToggle}
          aria-expanded={canRevealAnswer ? undefined : isOpen}
          className={[
            'inline-flex items-center gap-1.5 min-h-[44px] px-2 rounded-[10px] text-xs font-semibold cursor-pointer transition-colors touch-manipulation',
            canRevealAnswer
              ? 'text-[#1B2250] bg-[#FEF3C7]/70 hover:bg-[#FDE68A]/80 underline decoration-[#D97706] decoration-2 underline-offset-4 font-bold dark:text-[#F6B93B] dark:bg-[#2C2314] dark:hover:bg-[#3A2E1B] dark:decoration-[#F6B93B]'
              : 'text-[#263A70] hover:bg-[#FFF1D5]/70 hover:underline dark:text-[#F6B93B] dark:hover:bg-[#2C2314]/80',
          ].join(' ')}
        >
          {canRevealAnswer ? (
            <>
              <Eye className="w-4 h-4 shrink-0 text-[#B45309] dark:text-[#F6B93B]" aria-hidden="true" />
              <span>Reveal answer</span>
            </>
          ) : (
            <>
              <HelpCircle className="w-4 h-4 shrink-0 text-[#A15C00] dark:text-[#F6B93B]" aria-hidden="true" />
              <span>{isOpen ? 'Hide hint' : 'Need a hint?'}</span>
            </>
          )}
        </button>
      </div>

      {isOpen ? (
        <div
          ref={hintBoxRef}
          tabIndex={-1}
          className={[
            'rounded-[10px] px-3 py-2.5 text-[#333333] dark:text-[#F3EFE4] leading-snug transition-all duration-300 space-y-1 outline-none',
            isHighlighted
              ? 'bg-[#FFF4D6] border-2 border-[#D97706] ring-4 ring-[#F6B73C]/45 shadow-[0_6px_18px_rgba(217,119,6,0.2)] dark:bg-[#2C2314] dark:border-[#F6B93B] dark:ring-[#F6B93B]/30'
              : 'bg-[#FFF1D5] border-2 border-[#E9A62B] dark:bg-[#2C2314] dark:border-[#B4771E]',
          ].join(' ')}
        >
          {onRevealAnswer ? (
            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#9A5B00] dark:text-[#F6B93B]">
              <span>
                Hint ({Math.min(hintTries, maxHintTries)} of {maxHintTries})
              </span>
              {canRevealAnswer ? (
                <button
                  type="button"
                  onClick={onToggle}
                  className="underline hover:text-[#1B2250] dark:hover:text-[#F3EFE4] cursor-pointer px-1"
                >
                  Hide
                </button>
              ) : null}
            </div>
          ) : null}
          <p className="text-sm sm:text-[15px]">{hint}</p>
        </div>
      ) : null}
    </div>
  );
};
