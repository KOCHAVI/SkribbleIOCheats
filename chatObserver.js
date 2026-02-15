/**
 * @file chatObserver.js
 * @description Manages a MutationObserver to watch the game chat for "close" guess messages,
 *   player guess messages (to filter out used words), and new round start messages.
 *   Relies on: `closeWordsForRound` (global variable from `mainExecution.js`),
 *              `addCloseWord` (function from `mainExecution.js`),
 *              `usedWordsForRound` (global variable from `mainExecution.js`),
 *              `addUsedWord` (function from `mainExecution.js`),
 *              `updateHelperUI` (function from `uiUpdate.js`),
 *              `filterWords` (function from `wordFilter.js`),
 *              `getHintFromElements` (function from `hintExtraction.js`),
 *              `hintContainerElement` (global variable from `observerSetup.js`).
 */

/** @type {MutationObserver | null} chatObserver - The MutationObserver instance for the game chat. */
let chatObserver = null;

/**
 * Sets up a MutationObserver to watch the Skribbl.io chat content for specific messages.
 * It detects "close" guess messages to add to `closeWordsForRound` for filtering suggestions.
 * It detects player guess messages to add to `usedWordsForRound`.
 * It also detects "X is drawing now!" messages to signal a new round and reset filters.
 *
 * Dependencies:
 * - `closeWordsForRound` (global variable, cleared by this function).
 * - `addCloseWord()`: To add a word to the list of close words.
 * - `usedWordsForRound` (global variable, cleared by this function).
 * - `addUsedWord()`: To add a word to the list of used words.
 * - `updateHelperUI()`: To refresh the UI with potentially new filtered suggestions or clear it.
 * - `filterWords()`: To re-filter suggestions after a 'close' word is found.
 * - `getHintFromElements()`: To get the current hint when re-filtering.
 * - `hintContainerElement`: The element containing the current hint.
 */
function setupChatObserver() {
  // Try to find the chat content container.
  const chatContent = document.querySelector(".chat-content");

  // If chat content is not found yet, the observer cannot be set up.
  if (!chatContent) {
    return;
  }

  // If an observer is already active, disconnect it to prevent duplicates.
  if (chatObserver) {
    chatObserver.disconnect();
  }

  // Configuration for the MutationObserver:
  // - `childList`: Observe when child nodes are added or removed (new chat messages).
  // - `subtree`: Observe changes in the entire subtree of the chat content.
  const config = { childList: true, subtree: true };

  // The callback function that executes when observed mutations occur in the chat.
  const callback = function (mutationsList, observer) {
    for (const mutation of mutationsList) {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'P') {
            // Check for "X is drawing now!" message to reset for a new round
            if (node.style.color === 'var(--COLOR_CHAT_TEXT_DRAWING)') {
              // This indicates a new round has started. Clear previous filters and UI.
              closeWordsForRound.clear(); // Clear all close words for the new round
              usedWordsForRound.clear(); // Clear all used words for the new round
              isWordBeingSent = false; // Reset the flag for sending words
              updateHelperUI([]); // Clear all suggestions
              return; // No need to process further for this node
            }
            
            // Check for "WORD is close!" message
            if (node.style.color === 'var(--COLOR_CHAT_TEXT_CLOSE)') {
              const messageText = node.textContent;
              const match = messageText.match(/(.*) is close!/);
              if (match && match[1]) {
                addCloseWord(match[1].trim()); // Add the extracted word to closeWordsForRound
                // The addCloseWord function already triggers a UI update.
              }
            }

            // Check for player guess messages: "PLAYER_NAME: GUESS"
            // These usually have --COLOR_CHAT_TEXT_BASE color and contain a <b> followed by a <span>
            if (node.style.color === 'var(--COLOR_CHAT_TEXT_BASE)') {
              const spanElement = node.querySelector('span');
              if (spanElement && spanElement.textContent) {
                const guessedWord = spanElement.textContent.trim();
                // Add the guessed word to our set of used words
                addUsedWord(guessedWord);
                // The addUsedWord function already triggers a UI update.
              }
            }
          }
        });
      }
    }
  };

  // Create a new MutationObserver and start observing the chat content.
  chatObserver = new MutationObserver(callback);
  chatObserver.observe(chatContent, config);
}