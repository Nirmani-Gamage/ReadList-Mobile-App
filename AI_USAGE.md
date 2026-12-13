<!-- REWRITE IN MY OWN WORDS -->

# AI usage

> Template: the bullets below are facts and notes to rewrite in my own words before submission.

## Tools used

- _(e.g. Claude Code (Claude Opus) in the terminal, used through the project folder)_
- _(any other tools: ChatGPT, Copilot, docs, Stack Overflow …)_

## What I used AI for

- _(e.g. scaffolding each phase from my own written phase prompts: setup, theme and store, auth, navigation, Home list, Details, favourites, share and deep link, dark mode)_
- _(e.g. writing unit tests, the colour-contrast checks, and this README)_
- _(e.g. debugging the deep link in Expo Go)_
- _(what I wrote or decided myself: the requirements and constraints in each prompt, the security rules, reviewing every diff …)_

## Cases where I corrected or changed the AI's output

- **Deep link in Expo Go**
  - The deep link only accepted `readlist://` prefixes, so in Expo Go a shared link silently landed on Home.
  - I found the cause with temporary `[DEEPLINK]` logging, which printed `NO PREFIX MATCHED` for the `exp://` URL.
  - The fix adds `exp://<host>/--/` prefixes when running in Expo Go, and the share link is built the same way.
  - I removed the debug logging after testing on my phone.
- **Registration**
  - New accounts couldn't log in, because DummyJSON doesn't store registered users.
  - The README and the app (the alert after registering) now explain that registration is simulated and point to the demo account.
- **Token expiry**
  - Changed from 60 to 1440 minutes (24 h), so the session doesn't expire during the demo.
- **Orientation**
  - Changed `app.json` `orientation` from `portrait` to `default`, so the 2-column layout (wide or landscape screens) can be shown.
- **Fast Refresh error**
  - A Fast Refresh error appeared after files were deleted while Metro was running.
  - Fixed by restarting Metro with a cleared cache (`npx expo start -c`).
- **Commits**
  - I chose to make every commit myself instead of letting the agent commit.
  - I reviewed the changes and the suggested file split for each phase before committing.
- **Visual redesign**
  - I thought the first version looked too basic, so I asked for a step-by-step visual redesign with strict rules: presentation only, no logic changes, and all tests must pass.
  - I tested and committed each step myself on a separate `polish` branch, with a tag (`v1.0-before-polish`) to roll back to.
- **"More by this author" covers**
  - The row showed mostly placeholder covers, because Open Library lists an author's recent translations first.
  - I changed the request limit from 12 to 50, so more books with covers are found.
- **Testing the debounce without a new package**
  - No React test renderer was installed, so the hook couldn't be rendered in Jest.
  - Instead of adding a package, the debounce timing was moved into a pure function (`createDebouncer`) and tested with fake timers.

## How I verified the code

- _(e.g. `npm run typecheck`, `npm run lint` and `npm test` (163 tests) passing after every phase)_
- _(e.g. running the app in Expo Go on my phone: login, list, details, favourites after restart, share, deep links in each state (logged out, cold start, bad id), dark mode after restart)_
- _(e.g. testing the release APK built with EAS)_
- _(e.g. reading each diff before committing, and checking the token is only in SecureStore)_
