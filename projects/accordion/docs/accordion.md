# Accordion

## Problem

Show a vertical list of titled sections. Each section can reveal or hide its own content when its title is activated.

## Concept

The Accordion stores the identifiers of expanded sections in a Set. A Set makes the expanded state independent per section: toggling one value adds or removes only that value.

The title is a native button, so it can be reached and activated with a keyboard. The content uses the HTML `hidden` attribute while collapsed.

## Implementation

- `src/app.tsx` supplies the HTML, CSS, and JavaScript section data.
- `src/accordion.tsx` owns expanded state and renders the reusable component.
- `src/styles.css` contains the supplied presentation styles.
- `src/index.tsx` mounts the standalone project.
- `AccordionProject.jsx` embeds the standalone demo in the shared project playground.

## Execution walkthrough

1. The component initializes `openSections` as an empty Set, so all sections start collapsed.
2. Each section checks whether its `value` is in the Set.
3. Clicking its title clones the current Set.
4. The selected value is removed if it was open, or added if it was closed.
5. React renders the updated Set. Only that section's content visibility and chevron class change.

## Edge cases

- An empty `sections` array renders an empty accordion.
- Every section should have a unique `value`; duplicate values share the same open/closed state.
- Sections are independent, so several can remain expanded at the same time.
- Empty content can still be toggled; it simply reveals no text.

## Real-world demonstration

The demo presents short reference notes about HTML, CSS, and JavaScript. The same independent disclosure pattern is useful for FAQs, product details, and settings groups.

## Complexity

For `n` sections, rendering checks each section against the Set, taking O(n) time and O(n) rendered elements. Toggling a section clones the Set and therefore takes O(n) time and O(n) additional space in the number of currently open sections.
