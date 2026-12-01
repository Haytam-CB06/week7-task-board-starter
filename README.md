# Lab 7 – Task Board Bug-Fix and Polish

**Course** SFWE475/CPRG201 · Advanced Web Programming / Further Topics in Internet Programming, Databases and SQL

**Term** Fall 2026–2027

## Contributors

| Student | Name | Student number |
|---|---|---|
| 1 | Haytam CHARAFI | 2303060049 |
| 2 | Emin Khanlarov | 2203060208 |

## 1. Run the project

Use Node.js 20 or later. The lab was verified with Node.js `v22.17.0` and npm `10.9.2`.

```sh
npm install
npm run dev
```

Open [the task board](http://localhost:3000/tasks).

## 3. Smoke test

The starter failed on two initial loads. Check 1 blocked the other five checks because the form and task links never rendered. The final run used Chrome against the production server.

| # | Do this | You should see | Before | After fixes |
|---|---|---|---|---|
| 1 | Open `/tasks` with the Console open. | The list appears without console errors. | **Fail.** HTTP 500 on both loads. The compiler flagged `useState` in `TaskCard.tsx`. | **Pass.** HTTP 200, three starting cards, and zero console errors. |
| 2 | Enter `Buy milk` and click **Add task**. | A linked **Buy milk** card appears immediately. | **Fail.** Blocked by check 1. | **Pass.** One linked card appeared after the action succeeded. |
| 3 | Reload the page with F5. | **Buy milk** stays on the list. | **Fail.** Blocked by check 1. | **Pass.** The card remained after reload. |
| 4 | Leave the title empty and click **Add task**. | A clear error appears below the title. | **Fail.** Blocked by check 1. | **Pass.** The form displayed `Title is required`. |
| 5 | Open **Read Chapter 7** from the list. | The detail shows the task title and a Back link. | **Fail.** Blocked by check 1. | **Pass.** The detail showed **Read Chapter 7** and **Back to tasks**. |
| 6 | Reload `/tasks`. Tab through the form, enter a title, and press Enter from the title field. | The task appears and keyboard focus is visible. | **Fail.** Blocked by check 1. | **Pass.** Both fields and the submit button showed focus outlines, and Enter added the task. |

## 4. Core verification

All six smoke checks passed after the fixes. `npm run typecheck` and `npm run build` passed before Stretch and again after the final application changes. The original starting tasks were restored, and the test delays and instrumentation were removed.

## 5. Stretch verification

| Requirement | Result |
|---|---|
| Accessible title and note errors | **Pass in Chrome.** An empty title and a 201-character note produced field-level errors. Chrome's accessibility tree showed `Title is required` and `Note is too long` as the textbox descriptions. Both messages had `role="status"` and `aria-live="polite"`. A valid submission cleared the errors and added a task. |
| Screen-reader announcements | **[FILL IN: Record the screen reader used and whether it announced each error without moving focus. Submit an empty title and a 201-character note to test both.]** |
| Empty state | **Pass.** With the starting array temporarily empty, the page displayed `No tasks yet. Add your first one.`. Adding the first task replaced that message with a card. |
| Loading state | **Pass.** With a temporary 1,500 ms store delay, `Loading tasks...` appeared and then cleared when the three starting cards rendered. |

## 6. Challenge verification and regression test plan

With a temporary 1,500 ms action delay, **Add task** became disabled and showed **Adding...**. A rapid double-click produced one POST and one new card. The enabled **Add task** label returned when the save finished.

| Bug | Exact action to run | Expected result |
|---|---|---|
| Task card compiled as a Server Component | Open `/tasks`. On **Read Chapter 7**, select **Show note**, then **Hide note**. | The list renders and the seeded note opens and closes. |
| Form kept a browser-only list | Add `Buy milk` with note `2% milk`. Reload, open the new card, then return and submit an empty title. | The Network tab shows a Server Action POST containing both fields. The card and note survive reload. An empty title displays `Title is required` and creates zero cards. |
| Missing favicon | Open `/tasks` in a fresh Chrome session and inspect Console and Network. | The icon loads successfully and Chrome reports zero resource 404s. |
| Blank optional note rejected | Add `Water plants` with the Note field empty. | The linked card appears without a note validation error. |
| List stayed stale after a save | Add `Call the library` and keep the current page open. | After the successful action, the new card appears without a reload. |
| Detail page passed a string ID to the store | Open **Read Chapter 7**, then visit `/tasks/1abc` directly. | The seeded detail shows its title and Back link. The malformed ID shows the not-found view. |
| Form retained values after a successful save | Add `Book a study room` with note `Thursday`. Then enter `Recover this title` with a 201-character note and submit. | Success clears both fields. The overlong note displays an error and both entered values stay available to edit. |

## 7. Bug notes

| Symptom (what you saw) | Boundary | Cause | Fix | Commit message |
|---|---|---|---|---|
| Opening `/tasks` twice returned HTTP 500. The terminal traced the error to the card's `useState` import. | Server to client | Next.js treated the interactive card as a Server Component, where the hook cannot run. | Marked `TaskCard.tsx` as a Client Component. | Mark the interactive task card as a Client Component (`d690086`) |
| Twice, **Buy milk** appeared only inside the form. Empty title did nothing. Chrome recorded zero POSTs, and `FormData` contained the note alone. | Browser to server | The click handler prevented submission, stored titles in browser state, and left the title input unnamed. | Sent named fields through `createTask` with `useFormState` and displayed the returned errors. | Submit named form fields through the task Server Action (`0fd3c25`) |
| After the list rendered, a fresh Chrome session reported a 404 for `/favicon.ico`. | Browser to server | Chrome requested the default favicon URL and the app had no matching file. | Added `app/favicon.ico`. | Provide the favicon requested by Chrome (`1267aa1`) |
| Two **Buy milk** submissions with a blank note returned `Note cannot be empty` and saved zero cards. | Input to schema | A blank note arrived as an empty string. Zod's optional field accepts `undefined` and requires any supplied note to be nonempty. | Converted blank and whitespace-only notes to `undefined` before validation. | Treat blank optional notes as absent before validation (`57e22ea`) |
| Twice, the action returned `ok: true`, yet the matching card count increased only after a browser reload. | Store to screen | The action wrote the task without invalidating the list route. | Called `revalidatePath('/tasks')` after `store.add`. | Revalidate the task list after a successful save (`0c4da5e`) |
| Clicking **Read Chapter 7** twice showed the not-found page. A direct request to `/tasks/1` returned HTTP 404. | Action to store | The route supplied `"1"` as a string. The store returned a task for numeric `1` and no result for the string. | Validated the route segment and converted it to a number before lookup. | Convert task route parameters to numeric store IDs (`469903f`) |
| After connecting the Server Action, the title stayed filled on two successful saves even though the new card appeared. | Server to client | The form kept its field values after the action returned success. | Reset the form on success and preserved the entered values on validation errors. | Reset the form only after a successful save (`670cef4`) |

> The symptom was that the task only appeared after reload. The boundary was store to screen. The root cause was a missing `revalidatePath` call after the store write.

## 8. Where things live

| Idea | File |
|---|---|
| Zod schema and Task type | `lib/schemas.ts` |
| In-memory store | `lib/store.ts` |
| Server Action | `app/tasks/actions.ts` |
| List and empty state | `app/tasks/page.tsx` |
| Task detail | `app/tasks/[id]/page.tsx` |
| Loading state | `app/tasks/loading.tsx` |
| Form, card, and pending submit button | `components/` |

## 10. Hand-in

**Submission link or reference, if required** [FILL IN: Paste the repository, pull request, or course portal submission reference specified by the instructor.]

<details>
<summary>Lab sheet reference tables</summary>

### Lab schedule

| Part | What you do | Time |
|---|---|---|
| 1 | Set up and run the project | 10 min |
| 2 | Review the debugging method | 5 min |
| 3 | Run and record the smoke test | 10 min |
| 4 | Fix the failing Core checks | 50 min |
| 5 | Verify accessible errors and empty and loading states | 25 min |
| 6 | Verify the pending button and write the regression plan | 10 min |
| 7–9 | Review the bug notes, hints, and wrap-up | 10 min |

### Setup troubleshooting

| Symptom | What to do |
|---|---|
| `npm` is unavailable | Check that Node.js 20 or later is installed, then reopen the terminal. |
| Port 3000 is already in use | Stop the previous dev server or start this one with `npm run dev -- -p 3001`. |
| A source edit does not appear in the browser | Save the file and check the dev terminal for compiler errors. |
| The starter shows an error on load | Record it in the baseline smoke test and inspect the Console and terminal. |

### Debugging boundaries

| Boundary | The question to ask | Where to look |
|---|---|---|
| Browser to server | Did the request arrive? | Network panel and terminal |
| Input to schema | What arrived, and did Zod accept it? | Request payload, schema, and action result |
| Server to client | Is the component running on the right side? | Client directive and compiler error |
| Action to store | What reached the store, and what did it return? | Store inputs, lookup results, and write results |
| Store to screen | Did the page render the latest store data? | Revalidation call and rendered list before and after reload |

</details>
