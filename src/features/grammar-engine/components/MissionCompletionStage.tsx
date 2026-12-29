/**
 * ============================================================================
 * GRAMMAR QUEST — STAGE 10: MISSION COMPLETION CELEBRATION
 * ============================================================================
 * Displays Mira, Arjun, and ShukaJi celebrating beside the repaired noticeboard,
 * summarises what the learner mastered, shows the healthy reward milestone,
 * and confirms local IndexedDB progress persistence.
 * ============================================================================
 */

import React from 'react';
import { useReducedMotion } from 'motion/react';
import { Award, CheckCircle2, ClipboardCheck, Home, ShieldCheck, Sparkles } from 'lucide-react';
import type { MissionCompletionSummary } from '../../../schemas/grammarEngine.schema';
import type { AssessmentAttemptRecord } from '../../../schemas/assessment.schema';
import { AppShellFooter, Button, CourtyardNoticeboardScene } from '../../../components';
import { SpeakerPortrait } from '../speakerTheme';
import { playLearningFeedback } from '../../../services/feedback/feedbackService';
import { useFeedbackEvent } from '../../../hooks/useFeedbackEvent';

export interface MissionCompletionStageProps {
  missionId: string;
  missionTitle: string;
  summary: MissionCompletionSummary;
  assessmentAttempt?: AssessmentAttemptRecord | null;
  onStartAssessment?: () => void;
  onReturnHome: () => void;
  onReviewLesson: () => void;
}

export const MissionCompletionStage: React.FC<MissionCompletionStageProps> = ({
  missionId,
  missionTitle,
  summary,
  assessmentAttempt,
  onStartAssessment,
  onReturnHome,
  onReviewLesson,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isAssessmentSubmitted = assessmentAttempt?.status === 'submitted';

  useFeedbackEvent(
    `mission:${missionId}:complete`,
    () => playLearningFeedback('complete', `mission:${missionId}:complete`),
  );

  return (
    <div className="space-y-4">
      {/* Repaired Courtyard Scene */}
      <CourtyardNoticeboardScene
        mode="repaired"
        sceneVariant={summary.sceneVariant ?? 'noticeboard'}
      />

      {/* Completion Summary Card */}
      <section
        aria-label="Lesson completed"
        className="rounded-[20px] bg-white dark:bg-[#1B2238] border border-[#E5E2D9] dark:border-[#2E3859] p-4 sm:p-6 space-y-4"
      >
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D9FAF5] dark:bg-[#132C2B] border border-[#65D8CA] dark:border-[#227C74] text-xs font-semibold text-[#0E5A42] dark:text-[#62D6C8]">
              <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Lesson Complete</span>
            </div>

            <div className="flex items-center -space-x-2" aria-hidden="true">
              <SpeakerPortrait
                characterId="mira"
                expression="celebrating"
                pose="celebrating"
                animatePop={!prefersReducedMotion}
                popDelayMs={0}
              />
              <SpeakerPortrait
                characterId="arjun"
                expression="happy"
                pose="celebrating"
                animatePop={!prefersReducedMotion}
                popDelayMs={110}
              />
              <SpeakerPortrait
                characterId="shuka"
                expression="celebrating"
                pose="celebrating"
                animatePop={!prefersReducedMotion}
                popDelayMs={220}
              />
            </div>
          </div>

          <h2 className="font-heading text-xl sm:text-2xl font-semibold text-[#263A70] dark:text-[#F3EFE4]">
            {summary.headline}
          </h2>
          <p className="text-sm sm:text-base text-[#333333] dark:text-[#E5E2D9] leading-snug">
            {summary.celebrationMessage}
          </p>
        </div>

        {/* What You Learned */}
        <div className="rounded-[16px] bg-[#FFF1D5] dark:bg-[#2C2314] border border-[#F2DFB6] dark:border-[#B4771E] p-3.5 sm:p-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#A15C00] dark:text-[#F6B93B]">
            What you learned in {missionTitle}
          </p>
          <ul className="space-y-1.5">
            {summary.learnedPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 text-xs sm:text-sm font-medium text-[#263A70] dark:text-[#F3EFE4]"
              >
                <CheckCircle2
                  className="w-4 h-4 text-[#1FA89A] dark:text-[#62D6C8] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Repaired Messages / Records */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#4B5C8A] dark:text-[#B4B9CE]">
            {summary.restoredSectionLabel ?? 'Messages restored on the school noticeboard:'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {summary.repairedMessages.map((msg) => (
              <div
                key={msg}
                className="rounded-[12px] bg-[#FDFCF9] dark:bg-[#141A2B] border border-[#E5E2D9] dark:border-[#2E3859] px-3 py-2 text-xs sm:text-sm font-medium text-[#263A70] dark:text-[#F3EFE4]"
              >
                “{msg}”
              </div>
            ))}
          </div>
        </div>

        {/* Healthy Learning Milestone */}
        <div className="rounded-[14px] bg-[#D9FAF5] dark:bg-[#132C2B] border border-[#A8E8DF] dark:border-[#227C74] px-3.5 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#263A70] dark:text-[#62D6C8]">
          <Sparkles className="w-4 h-4 text-[#0F766E] dark:text-[#62D6C8] shrink-0" aria-hidden="true" />
          <span>Milestone earned: {summary.rewardLabel}</span>
        </div>

        {/* Local Save Confirmation */}
        <div className="flex items-center gap-2 text-xs text-[#4B5C8A] dark:text-[#B4B9CE] pt-1 border-t border-[#E5E2D9] dark:border-[#2E3859]">
          <ShieldCheck className="w-4 h-4 text-[#1FA89A] dark:text-[#62D6C8] shrink-0" aria-hidden="true" />
          <span>Your lesson progress is saved locally on this device.</span>
        </div>

      </section>

      {/* Region E: Reserved Bottom Action Region */}
      <AppShellFooter>
        <div className="max-w-[920px] mx-auto px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={onReturnHome}
              leftIcon={<Home className="w-4 h-4" />}
            >
              Back to Home
            </Button>
            <Button variant="secondary" size="sm" onClick={onReviewLesson}>
              Review Lesson
            </Button>
          </div>

          {onStartAssessment ? (
            <Button
              variant="navy"
              size="sm"
              onClick={onStartAssessment}
              leftIcon={<ClipboardCheck className="w-4 h-4" />}
            >
              {isAssessmentSubmitted && assessmentAttempt.score !== null
                ? `View Test Results (${assessmentAttempt.score}/${assessmentAttempt.totalQuestions})`
                : 'Take Lesson Test'}
            </Button>
          ) : null}
        </div>
      </AppShellFooter>
    </div>
  );
};
