/**
 * ============================================================================
 * GRAMMAR QUEST — PRACTICE FEEDBACK COMPONENT
 * ============================================================================
 * Immediate, non-shaming explanatory feedback for guided practice activities.
 * Strictly separate from future post-submit assessment review behaviour.
 * ============================================================================
 */

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Info } from 'lucide-react';

export interface PracticeFeedbackProps {
  status: 'correct' | 'try-again' | 'info';
  title: string;
  message: string;
}

export const PracticeFeedback: React.FC<PracticeFeedbackProps> = ({
  status,
  title,
  message,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const styles =
    status === 'correct'
      ? 'bg-[#D9FAF5] border-[#65D8CA] text-[#263A70] dark:bg-[#132C2B] dark:border-[#227C74] dark:text-[#F3EFE4]'
      : status === 'try-again'
        ? 'bg-[#FEE8E7] border-[#F7C2BF] text-[#263A70] dark:bg-[#311A1D] dark:border-[#7F3439] dark:text-[#F3EFE4]'
        : 'bg-[#FFF1D5] border-[#F2DFB6] text-[#263A70] dark:bg-[#2C2314] dark:border-[#6E5322] dark:text-[#F3EFE4]';

  const Icon = status === 'correct' ? CheckCircle2 : Info;
  const iconColor =
    status === 'correct'
      ? 'text-[#0F766E] dark:text-[#62D6C8]'
      : status === 'try-again'
        ? 'text-[#9E2A25] dark:text-[#F5897E]'
        : 'text-[#A15C00] dark:text-[#F6B93B]';

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-[14px] border p-3.5 flex items-start gap-2.5 ${styles}`}
    >
      <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
      <div className="space-y-0.5 min-w-0">
        <p className="text-sm font-semibold text-[#263A70] dark:text-[#F3EFE4]">{title}</p>
        <p className="text-sm sm:text-[15px] text-[#333333] dark:text-[#E5E2D9] leading-relaxed">{message}</p>
      </div>
    </motion.div>
  );
};
