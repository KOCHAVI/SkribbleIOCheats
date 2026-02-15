# Skribbl.io Helper Chrome Extension

## Project Description

The Skribbl.io Helper is a Chrome browser extension designed to assist players in the popular online drawing and guessing game, Skribbl.io. This extension provides real-time word suggestions based on the revealed letters of the current word hint, helping players guess more effectively. Additionally, it features an automated word collection system that gathers Hebrew word choices presented to the drawer, allowing players to build a personalized and relevant wordlist over time.

## Features

*   **Real-time Hint Matching:** Dynamically updates a list of possible words based on the revealed letters in the Skribbl.io game.
*   **Multi-Word Support:** Accurately processes and matches hints for words containing spaces (e.g., "ice cream").
*   **Intelligent Hint Extraction:** Handles complex DOM structures to correctly extract the hint, ignoring game-specific elements like word count displays.
*   **Automated Word Collection:** When it's your turn to draw, the extension automatically collects the word choices presented to you and stores them persistently.
*   **Persistent Wordlist:** Collected words are saved using `chrome.storage.local`, ensuring your custom wordlist grows and remains available across browser sessions and extension reloads.
*   **Modular and Readable Codebase:** The project code is split into several focused JavaScript files for easy understanding, maintenance, and future expansion.

## Installation

1.  **Download/Clone the Repository:** Obtain the project files by either downloading the ZIP archive or cloning the repository from GitHub.
2.  **Open Chrome Extensions Page:**
    *   Open your Chrome browser.
    *   Type `chrome://extensions` in the address bar and press Enter.
3.  **Enable Developer Mode:**
    *   In the top-right corner of the Extensions page, toggle the "Developer mode" switch to turn it ON.
4.  **Load Unpacked Extension:**
    *   Click the "Load unpacked" button that appears.
    *   Navigate to the directory where you saved/cloned the Skribbl.io Helper project and select the entire project folder.
5.  **Pin the Extension (Optional):** Click the puzzle piece icon in your Chrome toolbar, and then click the pin icon next to "Skribbl.io Helper" to make it easily accessible.

The extension is now installed and active!

## Usage

1.  **Navigate to Skribbl.io:** Go to [https://skribbl.io/](https://skribbl.io/) in your Chrome browser.
2.  **Start a Game:** Join or start any game.
3.  **Observe the Helper UI:** A transparent overlay will appear in the top-right corner of the game screen, displaying "Possible Matches."
4.  **Hint Suggestions:** As letters of the word hint are revealed during the game, the "Possible Matches" list will update in real-time with suggestions from its internal wordlist.
5.  **Word Collection (as a Drawer):** When it's your turn to draw and you are presented with three word choices:
    *   The extension will automatically detect these words.
    *   These words will be added to your personal collected wordlist, stored in `chrome.storage.local`.
    *   You can verify words are being collected by opening your browser's Developer Tools (`F12`), navigating to the "Application" tab, then "Local Storage," and selecting your extension ID. Look for the `skribblCollectedWords` key.

## Development Notes

This project underwent significant refactoring and debugging to achieve its current state, focusing on robustness, readability, and modularity.

### Key Architectural Decisions & Challenges:

*   **Modular Codebase:** The original monolithic `content.js` file was split into several highly focused JavaScript modules (e.g., `wordlist.js`, `regexUtils.js`, `wordFilter.js`, `uiElements.js`, `uiUpdate.js`, `hintExtraction.js`, `observerSetup.js`, `wordCollector.js`, `mainExecution.js`). This makes the codebase easier to understand, test, and maintain.
*   **Dynamic DOM Observation:** Skribbl.io's UI is highly dynamic. `MutationObserver`s are extensively used to efficiently detect changes in game elements (like hint letters being revealed or word choice options appearing) without continuously polling the DOM.
*   **Robust Initialization:** A `setInterval` (`findHintInterval`) acts as a fallback mechanism to ensure that the primary `MutationObserver`s are successfully attached to their target DOM elements, even if those elements load asynchronously or later than the initial script execution. This interval stops automatically once observers are successfully set up.
*   **Precise Hint Extraction:** The `getHintFromElements` function was refined multiple times to accurately parse the word hint from the DOM:
    *   It now iterates over `div.hint` elements.
    *   It correctly identifies and preserves literal spaces (which are also `div.hint`s with an `uncover` class and a space character).
    *   It intelligently filters out trailing "word count" `div.hint` elements that are part of the hint display but not the word itself.
*   **Flexible Word Matching (Regex):** The `hintToRegex` function in `regexUtils.js` creates robust regular expressions:
    *   It correctly escapes special regex characters in the hint string.
    *   It interprets `_` (underscore) as a wildcard (`.`) matching any single character.
    *   It preserves literal spaces, enabling accurate matching for multi-word phrases.
*   **Persistent Word Collection:** The `wordCollector.js` module implements the word collection feature:
    *   It uses a `MutationObserver` to detect when word choices are presented to the drawer (`div.words.show`).
    *   Collected words are stored in a `Set` for uniqueness.
    *   `chrome.storage.local` is used for persistent storage, making the collected words available across browser sessions.
    *   The necessary `storage` permission was added to `manifest.json`.

### Debugging Journey Highlights:

*   **Infinite Loading:** Initially, a broad `MutationObserver` on `document.body` caused an infinite loop due to self-triggering from UI modifications. This was resolved by making the `bodyObserver` disconnect once its target was found and by introducing the `setInterval` as a controlled, periodic "finder."
*   **Incorrect Selector:** The initial selector for the hint container (`.game-container .container`) became outdated, leading to hints not being found. This was corrected to `.hints .container` after DOM inspection.
*   **Space Handling in Hints:** The extension struggled to differentiate between letters and spaces in multi-word hints. This required refining `getHintFromElements` to properly handle `div.hint` elements that contained only a space.
*   **Word Count Element:** An extra `div.hint` element displaying word length counts (e.g., "5 3") was being incorrectly included in the hint string. This was resolved by filtering out the last element if it matched a numerical pattern.
*   **Regex Underscore Interpretation:** The regex did not treat `_` as a wildcard. The `hintToRegex` function was updated to correctly convert literal `_` characters in the hint string into `.` (regex wildcard).
*   **`chrome.storage.local` Permissions:** The word collection feature initially failed to save words due to missing `storage` permission in `manifest.json`. Adding this permission resolved the issue.
*   **Word Collection Observer Reliability:** Ensuring the `wordChoiceObserver` reliably detected word choices required careful selection of the observed parent element (`#game-canvas`) and appropriate configuration.

## Future Improvements

*   **User Interface for Word Management:** Develop a more sophisticated UI within the extension to allow users to view, edit, import, and export their collected wordlist.
*   **Custom Wordlist Integration:** Provide an easy way for users to import their own wordlists (e.g., from a text file).
*   **Advanced Hint Logic:** Implement more complex logic for hints (e.g., considering word categories, common phrases).
*   **Multilingual Support:** Expand beyond Hebrew to support other languages if desired.
*   **Performance Optimizations:** Continuously monitor and optimize script performance.

Thank you for using the Skribbl.io Helper!
