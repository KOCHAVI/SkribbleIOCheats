/**
 * @file wordCollector.js
 * @description Manages the collection and persistence of new words learned from Skribbl.io.
 *   Uses `chrome.storage.local` for cross-session persistence.
 */

/** @type {Set<string>} collectedWords - An in-memory Set to store unique words collected during gameplay. */
let collectedWords = new Set();
/** @type {MutationObserver | null} wordChoiceObserver - The MutationObserver instance for detecting word choice UI. */
let wordChoiceObserver = null;

/**
 * Asynchronously loads collected words from Chrome's local storage.
 * If successful, populates the `collectedWords` Set.
 */
async function loadCollectedWords() {
  try {
    const data = await chrome.storage.local.get(['skribblCollectedWords']);
    if (data.skribblCollectedWords && Array.isArray(data.skribblCollectedWords)) {
      collectedWords = new Set(data.skribblCollectedWords);
    }
  } catch (error) {
    console.error("Skribbl.io Helper: Error loading collected words:", error);
  }
}

/**
 * Asynchronously saves the current set of collected words to Chrome's local storage.
 */
async function saveCollectedWords() {
  try {
    await chrome.storage.local.set({ skribblCollectedWords: Array.from(collectedWords) });
  } catch (error) {
    console.error("Skribbl.io Helper: Error saving collected words:", error);
  }
}

/**
 * Sets up a MutationObserver to detect when the word choice UI (`div.words.show`) appears
 * and extracts the words presented to the drawer. These words are then added to the
 * `collectedWords` set and saved persistently.
 *
 * Dependencies:
 * - `collectedWords` (global Set for in-memory storage)
 * - `saveCollectedWords()`: To persist the collected words.
 */
function setupWordChoiceObserver() {
  // Try to find the main game canvas element, which is the parent for the word choice UI.
  // The user identified this as a div with id "game-canvas".
  const gameCanvas = document.querySelector("#game-canvas");

  // If the game canvas isn't found yet, the observer cannot be set up.
  if (!gameCanvas) {
    return;
  }

  // If an observer is already active, disconnect it to prevent duplicates or re-observation.
  if (wordChoiceObserver) {
    wordChoiceObserver.disconnect();
  }

  // Configuration for the MutationObserver:
  // - `childList`: Observe when child nodes are added or removed (e.g., the word choice div appears).
  // - `subtree`: Observe changes in the entire subtree of the game canvas.
  // - `attributeFilter: ['class']`: Focus on changes to the `class` attribute (e.g., `show` class added).
  const config = { childList: true, subtree: true, attributeFilter: ['class'] };

  // The callback function that executes when observed mutations occur.
  const callback = function (mutationsList, observer) {
    // Look for the specific word choice container element when it's visible.
    const wordChoicesDiv = gameCanvas.querySelector(".words.show");
    if (wordChoicesDiv) {
      // If the word choice div is found, extract all individual word elements within it.
      const wordElements = wordChoicesDiv.querySelectorAll(".word");
      wordElements.forEach(wordEl => {
        const word = wordEl.textContent.trim(); // Get the word text, trimmed of whitespace.
        // If the word is valid (not empty) and not already in our collection:
        if (word && !collectedWords.has(word)) {
          collectedWords.add(word); // Add the new word to the in-memory set.
          saveCollectedWords(); // Persist the updated set to storage.
          console.log("Skribbl.io Helper: Added new word to collection:", word); // Notify user.
        }
      });
    }
  };

  // Create a new MutationObserver and start observing the game canvas for word choice changes.
  wordChoiceObserver = new MutationObserver(callback);
  wordChoiceObserver.observe(gameCanvas, config);
}