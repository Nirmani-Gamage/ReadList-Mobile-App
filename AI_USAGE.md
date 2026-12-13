# AI Usage

## Tools Used

- **Claude (chat):** Used to plan the project in phases, write the prompts I gave to Claude Code, explain technical concepts (in English and Sinhala), help debug problems, and check my documentation for accuracy.
- **Claude Code (Claude Opus):** Used through the VS Code terminal to help develop and improve the application.
- **ChatGPT:** Used to understand technical concepts, discuss implementation approaches, and improve the project documentation.
- **Official Documentation:** Used to check the correct usage of libraries, APIs, and development tools.

## What I Used AI For

- I used Claude Code to help develop different parts of the application, including project setup, authentication, navigation, book listing, book details, favourites, sharing, deep linking, and dark mode.
- I used AI to add extra features beyond the brief: search, reading shelves, "More by this author", recently viewed and "Surprise me", as well as a visual redesign of the app.
- I used AI assistance when creating unit tests and checking colour contrast and accessibility.
- I used AI to identify and fix errors during development, especially when testing deep links through Expo Go.
- I also used AI to help prepare and organize the README documentation. I wrote the Key decisions section myself and used AI only to check it for accuracy.
- Claude (chat) helped me break the assignment into phases and wrote the prompt for each one. I decided what to build (including the UI redesign and the extra features), read and understood each change, tested every phase on my phone, and only then committed it.

## Cases Where I Corrected or Changed the AI's Output

### 1. Deep Link in Expo Go

Initially, the deep link configuration only accepted the `readlist://` scheme, so links opened through Expo Go were not working correctly. Instead of opening the relevant book details page, the app navigated to the Home screen. I investigated this using temporary debug logs and found that the `exp://` URL prefix was not being recognized. I updated the deep link configuration to support Expo Go URLs and tested it on my phone. After confirming that it worked, I removed the temporary debug logs.

### 2. Registration

Newly registered users could not log in because DummyJSON does not permanently save newly registered accounts. I checked the assignment brief and confirmed that simulated registration with DummyJSON is allowed, so I kept it and made sure the app, README and demo explain that users should log in with the demo account.

### 3. Token Expiry

The initial token expiry time was 60 minutes. I changed it to 1440 minutes (24 hours) so that the login session would remain active throughout the application demonstration.

### 4. Screen Orientation

Initially, the application was restricted to portrait orientation. I changed the orientation setting in `app.json` to `default` so that the application could also display properly on wider screens and demonstrate the two-column layout.

### 5. Fast Refresh Error

During development, I encountered a Fast Refresh error after deleting some files while Metro was running. I solved this by restarting the Expo development server with a cleared cache using `npx expo start -c`.

### 6. Git Commits

I decided to handle all Git commits myself instead of allowing the AI tool to create commits. Before committing, I reviewed the generated code changes and file structure to make sure they matched my requirements.

### 7. Visual Redesign

I felt that the initial design of the application was too basic, so I used AI assistance to improve the visual appearance step by step. I specifically instructed it to focus only on the UI without changing the existing application logic. I used a separate `polish` branch and created a `v1.0-before-polish` tag so that I could return to the previous version if necessary. I also tested the changes before committing them.

### 8. More Books by This Author

When I implemented the "More by this author" section, most of the displayed books had placeholder covers. I found that Open Library was returning many recent translations without cover images. To improve the results, I increased the API request limit from 12 to 50, giving the application more books to find available covers.

### 9. Testing Debounced Search

Initially, testing the debounce hook was difficult because the project did not have a React test renderer installed. Instead of adding another dependency, Claude Code moved the timing logic into a pure function called `createDebouncer`, and I agreed with this approach because it kept the project free of extra packages and still let the debounce be tested with fake timers.

## How I Verified the Code

- I used `npm run typecheck`, `npm run lint`, and `npm test` to check the code and run the test suite. The project passed all 252 tests.
- I ran the application on my Android phone using Expo Go and tested the main features, including login, book listing, book details, favourites, sharing, and dark mode.
- I tested error states by turning on airplane mode.
- I tested deep linking in different situations, including when the user is logged out, when the app is opened from a closed state, and when an invalid book ID is provided.
- I installed the release APK built with EAS and tested the real `readlist://book/<id>` link on my phone.
- I restarted the application to check whether saved favourites and theme preferences were still available.
- I reviewed the code changes before committing them to Git.
- I also checked that the authentication token was stored using Expo SecureStore rather than AsyncStorage.