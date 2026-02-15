/**
 * @file mainExecution.js
 * @description This is the main entry point for the Skribbl.io Helper content script.
 *   It orchestrates the initialization of UI, hint observation, and word collection.
 *   Relies on global variables and functions from other modules:
 *   - `createHelperUI`, `updateHelperUI` (uiUpdate.js)
 *   - `findAndObserveHintContainer` (observerSetup.js)
 *   - `setupWordChoiceObserver`, `loadCollectedWords` (wordCollector.js)
 *   - `helperUI` (uiElements.js)
 */

/** @type {number | null} findHintInterval - Stores the ID of the interval used to repeatedly search for the hint container. */
let findHintInterval = null;

/** @type {Set<string>} closeWordsForRound - Stores words that have been identified as "close" in the current round. */
const closeWordsForRound = new Set();

/** @type {Set<string>} usedWordsForRound - Stores words that have been used (guessed) in the current round. */
const usedWordsForRound = new Set();

/** @type {boolean} isAutoGuessingActive - Flag to track if the auto-guessing feature is currently active. */
let isAutoGuessingActive = false;

/** @type {number | null} autoGuessIntervalId - Stores the ID of the interval for auto-guessing. */
let autoGuessIntervalId = null;

/** @type {boolean} isWordBeingSent - Flag to indicate if a word has just been sent (to prevent immediate re-sending). */
let isWordBeingSent = false;

/**
 * Starts the auto-guessing process. It will attempt to guess the first word
 * in the suggestions list every 1 second.
 */
function startAutoGuessing() {
  if (autoGuessIntervalId !== null) {
    console.warn("Skribbl.io Helper: Auto-guessing is already active.");
    return;
  }

  isAutoGuessingActive = true;
  console.log("Skribbl.io Helper: Auto-guessing started.");

  // Function to be executed every interval
  const guess = () => {
    const matchesList = document.getElementById("skribbl-matches-list");
    if (matchesList && matchesList.firstElementChild) {
      const firstWordElement = matchesList.firstElementChild;
      // Ensure it's not the "No matches found." message
      if (
        firstWordElement.textContent &&
        firstWordElement.textContent !== "No matches found."
      ) {
        typeAndSendMessage(firstWordElement.textContent);
      } else {
        // If no valid words, stop auto-guessing
        stopAutoGuessing();
      }
    } else {
      // If the list is not found or empty, stop auto-guessing
      stopAutoGuessing();
    }
  };

  // Execute once immediately, then every 1 second
  guess();
  autoGuessIntervalId = setInterval(guess, 1000);
}

/**
 * Stops the auto-guessing process.
 */
function stopAutoGuessing() {
  if (autoGuessIntervalId !== null) {
    clearInterval(autoGuessIntervalId);
    autoGuessIntervalId = null;
    isAutoGuessingActive = false;
    console.log("Skribbl.io Helper: Auto-guessing stopped.");
  }
}

/**
 * Adds a word to the set of words identified as "close" in the current round and updates the UI.
 * @param {string} word The word to mark as close.
 */
function addCloseWord(word) {
  if (word) {
    closeWordsForRound.add(word.toLowerCase()); // Store in lowercase for case-insensitive comparison
    // Trigger an update of the helper UI to apply the new filter
    if (hintContainerElement) {
      updateHelperUI(
        filterWords(getHintFromElements(hintContainerElement), wordlist),
      );
    }
  }
}

/**
 * Adds a word to the set of words used in the current round and updates the UI.
 * @param {string} word The word to mark as used.
 */
function addUsedWord(word) {
  if (word) {
    usedWordsForRound.add(word.toLowerCase()); // Store in lowercase for case-insensitive comparison
    // Trigger an update of the helper UI to apply the new filter
    if (hintContainerElement) {
      // hintContainerElement is from observerSetup.js
      // Ensure necessary globals are available to updateHelperUI and filterWords
      // This is a common pattern for content scripts to access globals from other scripts
      updateHelperUI(
        filterWords(getHintFromElements(hintContainerElement), wordlist),
      );
    }
  }
}

/**
 * Initiates the search for the Skribbl.io game elements and sets up observers.
 * This function tries to find and observe the hint container immediately.
 * If not found, it sets up a recurring interval to check for it periodically.
 * It also sets up the observer for word choice selection and chat messages.
 *
 * Dependencies:
 * - `setupWordChoiceObserver()`: To observe and collect word choices.
 * - `setupChatObserver()`: To observe chat for "close" messages.
 * - `findAndObserveHintContainer()`: To find the hint container and set up its observer.
 */
function startSearch() {
  // Clear any existing interval to prevent multiple simultaneous searches.
  if (findHintInterval) {
    clearInterval(findHintInterval);
  }

  // Set up the observer for detecting word choices.
  // This is called here and potentially in the interval to handle dynamic loading.
  setupWordChoiceObserver();

  // Set up the observer for detecting "close" messages in chat.
  // This is called here and potentially in the interval to handle dynamic loading.
  setupChatObserver();

  // Attempt to find and observe the hint container immediately.
  // If successful, there's no need for a recurring interval for this task.
  if (findAndObserveHintContainer()) {
    return;
  }

  // If the hint container is not found immediately, set up an interval to check periodically.
  // This handles cases where game elements load dynamically after the initial script execution.
  findHintInterval = setInterval(() => {
    // Re-call setupWordChoiceObserver in case gameContainer was not available initially.
    setupWordChoiceObserver();
    // Re-call setupChatObserver in case chat elements were not available initially.
    setupChatObserver();
    // If the hint container is now found, clear the interval as observation has begun.
    if (findAndObserveHintContainer()) {
      clearInterval(findHintInterval);
    }
  }, 1000); // Check every 1 second.
}

// --- Initial Script Execution ---

// Asynchronously load any previously collected words from storage as soon as the script starts.
loadCollectedWords();

// Check if the DOM is already fully loaded or interactive.
if (
  document.readyState === "complete" ||
  document.readyState === "interactive"
) {
  // If the helper UI has not been created yet, create it.
  if (!helperUI) {
    createHelperUI();
  }
  // Begin the search for game elements and set up observers.
  startSearch();
} else {
  // If the DOM is not yet ready, wait for the DOMContentLoaded event.
  // This ensures all HTML has been parsed before trying to access elements.
  window.addEventListener("DOMContentLoaded", () => {
    // If the helper UI has not been created yet, create it.
    if (!helperUI) {
      createHelperUI();
    }
    // Begin the search for game elements and set up observers.
    startSearch();
  });
}
