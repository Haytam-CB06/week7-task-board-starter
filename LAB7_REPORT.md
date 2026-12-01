# Lab 7 – Task Board

## A. Smoke test results

| # | Action | Expected result | Before | After fixes |
|---|---|---|---|---|
| 1 | Open `/tasks` and monitor the Chrome console | The task list renders without console errors | Fail — HTTP 500 and a `TaskCard` compiler error on both loads | Pass — HTTP 200, three seeded cards, zero console errors |
| 2 | Type `Buy milk` and click **Add task** | A linked task card appears immediately | Fail — blocked by #1 because the form did not render | Pass — the Server Action returned success and one linked card appeared immediately |
| 3 | Press F5 | The newly added card remains | Fail — blocked by #1 because no task could be added | Pass — the linked `Buy milk` card remained after browser reload |
| 4 | Submit an empty title | A clear error appears below the title | Fail — blocked by #1 because the form did not render | Pass — `Title is required` appeared directly below the title |
| 5 | Click a task title | The detail shows the correct title and a Back link | Fail — blocked by #1 because there were no task links | Pass — `Read Chapter 7` and `Back to tasks` rendered |
| 6 | Reload, Tab through the form, type a task, and press Enter from the title field | A task card appears and inputs and buttons visibly show keyboard focus | Fail — blocked by #1 because the form did not render | Pass — both inputs and the submit button showed focus outlines, and Enter added a task |

## B. Bug notes

| Symptom (what you saw) | Boundary | Cause | Fix | Commit message |
|---|---|---|---|---|
| Opening `/tasks` twice returned HTTP 500 with no cards or form. Chrome reported a build error. The server terminal traced `app/tasks/page.tsx` to the `useState` import in `TaskCard.tsx`. | Server to client | The cause is a missing client boundary because Next.js treated the card as a Server Component, where `useState` cannot run. | Mark only the interactive task card as a Client Component. | Mark the interactive task card as a Client Component |
| Twice, `Buy milk` appeared only as an unlinked item inside the form and produced no stored card on a fresh visit. Empty title did nothing. Chrome recorded zero POSTs for click or Enter, and `FormData` contained only the note. The terminal showed GET requests and no Server Action call. | Browser to server | The cause is a client-only submit handler because it prevented the form POST, kept a separate local list, and never sent the unnamed title input or rendered the action's validation response. | Submit named fields through `createTask` with `useFormState`. Display returned field errors and remove the client-only list. | Submit named form fields through the task Server Action |
| On the first page load in two fresh Chrome processes, the list rendered with HTTP 200 but Chrome logged a resource 404. The console source identified `/favicon.ico`, which had no matching file or route. | Browser to server | The cause is a missing favicon because Chrome requests `/favicon.ico` for a page without a declared icon and Next.js has nothing to serve at that URL. | Add a small favicon using the App Router's `app/favicon.ico` convention. | Provide the favicon requested by Chrome |
| Entering `Buy milk` with Note blank twice sent `title=Buy milk` and `note=""`. The Server Action returned `Note cannot be empty`, and no card was saved. | Input to schema | The cause is passing the raw optional note because Zod's `.optional()` accepts `undefined` but rejects a blank string after trimming. | Convert an absent or whitespace-only note to `undefined` before validation. Keep Zod's checks for supplied notes. | Treat blank optional notes as absent before validation |
| Twice, the `Buy milk` POST returned `ok: true`. The current page kept the same card count, and a browser reload showed one more matching card. Enter also returned success without adding a card to the current page. | Store to screen | The cause is missing path revalidation because the action wrote to the store and returned without asking Next.js to refresh `/tasks`. | Revalidate `/tasks` after `store.add` succeeds. | Revalidate the task list after a successful save |
| Twice, clicking `Read Chapter 7` opened the not-found screen with no Back link, and direct `GET /tasks/1` returned 404. The store returned the task for numeric `1` and returned `undefined` for string `"1"`. | Action to store | The cause is a type mismatch because route parameters are strings at runtime and `store.get` compares IDs to numbers using strict equality. | Validate and convert the route parameter before calling the store. | Convert task route parameters to numeric store IDs |
| The starter cleared the title after its local submit. After connecting the Server Action, `Buy milk` remained in the field on two successful submissions even while the updated card appeared. The response had `ok: true` in each case. | Server to client | The cause is a missing success reset because this version of the React form kept its field values after processing the Server Action result. | Reset the native form when the action succeeds. Leave fields intact on validation errors. | Reset the form only after a successful save |

After the card rendered, Chrome exposed the missing favicon and the broken form. Connecting the form made check 4 pass and exposed the blank-note rejection. Serving the favicon made check 1 pass in two fresh browser contexts. Normalizing the note made check 3 pass. Revalidation made checks 2 and 6 pass. Converting the route ID made check 5 pass. The form reset kept all six passing.

## C. Regression test plan

| Bug | Exact action to run | Expected result |
|---|---|---|
| Card compiled as a Server Component | Open `/tasks` in Chrome. On **Read Chapter 7**, click **Show note**, then **Hide note**. | The list loads without a build error. The seeded note opens and closes. |
| Form kept a separate browser-only list | Enter `Buy milk` and `2% milk`, then click **Add task**. Reload and open the new card. Go back and submit an empty title. | A Server Action POST contains both fields. The linked card and its note survive reload. The empty submission displays `Title is required` and saves nothing. |
| Missing favicon | Open `/tasks` in a fresh Chrome session and inspect the console and network log. | Chrome loads the favicon successfully and reports no resource 404. |
| Optional note rejected when left blank | Enter the title `Water plants` with Note empty and click **Add task**. | A **Water plants** card appears with no note validation error. |
| List stale after save | Enter `Call the library` and click **Add task** while monitoring Network. Keep the page open without reloading. | The successful response adds the linked **Call the library** card to the current list. |
| Store received a string route ID | Click **Read Chapter 7**. Then open `/tasks/1abc` directly. | The seeded task detail shows **Read Chapter 7** and **Back to tasks**. The malformed ID shows the not-found view. |
| Form did not reset after wiring the action | Submit `Book a study room` with note `Thursday`. Then submit `Recover this title` with a 201-character note. | The successful submission clears both fields. The rejected submission displays the note error and preserves the entered title and note. |

## D. Stretch and Challenge verification

| Requirement | Result |
|---|---|
| Accessible title and note errors | Pass — submitting an empty title and a 201-character note showed both server errors directly below their fields. Chrome's accessibility tree gave the textboxes the descriptions `Title is required` and `Note is too long`. Both messages had `role="status"` and `aria-live="polite"`. A valid submission cleared both errors and added a card. [MANUAL VERIFICATION REQUIRED] Listen with a screen reader to confirm both polite announcements. |
| Keyboard focus | Pass — Tab focused both inputs and the submit button. Chrome matched `:focus-visible` and computed a 1 px outline on each. Enter from the title field added a card. |
| Empty state | Pass — a fresh dev server with the seed array temporarily empty displayed `No tasks yet. Add your first one.` with zero cards. Adding `First task` replaced the message with one card. The three original seeds were restored. |
| Loading state | Pass — with a temporary 1,500 ms delay in `store.all`, Chrome showed `Loading tasks...` with `role="status"`, then hid it when the three seeded cards rendered. The delay was removed. |
| Pending submit button | Pass — with a temporary 1,500 ms action delay, the idle button said `Add task`, became disabled and said `Adding...`, then returned to enabled `Add task` when the card appeared. The delay was removed. |
| Duplicate submission | Pass — a rapid Chrome double-click during the delayed action produced one POST and one `Rapid submission` card. |
| Regression test plan | Pass — section C has one scenario for every bug in section B. |

## E. Final verification

- Node.js `v22.17.0` and npm `10.9.2`. Installed the starter's pinned dependencies.
- `npm run typecheck` passed before Stretch and after the final changes.
- `npm run build` passed before Stretch and after the final changes. A leftover dev process interfered with one production check by writing into `.next`. After stopping it and rebuilding from a fresh output directory, `next start` passed all six smoke checks in Chrome.
- The production browser also showed the task note toggle, successful form reset, invalid-input retention, a new task detail with its note, whitespace-only note handling, and the not-found view for `/tasks/1abc`.
- Reviewed the full assignment diff. Restored the original seed data and the TypeScript configuration that Next.js rewrote on startup. Removed the temporary delays and test instrumentation.
- `git status` after committing this report showed a clean working tree on `lab7-bug-fix-polish`.
