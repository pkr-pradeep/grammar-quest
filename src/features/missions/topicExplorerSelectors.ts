/**
 * ============================================================================
 * GRAMMAR QUEST — LESSONS TILE FLOOR SELECTORS
 * ============================================================================
 * Pure, deterministic view-model builders for the Lessons tiled-floor view:
 * status tab counts (class-filtered), tile grid summaries, search flat list
 * (capped at 8), group sheet rows, and availability/status sorting.
 * ============================================================================
 */

import type { StudentProgressRecord } from '../../schemas/lesson.schema';
import {
  CURRICULUM_TOPIC_CATALOG,
  formatTopicClassLevels,
  getMissionIdForTopic,
  resolveGroupIconKey,
  resolveGroupTileTheme,
  resolveUnifiedLessonStatus,
  topicMatchesClassFilter,
  type ClassFilterOption,
  type CurriculumCategoryGroup,
  type CurriculumGroupIconKey,
  type CurriculumGroupTileTheme,
  type CurriculumTopicItem,
  type UnifiedLessonStatus,
} from '../../content/curriculumCatalog';
import { hasInteractiveLesson } from '../../content/lessons/lessonRegistry';

export type StatusFilterOption = 'all' | 'ready' | 'completed' | 'upcoming';

export interface TopicAvailabilityInfo {
  isAvailable: boolean;
  missionId?: string;
  unifiedStatus: UnifiedLessonStatus;
  filterBucket: 'ready' | 'completed' | 'upcoming';
}

export type TileProgressSquareState = 'completed' | 'ready' | 'upcoming';

export interface EvaluatedTopicEntry {
  topic: CurriculumTopicItem;
  group: CurriculumCategoryGroup;
  theme: CurriculumGroupTileTheme;
  iconKey: CurriculumGroupIconKey;
  availability: TopicAvailabilityInfo;
  classLabel: string;
}

export interface TileFloorGroupViewModel {
  group: CurriculumCategoryGroup;
  index: number;
  theme: CurriculumGroupTileTheme;
  iconKey: CurriculumGroupIconKey;
  isFullSpan: boolean;
  wholeGroupSquares: TileProgressSquareState[];
  totalInGroup: number;
  readyCountInClass: number;
  filteredCount: number;
  isDimmed: boolean;
  filteredEntries: EvaluatedTopicEntry[];
  allClassEntries: EvaluatedTopicEntry[];
  allGroupEntries: EvaluatedTopicEntry[];
}

export interface LessonsFloorViewModel {
  totalLessonCount: number;
  statusCounts: Record<StatusFilterOption, number>;
  classFilteredTotalCount: number;
  filteredCount: number;
  tiles: TileFloorGroupViewModel[];
  searchMatches: EvaluatedTopicEntry[];
  visibleSearchMatches: EvaluatedTopicEntry[];
}

export function getTopicAvailability(
  progress: StudentProgressRecord,
  topic: CurriculumTopicItem,
): TopicAvailabilityInfo {
  const missionId = getMissionIdForTopic(topic);
  const isAvailable =
    topic.status === 'ready' && Boolean(missionId && hasInteractiveLesson(missionId));

  if (!isAvailable || !missionId) {
    return {
      isAvailable: false,
      missionId,
      unifiedStatus: 'not-started',
      filterBucket: 'upcoming',
    };
  }

  const unifiedStatus = resolveUnifiedLessonStatus(progress, missionId);
  return {
    isAvailable: true,
    missionId,
    unifiedStatus,
    filterBucket: unifiedStatus === 'completed' ? 'completed' : 'ready',
  };
}

function compareTopicsAvailableFirst(
  a: EvaluatedTopicEntry,
  b: EvaluatedTopicEntry,
): number {
  const aRank = a.availability.isAvailable ? 0 : 1;
  const bRank = b.availability.isAvailable ? 0 : 1;
  return aRank - bRank;
}

export function matchesLessonSearch(
  topic: CurriculumTopicItem,
  categoryTitle: string,
  normalizedQuery: string,
): boolean {
  if (!normalizedQuery) return true;
  const haystack = [
    topic.title,
    categoryTitle,
    topic.conceptSummary,
    topic.missionTitle ?? '',
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function isFullSpanFloorTile(index: number, totalGroups: number): boolean {
  if (index === 0) return true;
  if (totalGroups > 1 && (totalGroups - 1) % 2 === 1 && index === totalGroups - 1) {
    return true;
  }
  return false;
}

export function buildLessonsFloorViewModel(
  progress: StudentProgressRecord,
  options: {
    statusFilter: StatusFilterOption;
    classFilter: ClassFilterOption;
    searchQuery: string;
  },
  catalog: CurriculumCategoryGroup[] = CURRICULUM_TOPIC_CATALOG,
): LessonsFloorViewModel {
  const { statusFilter, classFilter, searchQuery } = options;
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const statusCounts: Record<StatusFilterOption, number> = {
    all: 0,
    ready: 0,
    completed: 0,
    upcoming: 0,
  };

  let totalLessonCount = 0;
  let filteredCount = 0;
  const searchMatches: EvaluatedTopicEntry[] = [];

  const tiles: TileFloorGroupViewModel[] = catalog.map((group, index) => {
    const theme = resolveGroupTileTheme(group, index);
    const iconKey = resolveGroupIconKey(group, index);

    const evaluatedAllTopics: EvaluatedTopicEntry[] = group.topics.map((topic) => ({
      topic,
      group,
      theme,
      iconKey,
      availability: getTopicAvailability(progress, topic),
      classLabel: formatTopicClassLevels(topic.classLevels),
    }));

    totalLessonCount += evaluatedAllTopics.length;

    const wholeGroupSquares: TileProgressSquareState[] = [...evaluatedAllTopics]
      .sort(compareTopicsAvailableFirst)
      .map((entry) => {
        if (!entry.availability.isAvailable) return 'upcoming';
        return entry.availability.unifiedStatus === 'completed' ? 'completed' : 'ready';
      });

    const classEntries = evaluatedAllTopics.filter((entry) =>
      topicMatchesClassFilter(entry.topic, classFilter),
    );

    for (const entry of classEntries) {
      statusCounts.all += 1;
      statusCounts[entry.availability.filterBucket] += 1;
    }

    const readyCountInClass = classEntries.filter(
      (entry) => entry.availability.isAvailable,
    ).length;

    const filteredEntries = classEntries
      .filter((entry) => {
        if (statusFilter !== 'all' && entry.availability.filterBucket !== statusFilter) {
          return false;
        }
        return true;
      })
      .sort(compareTopicsAvailableFirst);

    filteredCount += filteredEntries.length;

    if (normalizedQuery.length > 0) {
      for (const entry of filteredEntries) {
        if (matchesLessonSearch(entry.topic, group.title, normalizedQuery)) {
          searchMatches.push(entry);
        }
      }
    }

    return {
      group,
      index,
      theme,
      iconKey,
      isFullSpan: isFullSpanFloorTile(index, catalog.length),
      wholeGroupSquares,
      totalInGroup: evaluatedAllTopics.length,
      readyCountInClass,
      filteredCount: filteredEntries.length,
      isDimmed: filteredEntries.length === 0,
      filteredEntries,
      allClassEntries: [...classEntries].sort(compareTopicsAvailableFirst),
      allGroupEntries: [...evaluatedAllTopics].sort(compareTopicsAvailableFirst),
    };
  });

  const sortedSearchMatches = [...searchMatches].sort(compareTopicsAvailableFirst);

  return {
    totalLessonCount,
    statusCounts,
    classFilteredTotalCount: statusCounts.all,
    filteredCount,
    tiles,
    searchMatches: sortedSearchMatches,
    visibleSearchMatches: sortedSearchMatches.slice(0, 8),
  };
}
