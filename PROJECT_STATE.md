# PROJECT_STATE

## Product Purpose

Talk More Tonight: First Five is a lightweight classroom discussion app for teachers.

Core product sentence:

This app is: guided conversation through topic-led personalization.

Its job is to turn safe, timely, real-world headlines into short discussion cards that help students speak, reason, listen, and write.

The product is designed for:

- fast classroom use
- low-friction teacher setup
- calm, school-appropriate tone
- strong first-card usability

This is not a news reader, social feed, or general content app. The core value is classroom discussion quality.

## Architecture

Current app stack:

- React
- Vite
- plain JavaScript domain modules
- mobile-first single-screen UI flow

Current structure:

- `src/components/`
  - UI components only
- `src/lib/headlines/`
  - feed loading
  - normalization
  - ranking
- `src/lib/cards/`
  - card generation
  - classroom safety
  - classroom relevance
  - concept detection
  - curriculum helpers
- `src/lib/legacy/`
  - migrated prototype approval logic
- `src/lib/session/`
  - session/card sequencing

Architectural rule:

- keep product logic framework-agnostic
- keep React thin
- keep scoring and filtering outside components

## Migration Status

Completed so far:

- removed Vite starter UI
- recreated prototype screen flow in React
- preserved current mobile-first UI structure
- migrated app shell and discussion-card screen components
- replaced mock card flow with domain-based session flow
- migrated fallback headlines
- migrated live RSS loading path
- added headline normalization and dedupe
- added first-pass ranking pipeline
- added legacy approval layer
- added recent-headline suppression
- added concept-family suppression
- improved first-card selection behavior

Not migrated yet:

- full prototype legacy scoring map
- full prototype follow-up rotation logic
- full prototype card validation/depth rules
- deeper source-specific heuristics
- any subscription/paywall system beyond placeholder UI text

## Current Priorities

Priority order right now:

1. Improve card-generation reliability
2. Improve classroom-quality scoring
3. Improve first-card accessibility
4. Improve grade-band separation
5. Improve concept diversity across sessions
6. Preserve fallback behavior when feeds or validation fail

Immediate technical concern:

- avoid empty card pools
- detect and handle unsupported headlines gracefully
- continue improving safe, usable candidate selection

## Source Philosophy

Headline sourcing should prefer:

- trusted educational or science-oriented sources
- concrete stories students can picture quickly
- stories that open useful discussion
- low-drama, classroom-safe framing

Headline sourcing should avoid:

- sensational stories
- celebrity-driven or gossip-driven content
- overly abstract institutional news
- emotionally heavy opening stories
- weak announcement-style headlines

The app should feel thoughtful, calm, and teacher-trustworthy.

## Editorial Philosophy

The discussion engine should preserve what is naturally interesting, surprising, visual, practical, or debate-worthy about a story.

Important:

- avoid flattening stories into overly broad educational categories
- avoid generic "safe discussion" abstractions
- avoid drifting away from what makes a story actually discussable

The goal is not generic topic discussion.

The goal is story-aware classroom conversation.

The engine should increasingly optimize for:

- curiosity
- specificity
- discussion momentum
- real-world anchoring
- conversational relevance
- teacher skim confidence

Examples:

- a story about snakes climbing without limbs should preserve unusual movement, nature-inspired engineering, visual curiosity, and body adaptation
- a rooftop-garden story should preserve local problem-solving, greener school spaces, shade and heat, and practical community improvement

The engine now uses internal story hooks / curiosity archetypes as editorial routing signals.

Examples include:

- `weirdNature`
- `exploration`
- `futureTech`
- `surprisingDiscovery`
- `localProblemSolving`
- `communityChange`
- `debateTopic`
- `adaptation`
- `invention`

These are internal signals, not UI categories.

Story hooks should influence:

- prompt-family selection
- cadence
- `conversationSpark` style
- vocabulary prioritization
- summary framing
- discussion energy

Important product principle:

- the engine does not need infinitely unique prompts
- it needs prompts that feel genuinely connected to the specific story

The app should feel:

- teacher-curated
- conversational
- thoughtful
- calm
- discussion-oriented

The app should not feel:

- like generic AI output
- like worksheet generation
- like corporate edtech
- like standardized discussion software

Current refinement phase:

- editorial quality
- conversational specificity
- story-aware discussion anchoring

This is not a feature-expansion phase.

## Current Sourcing Status

We already have the headline sourcing pipeline partially migrated into the new React/Vite app.

Current source setup:

- live RSS feeds are loaded through `src/lib/headlines/loadHeadlines.js`
- the feed list lives in `src/lib/headlines/feedConfig.js`
- feed items are normalized into one shared headline shape
- headline items are deduped before ranking
- if live feeds fail, the app falls back to safe built-in headlines from `src/lib/headlines/fallbackHeadlines.js`

Current feeds configured:

- NASA
- ScienceDaily
- BBC Science & Environment
- Science News for Students
- KidsNews
- Science Journal for Kids
- Google News Science
- Google News World

Current engine layers already in place:

- `src/lib/headlines/ranking.js`
  - source weighting
  - classroom relevance scoring
  - curriculum boost
  - duplicate suppression
  - recent-headline suppression
  - concept-family suppression
  - top-pick selection
- `src/lib/legacy/approval.js`
  - first usable slice of legacy approval logic
  - classroom-safe approval
  - usefulness scoring
  - topic-aware scoring for classroom-safe topics already in use
  - clearer first-card preference
  - weak and repetitive story suppression

Important:

- the UI is already rebuilt in React and should not be redesigned during engine migration
- we are preserving the prototype’s calm classroom tone
- we are explicitly avoiding sensational, entertainment-heavy, or abstract institutional stories
- future work should build on this pipeline, not replace it with a new architecture

## What NOT To Do

Do not:

- redesign the UI casually
- add dashboards, onboarding, or routing
- add auth or backend systems unless explicitly planned later
- turn the app into a general news app
- chase entertainment or viral content for engagement
- make prompts feel loud, edgy, or sensational
- overcomplicate React state when plain modules are enough
- collapse domain logic back into one monolithic file

## App Direction

The app should continue moving toward:

- better headline quality
- stronger classroom usefulness
- better first-session trust
- clearer grade-band fit
- simple App Store-friendly product behavior

The intended experience is:

- teacher opens app
- teacher picks group
- app gives one strong discussion card quickly
- teacher can shuffle to another safe, useful option

The direction is not “more features.” The direction is “better discussion cards.”

## Monetization Plan

Monetization should stay simple and teacher-friendly.

Current implied direction:

- free experience with limited prompt/session usage
- paid upgrade for unlimited discussion cards

Important constraints:

- monetization should not distort content quality
- paywall behavior should not interrupt core teacher trust
- premium value should be convenience and volume, not lower safety standards

Any future monetization work should come after the core engine is stable and consistently useful.
