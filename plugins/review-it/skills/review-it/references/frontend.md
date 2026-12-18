# Frontend checklist

For any client: web, mobile, desktop, extension, TUI. Translate each point to the platform (semantic HTML on the web, accessibility labels and traits on iOS, content descriptions on Android). Account for every point; "does not apply" is a valid answer.

## E. Experience

Look at the real screens first, at phone and desktop size (or the app's own devices), in each theme it supports. Use them: click, type, tab through, go back, break things. Then confirm values in the code. Without a running app, review from code and say so.

**UX**
- E1 Flow: the user can finish the task, knows where they are and what comes next. No dead ends or needless steps.
- E2 Every state exists and helps: loading, empty, error, partial, success, disabled, offline, no permission, and very long or very large content.
- E3 Feedback: every action answers quickly. Pending actions cannot be sent twice.
- E4 Mistakes: validation happens at the right moment and says how to fix it. Typed data survives an error. Destructive actions can be undone or ask first.
- E5 Navigation: back, refresh, deep links and reopening keep the expected state.
- E6 Words: labels say what happens. Same term for the same thing. Every string translated if the app is.

**UI**
- E7 Consistency: existing components, tokens, spacing, type and icons, with no hard-coded copies of them. Same pattern as sibling screens.
- E8 Hierarchy: one clear primary action, related things together, alignment and rhythm.
- E9 Layout: no overflow, clipping, overlap or jumps at small and large sizes, with long text (unbroken words and URLs too), other languages, large system fonts, the keyboard open, notches.
- E10 Interaction states: hover, focus, pressed, selected, disabled. Both themes.

**Accessibility** (WCAG 2.2 AA or the platform's equivalent)
- E11 Keyboard: everything reachable and operable, logical order, visible focus, no traps. Focus moves into dialogs and returns after, and is not lost when the focused element is removed, disabled or rendered again.
- E12 Names and roles: native elements first. Inputs, icon buttons and images have names. State (expanded, selected, invalid) is exposed.
- E13 Announcements: errors, results and live changes reach a screen reader. Headings and landmarks make sense.
- E14 Perception: contrast of 4.5:1 for text and 3:1 for large text and controls. Never colour alone. Works at 200% zoom. Respects reduced motion. Targets of at least 24×24 px, 44×44 on touch.

## C. Code

**Architecture**
- C1 Boundaries: each piece has one job and sits in the layer where the project puts it. UI, state and data access are not mixed where the project separates them.
- C2 State: one source of truth, as local as possible. Nothing stored that can be derived. Server data is not copied by hand into local state.
- C3 Data flow: clear component contracts, no long prop chains or hidden coupling, effects only to synchronise with something external.
- C4 Types: precise at the edges. No casts, `any` or silenced errors hiding a real mismatch.
- C5 Fit: follows the project's conventions and does not bring a second way of doing the same thing.

**Optimization** (the code itself; speed is part P)
- C6 Duplication: logic, styles or components that already exist in the project. Search for them.
- C7 Dead weight: unused code, props, styles, flags, dependencies. Leftovers of the old behaviour. Debug code.
- C8 Needless complexity: abstractions with one use, options nobody passes, conditions that cannot happen, code the platform or an installed library already provides.
- C9 Readability: misleading names, functions doing several things, comments that no longer match.

## P. Performance

Measure when the app runs; otherwise argue from the code with the size of data it will really see.

- P1 Rendering: what re-renders and how often. Unstable references, broad subscriptions or context, heavy work while rendering, missing or unstable list keys.
- P2 Large data: long lists, tables and maps without virtualisation, pagination or limits.
- P3 Network: request waterfalls, duplicate or unbatched calls, missing cache or cancellation, polling, fetching far more than is shown.
- P4 Download size: new dependencies and their weight, imports that defeat tree shaking, missing code splitting, server code shipped to the client.
- P5 Assets: image size and format, reserved dimensions, lazy loading, fonts.
- P6 First load and interaction: what blocks the first paint, layout shifts, long tasks, slow input. On mobile: cold start, work on the main thread, battery.
- P7 Cleanup: listeners, timers, subscriptions, observers and object URLs released.
- P8 Motion: animates transform and opacity, no layout reads and writes in a loop, smooth scrolling.
