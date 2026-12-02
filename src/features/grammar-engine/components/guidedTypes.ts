/**
 * ============================================================================
 * GRAMMAR QUEST — GUIDED ACTIVITY DELEGATE CONTRACT
 * ============================================================================
 * Shared contract connecting interactive activity views (A–F) with the
 * outer 3-layer Guided shell in WordLaboratory.
 * ============================================================================
 */

export interface GuidedFeedbackData {
  status: 'correct' | 'try-again';
  title: string;
  message: string;
}

export interface GuidedActivityDelegate {
  /** True when the learner has an active selection, placed tiles, or chosen option */
  hasSelection: boolean;
  /** True when learner can reset the current task state */
  canReset: boolean;
  /** Current check / validation state */
  checkedState: 'idle' | 'correct' | 'incorrect';
  /** Primary action button label (defaults to 'Check Answer') */
  primaryLabel?: string;
  /** Feedback payload for the sliding middle-layer sheet */
  feedback: GuidedFeedbackData | null;
  /** Trigger answer verification when user taps primary button in idle state */
  onCheck: () => void;
  /** Trigger reset/clear when user taps left 56x56 icon button */
  onReset: () => void;
  /** Dismiss feedback sheet and resume editing when user taps 'Try again' */
  onTryAgain?: () => void;
}
