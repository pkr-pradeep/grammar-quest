# Grammar Quest — Release History

This file maintains both concise release descriptions and detailed release notes for Grammar Quest.

The **short descriptions** are suitable for app-store release summaries, update listings, or compact changelog displays. The **long descriptions** explain the changes in more detail for project documentation and release records.

---

# Version 1.0

## Short description

Initial release of Grammar Quest, introducing the core English grammar learning experience and the application's initial navigation and learning flow.

## Long description

Version 1.0 was the first public release of Grammar Quest.

It introduced the application's core English grammar learning experience and the initial structure through which learners could access the available learning areas and move through the application.

This release established the starting point for subsequent improvements to mobile usability, Guided Practice, learning feedback, character presentation, and interactive features.

---

# Version 1.0.2

## Short description

Improved mobile usability, navigation, Guided Practice and learning feedback; refreshed character artwork and noticeboard access; added character sounds, learning feedback sounds and optional haptics; and updated typography for a clearer, more engaging learning experience.

## Long description

Version 1.0.2 focused on improving the clarity, consistency, and usability of the Grammar Quest learning flow, particularly on mobile devices.

### Language default
- Set the default application language to `en-US`.

### Mobile layout, navigation and spacing
- Improved mobile layout and safe-area spacing.
- Refined footer positioning.
- Adjusted header spacing to make better use of mobile screen space.
- Smoothed scrolling behaviour.
- Clarified the up/down navigation cues to make it easier to understand when more content is available and how to move through a screen.

### Navigation and progress
- Clarified navigation across learning activities.
- Improved progress indicators so learners can better understand their position within activities.

### Guided Practice
- Enhanced Guided Practice activities A–F.
- Preserved activity-specific interactions rather than forcing every activity into the same interaction pattern.
- Improved the overall clarity of the Guided Practice experience.

### Answer interaction and learning feedback
- Improved answer selection.
- Refined hints and explanations.
- Improved correct-answer and incorrect-answer feedback to make responses clearer during practice.

### Learning and assessment screens
- Refined the Learn screens.
- Improved the Independent Practice experience.
- Refined Test screens.
- Improved completion screens so the end of a learning or assessment flow is presented more consistently.

### Readability and consistency
- Improved readability across the application.
- Refined visual consistency between screens and learning stages.

### Character artwork and presentation
- Refreshed the artwork for Mira and Arjun.
- Improved character and avatar cropping so the artwork is presented more consistently in the interface.
- Retained the character-led approach while improving how the characters appear across the application.

### Noticeboard usability
- Improved the noticeboard to make its content easier to read.
- Added zoom support so users can enlarge the noticeboard when they need to inspect its details.

### Sound effects and haptic feedback
- Added subtle sound effects associated with individual characters.
- Added learning feedback sounds to provide audio responses during learning interactions.
- Introduced optional haptic feedback.

### Event-based character sound cues
- Implemented event-based playback for character sound cues.
- A cue is associated with a specific application event.
- Whenever that tagged event is triggered, its assigned cue is played again.
- Playback is based on the event occurrence, rather than whether the same cue has played previously.
- Events without an assigned cue do not trigger a character cue.

### Typography
- Updated typography to improve readability and make the learning experience more engaging.
- The refreshed type style aims to add a playful character while keeping the application recognisably educational and easy to read.

### Saved Guide preferences
- Added Guide-page controls for sound and haptic preferences.
- Saved these preferences so the user's selections persist between sessions.

---

# Version 1.0.3

## Short description

Reworked long Learn screens into measured multiple pages, with page navigation using the existing Back and Next controls while preserving lesson content and interaction state.

## Long description

Version 1.0.3 updates the Learn screen layout so long lesson steps are split into multiple sub-pages instead of requiring a long single scroll.

### Learn-step pagination
- Added measured sub-pages for Learn steps that exceed the available content height.
- Reused the existing Back and Next controls for page and lesson-step navigation.
- Preserved lesson content and interactive state while navigating between sub-pages.

---

# Version 1.0.4

**Android version code:** 5

## Short description

Redesigned the welcome screen, improved the app tour and information-icon explanations, and added motion and accessibility refinements.

## Long description

Version 1.0.4 refreshed the first impression and improved the guided introduction to Grammar Quest.

- Redesigned the Welcome screen with a clean navy background and grammar-first layout.
- Preserved Śukaji and added a rotating, colour-coded parts-of-speech ring.
- Updated the greeting bubble, title and tagline.
- Simplified Start Learning and added Take a Quick Tour.
- Added a responsive layout, subtle animations and reduced-motion support.
- Improved the walkthrough with dynamic popups, target highlighting and a pointing hand.
- Shortened information-icon explanations to friendly, action-oriented text.

---

# Version 1.0.5

**Android version code:** 7

## Short description

Added Countables and Noun Phrases missions for Classes 9 and 10, improved walkthrough and guided feedback, updated the Noticeboard, expanded Prepositions stages, and added a Google feedback form link.

## Long description

Version 1.0.5 expands the available grammar learning content and improves several application flows.

- Registered Countables and Noun Phrases missions for Classes 9 and 10.
- Enabled automatic walkthrough triggering for new users.
- Improved scrolling behaviour in Guided feedback.
- Updated the Noticeboard modal configuration.
- Added Guided and Practice stages to Prepositions.
- Added a link to a Google feedback form.

---

## Release documentation notes

- Version code 6 was removed; version code 5 corresponds to release 1.0.4 and version code 7 corresponds to release 1.0.5.
- The descriptions document the changes listed for each release; they do not claim additional features or implementation details beyond those records.
