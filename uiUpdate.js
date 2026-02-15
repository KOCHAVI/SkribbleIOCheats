/**
 * @file uiUpdate.js
 * @description Functions for creating and updating the helper UI displayed on the Skribbl.io page.
 *   Relies on the `helperUI` variable defined in `uiElements.js`.
 */

/**
 * Creates and injects the main helper UI element into the Skribbl.io game page.
 * The UI consists of a container div with a title and an unordered list for displaying matches.
 * It attempts to append itself to a `.game-container` element first, falling back to `document.body`.
 * Sets the global `helperUI` variable (from `uiElements.js`) upon creation.
 */
function createHelperUI() {
  // Create the main div element for the helper UI.
  helperUI = document.createElement("div");
  helperUI.id = "skribbl-helper-ui";
  helperUI.className = "skribbl-helper-container"; // For styling via styles.css

  // Set the inner HTML content for the UI.
  helperUI.innerHTML = `
    <h3>מילים אפשריות</h3>
    <div class="skribbl-helper-controls">
      <label>
        <input type="checkbox" id="auto-guess-toggle"> ניחוש אוטומטי (כל שנייה)
      </label>
    </div>
    <div class="skribbl-matches-list-container">
      <ul id="skribbl-matches-list">
      </ul>
    </div>
  `;

  // Attempt to find the game container to append the UI to.
  // This ensures the UI is placed logically within the game's structure if possible.
  const gameContainer = document.querySelector(".game-container");
  if (gameContainer) {
    gameContainer.appendChild(helperUI);
  } else {
    // Fallback to appending to the body if the game container is not found.
    document.body.appendChild(helperUI);
  }

  // Add event listener for the auto-guess toggle
  const autoGuessToggle = document.getElementById("auto-guess-toggle");
  if (autoGuessToggle) {
    autoGuessToggle.addEventListener("change", (event) => {
      if (event.target.checked) {
        startAutoGuessing();
      } else {
        stopAutoGuessing();
      }
    });
  }
}

/**
 * Sends a message to the game chat using the intercepted WebSocket.
 * @param {string} message The chat message to send.
 */
function typeAndSendMessage(message) {
  // Prevent sending if a word is already in the process of being sent
  if (isWordBeingSent) {
    console.log("Skribbl.io Helper: Already sending a word, skipping:", message);
    return;
  }

  isWordBeingSent = true; // Set flag to true

  // Directly call the global sendChatMessage function from websocketCapture.js
  if (typeof sendChatMessage === "function") {
    sendChatMessage(message);
    // Optionally, clear the helper UI after sending a message, as the word is now 'used'.
    // updateHelperUI([]);
  } else {
    console.warn(
      "Skribbl.io Helper: sendChatMessage function not available. WebSocket interception might have failed.",
    );
    // Fallback to DOM manipulation if WebSocket interception failed (optional, but good for robustness)
    const chatInput = document.querySelector(
      'form.chat-form input[type="text"]',
    );
    if (chatInput) {
      chatInput.value = message;
      chatInput.dispatchEvent(new Event("input", { bubbles: true }));
      chatInput.dispatchEvent(new Event("change", { bubbles: true }));
      chatInput.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          code: "Enter",
          keyCode: 13,
          which: 13,
          bubbles: true,
          cancelable: true,
        }),
      );
    }
  }

  // Reset the flag after a short delay to allow for game state updates
  setTimeout(() => {
    isWordBeingSent = false;
  }, 500); // 500ms cooldown

}

/**
 * Updates the list of displayed word matches in the helper UI.
 * @param {Array<string>} matches An array of word strings to display as possible matches.
 */
function updateHelperUI(matches) {
  // Get a reference to the unordered list element where matches are displayed.
  const matchesList = document.getElementById("skribbl-matches-list");

  // Ensure the list element exists before attempting to update it.
  if (matchesList) {
    matchesList.innerHTML = ""; // Clear any previously displayed matches.

    if (matches.length > 0) {
      // If there are matches, create a list item for each and append it to the UI list.
      matches.forEach((word) => {
        const li = document.createElement("li");
        li.textContent = word;
        li.classList.add("skribbl-helper-match-item"); // Add a class for styling
        li.addEventListener("click", () => typeAndSendMessage(word)); // Add click listener
        matchesList.appendChild(li);
      });

      // If only one match is found and auto-guessing is not active, send it immediately.
      // The `isAutoGuessingActive` and `isWordBeingSent` are globals from mainExecution.js
      if (matches.length === 1 && !isAutoGuessingActive && !isWordBeingSent) {
        typeAndSendMessage(matches[0]);
      }
    } else {
      // If no matches are found, display a message indicating this.
      const li = document.createElement("li");
      li.textContent = "No matches found.";
      matchesList.appendChild(li);
    }
  }
}
