/**
 * ============================================================================
 * GRAMMAR QUEST — STUDENT SECTION VIEWS (LESSONS EXPLORER, GUIDE, MY PROGRESS)
 * ============================================================================
 * Renders:
 *  - Lessons section -> Structured TopicExplorer (all 22 grammar lessons)
 *  - Guide section -> Tiled-floor GuideView (Parts of speech, Rules, Glossary, Settings)
 *  - Progress section -> Dynamic locally-saved progress & gated Test actions
 * ============================================================================
 */

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock } from 'lucide-react';
import type {
  AppSection,
  PlaceholderMissionSummary,
  StudentProgressRecord,
} from '../../schemas/lesson.schema';
import type { AssessmentAttemptRecord } from '../../schemas/assessment.schema';
import {
  Badge,
  Button,
  Card,
  MissionIllustration,
} from '../../components';
import { TopicExplorer } from '../missions/TopicExplorer';
import { ProgressView } from '../progress/ProgressView';
import { GuideView } from '../guide/GuideView';

interface FoundationSectionViewProps {
  section: Exclude<AppSection, 'home'>;
  progress: StudentProgressRecord;
  assessmentAttemptsByMission?: Record<string, AssessmentAttemptRecord>;
  previewMission: PlaceholderMissionSummary | null;
  onClearPreview: () => void;
  onSelectPreview: (mission: PlaceholderMissionSummary) => void;
  onStartLesson: (missionId: string) => void;
  onOpenAssessment?: (missionId: string) => void;
  onOpenLessons?: () => void;
  onBackHome: () => void;
  onStartTour?: () => void;
}

export const FoundationSectionView: React.FC<FoundationSectionViewProps> = ({
  section,
  progress,
  assessmentAttemptsByMission = {},
  previewMission,
  onClearPreview,
  onSelectPreview,
  onStartLesson,
  onOpenAssessment,
  onOpenLessons,
  onBackHome,
  onStartTour,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      {Boolean(previewMission) ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onClearPreview();
              onBackHome();
            }}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
          >
            Back to Home
          </Button>
        </div>
      ) : null}

      {/* Upcoming Preview Fallback (if directly navigated) */}
      {previewMission ? (
        <Card surface="cream" padding="md" elevated className="sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-[16px] bg-white dark:bg-[#1E2640] border border-[#F2DFB6] dark:border-[#6E5322] flex items-center justify-center shrink-0">
              <MissionIllustration
                kind={previewMission.iconKind}
                className="w-12 h-12 sm:w-14 sm:h-14"
              />
            </div>
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="neutral">Coming soon</Badge>
                {previewMission.estimatedMinutes ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5C8A] dark:text-[#B4B9CE] tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    Estimated time: {previewMission.estimatedMinutes} min
                  </span>
                ) : null}
              </div>
              <h1 className="font-heading text-xl sm:text-2xl font-semibold text-[#263A70] dark:text-[#F3EFE4]">
                {previewMission.title}
              </h1>
              <p className="text-sm font-medium text-[#A15C00] dark:text-[#FFC64B]">
                {previewMission.topicLabel}
              </p>
            </div>
          </div>

          <Card surface="white" padding="md" className="space-y-2">
            <p className="text-sm sm:text-base text-[#333333] dark:text-[#E5E2D9]">
              {previewMission.shortDescription}
            </p>
            <p className="text-sm text-[#4B5C8A] dark:text-[#B4B9CE]">
              This lesson is not available yet. Please check back soon.
            </p>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button variant="navy" onClick={() => onClearPreview()}>
              Back to Lessons
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Lessons Page */}
      {section === 'missions' && !previewMission ? (
        <TopicExplorer
          completedMissionIds={progress.completedMissionIds}
          progress={progress}
          assessmentAttemptsByMission={assessmentAttemptsByMission}
          onStartMissionLesson={(missionId) => onStartLesson(missionId)}
          onOpenAssessment={onOpenAssessment}
          onPreviewMission={onSelectPreview}
        />
      ) : null}

      {/* Grammar Guide Page */}
      {section === 'guide' && !previewMission ? (
        <GuideView
          progress={progress}
          onStartLesson={onStartLesson}
          onStartTour={onStartTour}
        />
      ) : null}

      {/* My Progress Page */}
      {section === 'progress' && !previewMission ? (
        <ProgressView
          progress={progress}
          assessmentAttemptsByMission={assessmentAttemptsByMission}
          onStartLesson={onStartLesson}
          onOpenAssessment={onOpenAssessment}
          onOpenLessons={onOpenLessons}
        />
      ) : null}
    </motion.div>
  );
};
