# Grammar Quest — Complete Project Handoff

This document is the working reference for any future conversation. It explains the product vision, educational purpose, Indian heritage objective, content rules, character identity, design direction, screen-level decisions, implemented features, and development workflow.

**Status discipline:** It distinguishes the user's intent and finalized design decisions from features confirmed as implemented. Ideas not confirmed as implemented are listed separately; they must not be presented as completed work.

**Current-state alignment:** The current implementation may have progressed beyond or fallen behind the progress recorded here, but the product intent remains the same. If any documented progress or design detail differs from the current app or repository, identify the discrepancy and update this handoff to reflect the latest verified state while preserving the original intent.

## 1. Why Grammar Quest is being created

Grammar Quest is being created to make English grammar more understandable, engaging, memorable, and enjoyable for children. The goal is not to put textbook definitions onto a phone. It is to help a child understand how English works, recognise grammatical patterns, use words correctly, and gain confidence through examples, stories, visual explanations, and practice.

There is also a personal and cultural purpose. The user wants their child to learn English while becoming familiar with India's rich history, heritage, stories, traditions, and cultural achievements.

The two intentions are:
1. Teach English grammar effectively.
2. Use Indian stories, characters, history, and culture as meaningful learning context, helping children appreciate India's heritage.

**Grammar remains the primary subject.** Indian heritage enriches examples, stories, names, settings, and situations. The app must not become a general history or social-studies app.

## 2. Who the app should help

The primary audience is children and students learning English grammar, especially learners who:
- Find traditional explanations lengthy or difficult.
- Need clear examples before attempting exercises.
- Learn better by interacting with words and sentences.
- Benefit from repeated practice and immediate feedback.
- Need a friendly guide and relatable characters.
- Use a mobile device as their learning screen.

The app should also help a parent who wants a child to improve English while encountering Indian stories and cultural references in a positive, age-appropriate way.

Do not assume a specific board, class, or age range unless the current app content defines it. Class 9/class labels were previously removed from the app experience.

## 3. The learning problem and intended benefit

The app aims to move beyond memorising definitions and rules. Students should:
- Understand a grammar concept rather than merely memorise its definition.
- See how a word or sentence functions in context.
- Recognise differences between similar grammatical forms.
- Learn through examples, visual explanations, stories, and guided interaction.
- Practise identifying and applying a concept.
- Receive feedback explaining why an answer is right or wrong.
- Revisit explanations and learn at a manageable pace.
- Build confidence through gradual learning and practice.

The intended outcome is understanding and retention, not simply completing screens or collecting scores.

## 4. How Grammar Quest is intended to differ

This is the product's intended differentiation, not a verified market comparison against every competing app.

### Understanding through interaction
Grammar Quest should not feel like a static collection of definitions followed by multiple-choice questions. Its teaching philosophy is to show how words work:
- Highlight the relevant word or phrase in a sentence.
- Make relationships between words visible.
- Use arrows, visual cues, and character guidance to explain grammatical roles.
- Move or sort words into grammatical categories where appropriate.
- Use purposeful animation to reveal a concept or show a change.
- Allow learners to replay explanations.

Animation must explain something, not exist only as decoration.

### Story and role-play
Mira, Arjun, and Śukaji provide a recognisable cast through which grammar can be introduced and explored. Stories should give grammar a situation, make abstract ideas relatable, encourage curiosity, and keep learning light without weakening grammatical accuracy. The story is a teaching aid, not a distraction from the grammar objective.

### Concise but complete teaching
The user wants explanations that are easier to absorb and remember, not long textbook-like blocks on a phone. Prefer a clear takeaway, short structured explanations, direct examples, useful comparisons, and optional deeper detail. Do not remove essential grammar content merely to shorten a screen.

### A connected learning journey
Teaching, guided practice, independent practice, tests, and progress should form one coherent journey: understand a concept, try it with support, practise independently, check understanding, and see progress.

### Indian identity
Indian names, stories, settings, heritage, and cultural references should be authentic and purposeful—not a decorative flag or random Indian names added to a generic app.

## 5. India's heritage: the wider vision

The user wants their child to learn about India's rich past and cultural heritage alongside English. Areas specifically mentioned include:
- Ramayana and Mahabharata.
- Indian epics and traditional stories.
- India's freedom fighters.
- Indian cuisines.
- Indian traditions and customs.
- Regional cultures and India's diversity.
- India's historical and cultural legacy.

### How heritage belongs in the app
Grammar remains the learning objective. Heritage should appear naturally in grammar sentences, short stories, dialogues, and reading passages. Suitable contexts include epic characters and situations, historical places, architecture, traditional art, festivals, customs, Indian foods, regional traditions, freedom fighters, and historical events.

The sentence or passage must still clearly teach the grammar point. Cultural context strengthens the example; it does not replace the lesson.

### Intended effect
The app should help a child improve English, become curious about India's past and cultural diversity, encounter Indian stories and traditions in a learning environment, and associate English learning with meaningful culturally rooted examples.

The user's stated intention is to build appreciation and love for the nation through knowledge of its heritage, not through slogans. Grammar remains the main purpose.

### Explicit content exclusions
The user has explicitly instructed that the app must not include:
- Gandhi.
- Nehru.
- Congress-related content.
- Leftist political personalities, movements, or themes.

Respect these exclusions in examples, stories, passages, character dialogue, and cultural material. Do not introduce political persuasion or political commentary into grammar lessons. Do not invent historical claims or present legends as verified history. Where the distinction matters, identify an epic or traditional account as such. Keep content age-appropriate and relevant to the grammar objective.

## 6. Rules for examples, stories, and rewards

### Preferred contexts
Use meaningful, child-friendly contexts such as Indian names, family, school, friends, teachers, books, gardens, animals, travel, nature, Indian epics, traditional stories, places, architecture, crafts, festivals, regional cultures, cuisines, and healthy habits.

Examples must be natural English, grammatically correct, and directly connected to the concept being taught.

### Food restriction
Do **not** use junk food or sugary snacks as examples, prizes, or motivational rewards. Avoid examples centred on chocolate, candy, sweets as a reward, sugary snacks, or junk food.

Prefer bananas and other fruits, vegetables, nuts, milk, balanced meals, and nutritious foods. Do not casually say “eat chocolate” or “eat sugar” as a reward.

### Example quality
- Demonstrate the exact grammar concept being taught.
- Do not use a funny but grammatically misleading example.
- Avoid ambiguity when introducing a basic concept.
- If a sentence permits multiple analyses, explain the intended reading or choose a clearer sentence.
- Never label a grammatical role incorrectly.
- Keep examples concise enough for mobile screens.
- Use humour to support memory, not at the cost of accuracy.
- Avoid culturally insensitive, politically loaded, or age-inappropriate examples.

## 7. Characters and identity

### Mira
Indian schoolgirl and student character in stories and learning situations. Her artwork and avatar cropping were refreshed in release 1.0.3. Keep her identifiable and distinct from Arjun.

### Arjun
Indian schoolboy and student character in stories and learning situations. His artwork and avatar cropping were refreshed in release 1.0.3. Keep him identifiable and distinct from Mira.

### Śukaji (शुक जी)
Wise green parrot and learning guide, inspired by Śukadev. Śukaji replaced the earlier robot guide. The user specifically wanted a parrot rather than a robot; the parrot was also specified to face left in the relevant character artwork.

Preserve established identifying features: green head, spectacles, red beak, three-colour crest, yellow scarf, and turquoise wing details. The known asset set under `src/assets/shukaji/` includes main, notification, curious, thinking, confused, surprised, explaining, encouraging, and celebrating variants.

### Character rules
- Keep all three characters recognisable across screens and expressions.
- Do not casually reinterpret established faces or defining features.
- Mira and Arjun must be distinguishable at a glance.
- Śukaji is the guide, not a replacement for the student characters.
- Use expressions appropriate to the situation.
- Do not put characters on every screen just to fill space.
- Character animation and sound should support the learning event.
- Do not redraw established artwork when a task concerns only layout or typography.

## 8. Visual design language

### Desired look
Clean, attractive, consistent, mobile-first, friendly, student-oriented, readable, and Indian in identity without being crowded. The user wants consistent 2D character artwork, colours, cards, typography, whitespace, and purposeful animation across the app.

### Avoid
- Ticket-booking or travel-booking visual style.
- Pub, casino, or arcade-like styling.
- Excessive cards, pills, badges, and nested boxes.
- Too many competing colours or decorative elements.
- Fabricated-looking or difficult-to-read fonts.
- Oversized headings that push learning content too far down.
- Long unstructured blocks of explanatory text.
- Inconsistent terminology.
- Animations that do not explain or reinforce anything.
- Interface elements that cover content or obstruct scrolling.

### Typography
A typography refresh was confirmed in release 1.0.3, and readability improvements were included in 1.0.2. The direction is student-friendly but appropriate for an educational product. Body text, explanations, questions, and answer choices must remain highly readable. Use hierarchy without making every label bold, uppercase, or oversized.

**Not confirmed:** Fredoka for headings with Nunito Sans for body text was discussed as a possible pairing, but was not confirmed as implemented. Check the current repository before identifying the app's fonts.

### Whitespace and density
Use whitespace to separate ideas, not create unnecessarily tall screens. Group related information. Avoid nested cards when a section or divider is enough. Keep primary actions clear. Do not compress content so much that touch targets or reading comfort suffer.

## 9. Navigation and screen-level design

### Primary navigation
The agreed labels are:
- Home
- Lessons
- Guide
- Progress

Use these consistently. Do not mix “Topics”, “Missions”, and “Lessons” for the same concept.

### Home
The Home screen should answer: **“What should I do next?”**
- Compact and easy to scan.
- Focus on the next useful learning action.
- Do not show a long catalogue of every lesson unnecessarily.
- Preserve existing features, data, routing, and logic when changing presentation.
- Avoid excessive dashboard cards and decorative statistics that compete with the next action.

### Lessons
- “Lessons” is the navigation destination.
- A collection uses its own group name.
- An individual item is a “Lesson”.
- Do not use “Mission” or “Topic” for an individual learning item.
- Do not number cards with labels such as “LESSON 01”.
- A descriptive flavour title may appear as a secondary line under the lesson title.

Previously specified list decisions:
- Use a rounded search bar with a separate filter button, not a large boxed search/filter card.
- Put class choice in a bottom sheet rather than permanent header space.
- Use a compact four-tab status bar with counts that fits the screen.
- Remove placeholder text such as “Mission preview”.
- Do not categorise lessons by board; a source reference may be shown where useful, but board should not define the lesson grouping.

These are recorded as finalized design decisions from earlier work. Verify the current code before assuming every detail remains present.

### Guide
- A primary navigation destination for grammar-guide content.
- Present topics clearly and readably.
- A floating “More topics below” pill with a bouncing arrow was specified to help users discover content below.
- Guide controls save user preferences; this was confirmed in release 1.0.3.
- Avoid cluttering the Guide with excessive controls.

The floating pill/arrow is a recorded design specification; do not claim current implementation without checking the app.

### Story scenes
- Use Mira, Arjun, and Śukaji.
- Students must be able to identify which character is speaking or appearing.
- Keep Mira and Arjun visually distinct.
- Story supports the grammar lesson; avoid long unrelated interruptions.

### Learn
- Clearly identify the selected lesson and current learning step.
- Keep the screen compact and easy to scan.
- Avoid large dense blocks of explanation.
- Keep related examples and explanations together.
- In a specific Learn redesign, the user asked to collapse “Why does this work?” and the grammar note to reduce initial screen length. Preserve progressive disclosure where implemented.
- Preserve the existing progress/header structure and learning flow unless asked to change them.
- The floating Guide control must not overlap the footer or lesson content.

Previously confirmed spacing values:
- Floating Guide bottom offset: `calc(80px + env(safe-area-inset-bottom, 0px))`
- Learn content bottom padding: `pb-[calc(172px+env(safe-area-inset-bottom,0px))]`

These are historical code details; re-check current source before modifying.

### Guided Practice
Confirmed in release 1.0.2: activity types A–F, answer selection, hints, explanations, and feedback.

A detailed design was specified for Guided Practice A, “Sort Sentences by Purpose”:
- One sentence card at a time instead of a long list.
- Four choices: Declarative, Interrogative, Imperative, Exclamatory.
- Answer feedback, progress, and activity tabs A–F.
- Activities B–F should retain their own interaction patterns, not all become MCQs.

**Status caution:** The single-card MCQ redesign for A was specified, but implementation was not confirmed in the available history. Verify before calling it implemented.

### Independent Practice, Test, and completion
These screens are part of the implemented experience. Preserve the existing flow, question data, scoring, progress updates, and navigation. Do not introduce new automatic scoring or early-completion rules unless explicitly requested.

## 10. Mobile layout, scrolling, and interactions

Mobile-first usability is a core requirement.

Confirmed release improvements include mobile layout, safe-area handling, footer and header refinements, scrolling and up/down navigation, and navigation/progress indicators.

Previously confirmed implementation details:
- Floating Guide bottom offset: `calc(80px + env(safe-area-inset-bottom, 0px))`
- Learn content bottom padding: `pb-[calc(172px+env(safe-area-inset-bottom,0px))]`

Design rules:
- Prefer one primary scroll area per screen.
- Avoid nested scrolling unless genuinely necessary.
- Fixed bottom navigation and footer controls must not cover the final lesson button or content.
- Retain safe-area padding around fixed bottom controls.
- Scroll controls must not obscure text or essential actions.
- Touch handlers must not block normal scrolling.
- Do not force long content into one viewport; keep it accessible.
- Check narrow mobile widths and real touch behaviour, not only desktop previews.

A previous code review noted possible risks involving nested scrolling, drag/drop touch handling, narrow activity tabs, sticky-header height, and footer clearance. These were review observations, not confirmed bugs on every device. Reinspect the current implementation.

## 11. Explanation and content presentation

The user received feedback that some explanations are too long and feel like reading a book. The goal is to make explanations easier to remember without compromising content.

Principles:
- Lead with the central takeaway.
- Use bullets and visual emphasis when they clarify relationships.
- Give direct examples.
- Make comparisons explicit where students commonly confuse concepts.
- Keep advanced detail available without forcing every learner to read it immediately.
- Preserve the complete and correct explanation somewhere in the experience.
- Do not remove essential reasoning simply to reduce word count.

A reusable Explanation Carousel was discussed for long explanations about one concept. A global component and audit/implementation prompts were prepared, but implementation was **not confirmed**.

## 12. Sound, haptics, and feedback

Confirmed in the user's 1.0.3 release notes:
- Subtle character-specific sound effects.
- Learning feedback sounds.
- Optional haptics.
- Event-based character sound cues.
- Guide controls save preferences.

Event-based cue principle:
- Cues are assigned to tagged events, not triggered simply because a character is visible.
- Examples include tagged page-entry, popup-opening, or dialogue events.
- When a tagged event occurs again, its assigned cue should be eligible to play again.
- Returning to a page, reopening a popup, or repeating tagged dialogue should trigger its cue again if tagged.
- Preserve sound and haptic preferences.

Do not assume additional audio architecture or browser playback behaviour without inspecting the implementation.

## 13. Noticeboard

A readable, zoomable noticeboard was included in release 1.0.3. Preserve readability and zoom capability when changing the surrounding layout. Not every visual element needs to become a card; retain content-specific presentation where it works.

## 14. Release history

### Version 1.0.3
- Refreshed Mira and Arjun artwork and avatar cropping.
- Added a readable, zoomable noticeboard.
- Improved mobile footer, safe-area handling, and header.
- Added subtle character-specific sound effects and learning feedback sounds.
- Added optional haptics.
- Guide controls save preferences.
- Implemented event-based character sound cues.
- Refreshed typography.

### Version 1.0.2
- Set default language/locale to `en-US`.
- Improved mobile layout, safe-area handling, and footer behaviour.
- Improved scrolling and up/down navigation.
- Improved navigation and progress indicators.
- Implemented Guided Practice activity interactions A–F.
- Included answer selection, hints, explanations, and feedback.
- Included Learn, Independent Practice, Test, and completion screens.
- Improved readability.

### Version 1.0.1
- First release.

Version-code note: Version 1.0.1 was previously recorded with Android `versionCode` 2. Later version codes were not confirmed.

## 15. Curriculum structure observed in an earlier repository review

A previous read-only repository review identified these lesson groups and step counts:

| Lesson group | Steps noted |
|---|---:|
| Subject and Predicate | 7 |
| Tenses | 8 |
| Subject-Verb Agreement | 8 |
| Active and Passive Voice | 11 |
| Prepositions | 11 |

This is not guaranteed to be the complete or current curriculum. Inspect the repository for the current source of truth.

## 16. Ideas discussed but not confirmed as implemented

Do not describe these as completed unless the user confirms them or the current repository verifies them:
- Global reusable `ExplanationCarousel` for long explanations.
- Automatic lesson-page pagination through a shared `PaginatedContent` component.
- Restructuring *Sentence Types & Clause Patterns* into smaller learning pages.
- Fredoka + Nunito Sans font pairing.
- Single-sentence-card MCQ redesign for Guided Practice A.
- Broad redesign of all colours, cards, layouts, navigation, or screens.
- Additional sound architecture or autoplay handling beyond confirmed sound features.
- New curriculum, scoring, or activity-logic changes that were only proposed.

## 17. Technical and project context

- Solo developer; keep implementation practical and maintainable.
- Prefer low-cost/free-tier services where external services are needed.
- React + TypeScript mobile-first web app.
- Local on-device progress storage; no login required.
- Published app: https://the-ultimate-grammar-quest.ai.studio/
- GitHub: https://github.com/pkr-pradeep/grammar-quest
- TypeScript compile/lint checks, including `tsc --noEmit`, were reported as passing after earlier changes. This is historical, not a fresh repository check.

## 18. Rules for future development

1. Understand the product intent before proposing changes.
2. Inspect relevant current code and report findings before editing.
3. Separate confirmed facts, proposals, and assumptions.
4. Preserve curriculum, lessons, questions, examples, answers, hints, activity logic, scoring, progress, routing, navigation, local storage, assets, sound settings, and interactions unless explicitly asked to change them.
5. Build reusable, configurable components for features intended across multiple screens or lesson groups.
6. Reuse components without forcing every lesson into an identical content structure.
7. Design mobile-first: check safe areas, scrolling, footer clearance, touch interactions, and readability.
8. Preserve character identity and existing artwork unless asked to change it.
9. Keep every grammar example accurate and appropriate.
10. Run relevant TypeScript, lint, build, and tests after implementation; report exactly what changed and what passed.
11. Do not modify GitHub without explicit authorization.

---

## Starting brief for a new chat

You are helping continue Grammar Quest. Read this document first.

The app exists to teach children English grammar in an engaging, interactive way while also exposing them to India's rich history, epics, freedom fighters, cuisines, traditions, and regional cultures. Grammar is the primary subject; Indian heritage is meaningful cultural context. Respect the explicit content exclusions and healthy-food example rules.

The visual identity should be consistent, compact, mobile-first, friendly, educational, and recognisably Indian through its characters and carefully chosen content—not cluttered or arcade-like. Mira, Arjun, and Śukaji are established characters.

Do not assume every discussed proposal has been implemented. Inspect the current code for the actual state. Follow the audit-first, preserve-existing-functionality, reusable-component workflow.
