# Shared checklist: tests, bugs and regressions, security

One agent per part, covering frontend and backend together when both changed. Points marked *front* or *back* apply to that side only. Account for every point; "does not apply" is a valid answer.

## T. Tests

List the behaviours this change adds, alters or removes. For each one, find the test that would fail if it broke.

- T1 New behaviour: main path, limits, errors and permissions each have a test at the cheapest level that proves it.
- T2 Changed behaviour: existing tests were updated for a reason, not bent to pass. Skipped, deleted or loosened tests are justified.
- T3 Fixed bugs: each has a test that fails without the fix.
- T4 Worth: tests check results a user or caller would notice, not the implementation or the mocks. They can actually fail.
- T5 Reliability: no dependence on time, order, network, random values or shared state. No sleeps.
- T6 Realism: mocks and fixtures match the real contract. Database behaviour (constraints, transactions, migrations) is tested against a real one where the project can.
- T7 Both sides: if the contract between front and back changed, something would fail when only one side is updated.
- T8 Upkeep: follows the project's helpers and style. No duplicated or needless tests.

Say exactly which tests are missing and what each should check, the important ones first.

## B. Bugs and regressions

Do not only read: for each changed function or screen, run it in your head with real values, odd values and failures. Then do the same from each caller in the reach list.

**Bugs**
- B1 Intent: the code does what the change says, completely. Nothing promised is missing.
- B2 Logic: conditions, negations, operators, off-by-one, precedence, early returns, unhandled cases.
- B3 Values: null, undefined, empty, zero, negative, huge, duplicated, unexpected type, Unicode.
- B4 Time, numbers and text: time zones, daylight saving, rounding, money, overflow, locale, encoding.
- B5 Async: missing awaits, races, stale closures, out-of-order responses, double submit, cancellation, use after unmount or close.
- B6 Shared state: concurrent writes, read-then-write, mutation of shared objects, cache out of step, non-atomic updates.
- B7 Failures: swallowed errors, wrong fallback, partial writes, resources left open, retries that repeat an effect.
- B8 Environment: missing config, other browsers or OS versions, first run, upgrade with old data or local storage, offline. New config keys and environment variables are set and listed wherever the project keeps them (example env file, deploy config, CI).

**Regressions**
- B9 Callers: every user of something changed still works: signature, return value, nullability, errors, order, side effects, timing.
- B10 Removed or moved: nothing still points to it, including strings, routes, jobs, styles, translations, docs, analytics.
- B11 Old behaviour: go through the deleted lines one by one. Each guard, case or side effect is still covered or was dropped on purpose.
- B12 Data already out there: stored rows, caches, queued messages, saved URLs and tokens made by the old version still work.
- B13 Defaults and flags: behaviour with the flag on and off. Changed defaults reach only who they should.

**Front and back together** (when both changed, or a contract did)
- B14 Contract: paths, methods, field names, types, nullability, enums, dates and formats match on both sides. Read both, do not trust the shared type.
- B15 Errors: every status and error the back can send is handled by the front, and expired sessions too.
- B16 Rules: validation and limits agree on both sides.
- B17 Deploy: old front with new back, and new front with old back, do not break. Installed apps stay old for months.

## S. Security

Follow the data: where untrusted input enters, where it ends up, and who may call it. Report what can be exploited, with the steps, not theory.

- S1 Authentication: new entry points require it. Sessions, tokens, reset and logout are handled properly.
- S2 Authorisation: checked on the server for each object and action, including other users' and other tenants' ids, lists, exports, files and realtime channels.
- S3 Injection: SQL, NoSQL, shell, path, template, header, log, and prompts given to a model.
- S4 *front* Output: XSS through raw HTML, URLs, Markdown or third-party content. Open redirects. `postMessage`, deep links and webviews check their origin.
- S5 *front* Exposure: secrets, private keys or internal data in the bundle, local storage, URLs, analytics or error reports. Hiding a button is not a permission.
- S6 *back* Input: validated at the boundary for type, size and allowed fields (mass assignment). Uploads, SSRF, unsafe deserialisation.
- S7 *back* Requests: CSRF, CORS, cookie flags, rate limits on costly or sensitive actions, webhook signatures, replay.
- S8 Data: personal data collected, logged, returned or kept beyond need. Encryption where the project requires it. Errors reveal nothing internal.
- S9 Secrets: none in code, history of this branch, fixtures or logs. If you find one, report its location and type, never its value.
- S10 Cryptography: standard libraries, secure randomness, proper password hashing, constant-time comparison.
- S11 Dependencies and config: new packages are the real ones, maintained and without known serious holes. Permissions, CI, containers and cloud rules are no wider than needed.
- S12 Abuse: limits, prices, quantities, coupons and steps cannot be skipped or raced to the user's advantage.
