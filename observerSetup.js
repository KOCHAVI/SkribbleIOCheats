/**
 * @file observerSetup.js
 * @description Manages the MutationObserver for detecting changes in the Skribbl.io hint display.
 *   Relies on: `updateHelperUI` (uiUpdate.js), `filterWords` (wordFilter.js), `wordlist` (wordlist.js),
 *   `getHintFromElements` (hintExtraction.js).
 */

/** @type {HTMLElement | null} hintContainerElement - Stores a reference to the DOM element that displays the word hint. */
let hintContainerElement = null;
/** @type {MutationObserver | null} hintObserver - The MutationObserver instance for the hint container. */
let hintObserver = null;

/**
 * Finds the Skribbl.io hint container element and sets up a MutationObserver to watch for changes.
 * This observer detects when letters are revealed or when a new hint structure appears.
 *
 * Dependencies:
 * - `updateHelperUI(matches)`: To update the UI with new suggestions.
 * - `filterWords(hint, list)`: To get word suggestions based on the current hint.
 * - `wordlist`: The global list of words to filter against.
 * - `getHintFromElements(container)`: To parse the hint string from DOM elements.
 *
 * @returns {boolean} `true` if the hint container is found and the observer is set up (or already active), `false` otherwise.
 */
function findAndObserveHintContainer() {
  // If the observer is already set up and its target element still exists, there's nothing more to do.
  if (
    hintContainerElement &&
    hintObserver &&
    document.body.contains(hintContainerElement)
  ) {
    return true; // Already observing
  }

  // Attempt to find the hint container element using its CSS selector.
  // The hint container is typically within `<div class="hints"><div class="container">...</div></div>`.
  const newHintContainer = document.querySelector(".hints .container");

  // If the hint container is found:
  if (newHintContainer) {
    // If it's a new or different hint container than previously observed:
    if (newHintContainer !== hintContainerElement) {
      // Disconnect any old observer if it was active to avoid duplicate observations.
      if (hintObserver) {
        hintObserver.disconnect();
      }
      hintContainerElement = newHintContainer; // Update the reference to the current hint container.

      // Reset of closeWordsForRound is now handled in chatObserver.js when a new round starts.
      // Removed: lastCloseWord = null;

      // Configuration for the MutationObserver:
      // - `childList`: Observe when child elements are added or removed (e.g., new word in a new round).
      // - `subtree`: Observe changes in the entire subtree of the hint container.
      // - `attributes`: Observe changes to element attributes.
      // - `attributeFilter: ['class']`: Specifically watch for changes to the `class` attribute,
      //    which indicates revealed letters (e.g., `uncover` class being added/removed).
      const config = {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      };

      // The callback function that executes when observed mutations occur.
      const callback = function (mutationsList, observer) {
        let hintChanged = false;
        // Iterate through all mutations to determine if the hint has actually changed.
        for (const mutation of mutationsList) {
          // If child elements were added/removed (new hint structure) OR
          // If a class attribute changed on a 'hint' element (letter revealed).
          if (
            mutation.type === "childList" ||
            (mutation.type === "attributes" &&
              mutation.target.classList.contains("hint"))
          ) {
            hintChanged = true; // Mark that the hint display has changed.
            break; // No need to check further mutations.
          }
        }

        // If the hint display has changed, re-evaluate and update suggestions.
        if (hintChanged) {
          const currentHint = getHintFromElements(hintContainerElement); // Get the updated hint string.
          updateHelperUI(filterWords(currentHint, wordlist)); // Filter words and update the UI.
        }
      };

      // Create a new MutationObserver and start observing the hint container.
      hintObserver = new MutationObserver(callback);
      hintObserver.observe(hintContainerElement, config);

      // Perform an initial check in case the hint is already present when the observer is first set up.
      const initialHint = getHintFromElements(hintContainerElement);
      if (initialHint) {
        updateHelperUI(filterWords(initialHint, wordlist));
      }
    }
    return true; // Hint container found and being observed.
  } else {
    // If the hint container is not found (or disappeared):
    // Disconnect the hint observer if it was active to clean up resources.
    if (hintObserver) {
      hintObserver.disconnect();
      hintObserver = null;
      hintContainerElement = null;
    }
    updateHelperUI([]); // Clear any displayed suggestions.
    return false; // Hint container not found.
  }
}