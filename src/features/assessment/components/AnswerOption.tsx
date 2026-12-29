/**
 * ============================================================================
 * GRAMMAR QUEST — REUSABLE ANSWER OPTION COMPONENT
 * ============================================================================
 * Touch-friendly (>= 48px) multiple-choice option row.
 * Uses strictly neutral selected styling prior to submission—no correctness
 * colours, icons, or hints are ever displayed during active testing.
 * ============================================================================
 */

import React from 'react';

export interface AnswerOptionProps {
  optionId: string;
  optionIndex: number;
  text: string;
  isSelected: boolean;
  disabled?: boolean;
  onSelect: (optionId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  optionId,
  optionIndex,
  text,
  isSelected,
  disabled = false,
  onSelect,
}) => {
  const letter = OPTION_LETTERS[optionIndex] ?? String(optionIndex + 1);

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      disabled={disabled}
      onClick={() => onSelect(optionId)}
      className={[
        'w-full min-h-[48px] px-3.5 py-3 rounded-[14px] border text-left',
        'flex items-start gap-3 transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#F6B93B]',
        disabled ? 'cursor-default opacity-80' : 'cursor-pointer',
        isSelected
          ? 'bg-[#FFF1D5] dark:bg-[#2C2314] border-[#263A70] dark:border-[#F6B93B] ring-1 ring-[#263A70] dark:ring-[#F6B93B]'
          : 'bg-[#FDFCF9] dark:bg-[#141A2B] border-[#E5E2D9] dark:border-[#3A466D] hover:bg-[#FFF9EC] dark:hover:bg-[#232B45] hover:border-[#CFC9BA] dark:hover:border-[#52608D]',
      ].join(' ')}
    >
      <span
        aria-hidden="true"
        className={[
          'w-7 h-7 rounded-[8px] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 transition-colors',
          isSelected
            ? 'bg-[#263A70] text-white dark:bg-[#F6B93B] dark:text-[#141A2B]'
            : 'bg-[#F5F2EA] dark:bg-[#232B45] text-[#263A70] dark:text-[#F3EFE4] border border-[#E5E2D9] dark:border-[#3A466D]',
        ].join(' ')}
      >
        {letter}
      </span>

      <span className="flex-1 text-sm sm:text-[15px] font-medium text-[#263A70] dark:text-[#F3EFE4] leading-snug pt-0.5">
        {text}
      </span>
    </button>
  );
};
