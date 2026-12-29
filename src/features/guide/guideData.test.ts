import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GLOSSARY_TERMS,
  PARTS_OF_SPEECH,
  QUICK_RULES,
  resolveLessonGroupVisuals,
  searchGlossaryTerms,
} from './guideData';

function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const linear = [r, g, b].map((c) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4),
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = hexToRelativeLuminance(hexA);
  const l2 = hexToRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Guide Data & Contrast Palette', () => {
  it('provides 8 parts of speech meeting WCAG AA contrast (>= 4.5:1)', () => {
    assert.equal(PARTS_OF_SPEECH.length, 8);
    for (const part of PARTS_OF_SPEECH) {
      const fillVsWhite = contrastRatio(part.color, '#FFFFFF');
      const navyVsTint = contrastRatio('#1B2559', part.tint);
      const darkHighlightVsBg = contrastRatio(part.darkHighlight, '#111626');
      const darkHighlightVsTint = contrastRatio(part.darkHighlight, part.darkTint);
      const ivoryVsDarkTint = contrastRatio('#F3EFE4', part.darkTint);
      assert.ok(
        fillVsWhite >= 4.5,
        `${part.name} color ${part.color} vs #FFFFFF contrast ${fillVsWhite.toFixed(2)} is below 4.5`,
      );
      assert.ok(
        navyVsTint >= 4.5,
        `${part.name} tint ${part.tint} vs #1B2559 contrast ${navyVsTint.toFixed(2)} is below 4.5`,
      );
      assert.ok(
        darkHighlightVsBg >= 4.5,
        `${part.name} darkHighlight ${part.darkHighlight} vs #111626 contrast ${darkHighlightVsBg.toFixed(2)} is below 4.5`,
      );
      assert.ok(
        darkHighlightVsTint >= 4.5,
        `${part.name} darkHighlight ${part.darkHighlight} vs ${part.darkTint} contrast ${darkHighlightVsTint.toFixed(2)} is below 4.5`,
      );
      assert.ok(
        ivoryVsDarkTint >= 4.5,
        `${part.name} darkTint ${part.darkTint} vs #F3EFE4 contrast ${ivoryVsDarkTint.toFixed(2)} is below 4.5`,
      );
      assert.ok(
        part.sentence.includes(part.key),
        `${part.name} example sentence should contain key "${part.key}"`,
      );
    }
  });

  it('preserves all 23 glossary terms with valid lesson group visuals', () => {
    assert.equal(GLOSSARY_TERMS.length, 23);
    for (const entry of GLOSSARY_TERMS) {
      assert.ok(entry.term.length > 0);
      assert.ok(entry.definition.length > 0);
      assert.ok(entry.example.length > 0);
      const visuals = resolveLessonGroupVisuals(entry.lessonId);
      assert.ok(visuals.theme.bg.startsWith('#'));
      assert.ok(visuals.iconKey.length > 0);
    }
  });

  it('maps quick rules to expected curriculum group colours', () => {
    assert.equal(QUICK_RULES.length, 4);
    assert.equal(resolveLessonGroupVisuals('c9-mission-01').theme.bg, '#F6B93B');
    assert.equal(resolveLessonGroupVisuals('c9-mission-03').theme.bg, '#0F7F76');
    assert.equal(resolveLessonGroupVisuals('c9-mission-04').theme.bg, '#F6B93B');
    assert.equal(resolveLessonGroupVisuals('c9-mission-05').theme.bg, '#2F5FC9');
  });

  it('searches glossary terms case-insensitively and prioritizes prefix matches', () => {
    assert.deepEqual(searchGlossaryTerms('   '), []);

    const clauseMatches = searchGlossaryTerms('clause');
    assert.ok(clauseMatches.length >= 2);
    assert.equal(clauseMatches[0].term, 'Clause');

    const definitionMatches = searchGlossaryTerms('FROZEN');
    assert.ok(
      definitionMatches.some((item) => item.term === 'Non-finite verb'),
    );
  });
});
