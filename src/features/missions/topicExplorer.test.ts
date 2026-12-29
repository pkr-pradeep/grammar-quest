import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURRICULUM_TOPIC_CATALOG,
  formatTopicClassLevels,
  resolveGroupTileTheme,
} from '../../content/curriculumCatalog';
import { createDefaultProgress } from '../../storage/progressRepository';
import {
  buildLessonsFloorViewModel,
  isFullSpanFloorTile,
} from './topicExplorerSelectors';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function channelLum(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb;
  return 0.2126 * channelLum(r) + 0.7152 * channelLum(g) + 0.0722 * channelLum(b);
}

function contrastRatio(fg: [number, number, number], bg: [number, number, number]): number {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function blendOver(
  fgHex: string,
  alpha: number,
  bgHex: string,
): [number, number, number] {
  const [fr, fg, fb] = hexToRgb(fgHex);
  const [br, bg, bb] = hexToRgb(bgHex);
  return [
    fr * alpha + br * (1 - alpha),
    fg * alpha + bg * (1 - alpha),
    fb * alpha + bb * (1 - alpha),
  ];
}

test('Lessons floor dynamically sums total catalog lessons and assigns 5 tiles', () => {
  const progress = createDefaultProgress(9);
  const vm = buildLessonsFloorViewModel(progress, {
    statusFilter: 'all',
    classFilter: 'all',
    searchQuery: '',
  });

  const expectedTotal = CURRICULUM_TOPIC_CATALOG.reduce(
    (sum, cat) => sum + cat.topics.length,
    0,
  );
  assert.equal(vm.totalLessonCount, expectedTotal);
  assert.equal(vm.statusCounts.all, expectedTotal);
  assert.equal(
    vm.statusCounts.ready + vm.statusCounts.completed + vm.statusCounts.upcoming,
    vm.statusCounts.all,
  );
  assert.equal(vm.tiles.length, 5);
  assert.equal(vm.tiles[0].isFullSpan, true);
  assert.equal(vm.tiles[1].isFullSpan, false);
  assert.equal(vm.tiles[2].isFullSpan, false);
  assert.equal(vm.tiles[3].isFullSpan, false);
  assert.equal(vm.tiles[4].isFullSpan, false);
});

test('Odd remaining group count makes trailing leftover tile span both columns', () => {
  assert.equal(isFullSpanFloorTile(0, 6), true);
  assert.equal(isFullSpanFloorTile(4, 6), false);
  assert.equal(isFullSpanFloorTile(5, 6), true);
});

test('Class filter updates status tab counts and filtered tile counts while preserving whole-group squares', () => {
  const progress = createDefaultProgress(9);
  const class9 = buildLessonsFloorViewModel(progress, {
    statusFilter: 'all',
    classFilter: 9,
    searchQuery: '',
  });
  const class10 = buildLessonsFloorViewModel(progress, {
    statusFilter: 'all',
    classFilter: 10,
    searchQuery: '',
  });

  assert.ok(class9.statusCounts.all < class9.totalLessonCount);
  assert.ok(class10.statusCounts.all < class10.totalLessonCount);

  // First group has 6 topics total, 5 for Class 9, 5 for Class 10
  assert.equal(class9.tiles[0].wholeGroupSquares.length, 6);
  assert.equal(class9.tiles[0].filteredCount, 5);
  assert.equal(class10.tiles[0].wholeGroupSquares.length, 6);
  assert.equal(class10.tiles[0].filteredCount, 5);
});

test('Dimmed tiles stay present with 0 filteredCount under narrow status filters', () => {
  const progress = createDefaultProgress(9);
  const upcomingVm = buildLessonsFloorViewModel(progress, {
    statusFilter: 'upcoming',
    classFilter: 'all',
    searchQuery: '',
  });

  assert.equal(upcomingVm.tiles.length, 5);
  assert.equal(upcomingVm.tiles[0].isDimmed, true);
  assert.equal(upcomingVm.tiles[0].filteredCount, 0);
  // Nouns & Voice have coming-soon lessons
  assert.equal(upcomingVm.tiles[2].isDimmed, false);
  assert.ok(upcomingVm.tiles[2].filteredCount > 0);
});

test('Search view caps visible matches at 8 and respects class + status filters', () => {
  const progress = createDefaultProgress(9);
  const wideSearch = buildLessonsFloorViewModel(progress, {
    statusFilter: 'all',
    classFilter: 'all',
    searchQuery: 'e',
  });

  assert.ok(wideSearch.searchMatches.length > 8);
  assert.equal(wideSearch.visibleSearchMatches.length, 8);

  const phrasalClass9 = buildLessonsFloorViewModel(progress, {
    statusFilter: 'all',
    classFilter: 9,
    searchQuery: 'Phrasal',
  });
  assert.equal(phrasalClass9.searchMatches.length, 0);

  const phrasalClass10 = buildLessonsFloorViewModel(progress, {
    statusFilter: 'all',
    classFilter: 10,
    searchQuery: 'Phrasal',
  });
  assert.equal(phrasalClass10.searchMatches.length, 1);
  assert.equal(phrasalClass10.searchMatches[0].classLabel, 'Class 10');
});

test('Class tag formatter handles single and multi-class arrays cleanly', () => {
  assert.equal(formatTopicClassLevels([10, 9]), 'Class 9 · 10');
  assert.equal(formatTopicClassLevels([9]), 'Class 9');
  assert.equal(formatTopicClassLevels([10]), 'Class 10');
});

test('All tile colour pairs, taglines, and sticker pills satisfy >= 4.5:1 WCAG AA contrast', () => {
  CURRICULUM_TOPIC_CATALOG.forEach((group, idx) => {
    const theme = resolveGroupTileTheme(group, idx);
    const titleRatio = contrastRatio(hexToRgb(theme.text), hexToRgb(theme.bg));
    assert.ok(
      titleRatio >= 4.5,
      `${group.id} title contrast ${titleRatio.toFixed(2)} < 4.5`,
    );

    const taglineFg = theme.isLightBg
      ? blendOver('#1B2559', 0.85, theme.bg)
      : blendOver('#FFFFFF', 1, theme.bg);
    const taglineRatio = contrastRatio(taglineFg, hexToRgb(theme.bg));
    assert.ok(
      taglineRatio >= 4.5,
      `${group.id} tagline contrast ${taglineRatio.toFixed(2)} < 4.5`,
    );

    const pillRatio = theme.isLightBg
      ? contrastRatio(hexToRgb('#FFFFFF'), hexToRgb('#1B2559'))
      : contrastRatio(hexToRgb(theme.bg), hexToRgb('#FFFFFF'));
    assert.ok(
      pillRatio >= 4.5,
      `${group.id} sticker pill contrast ${pillRatio.toFixed(2)} < 4.5`,
    );
  });
});
