# Hacker New Jobs Board

## Problem

Display the newest jobs from YC companies using the Hacker News API. The API first returns job IDs; each posting's details must then be fetched separately.

## Implementation

`App.tsx` retrieves the `jobstories` ID list, then requests item details in parallel. It presents six available jobs per page, skipping missing, deleted, or dead records. If a batch contains unavailable records, it reads the next IDs until it fills the page or runs out of IDs.

`JobPost.tsx` renders one posting's title, poster, and timestamp. A returned URL makes the title an external link.

An `AbortController` cancels outstanding requests when the component unmounts. A ref prevents duplicate concurrent requests, while another ref tracks the next unconsumed job ID. The project is displayed in an iframe so its page styles stay scoped.

## Execution flow

1. Render the loading status and request `/v0/jobstories.json`.
2. Take up to the number of IDs needed to fill the current page.
3. Request each item's details concurrently.
4. Append active job records; skip missing, deleted, and dead items.
5. If the page is not full and more IDs remain, fetch the next IDs.
6. Show Load more only while IDs remain. Disable the button during requests.
7. Link titles with a returned `url` to the job page in a new tab.

## Accessibility and edge cases

- Job titles with URLs are ordinary links, and Load more is a native button, so both work with a keyboard.
- The button is natively disabled while details are loading.
- Missing, deleted, and dead items are skipped without leaving holes when more IDs are available.
- A final page may contain fewer than six jobs; the button is hidden as soon as the ID list is exhausted.
- An empty ID list makes no detail requests.
- API errors display an announcement and allow retrying.

## Tests

Run `npm test` from `playground/`. Tests cover loading state, six initial jobs, job links, filling a page around unavailable records, keyboard activation, disabled loading state, partial final pages, and avoiding empty details requests. JobPost tests cover row content and URL behavior. All network requests are mocked.

## Complexity

For `k` candidate IDs needed to fill a page, the details are fetched concurrently in O(k) requests. The in-memory list grows linearly with the number of displayed jobs. The ID cursor and request controller use O(1) additional state.
