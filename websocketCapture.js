/**
 * @file websocketCapture.js
 * @description Injects a script into the page context to intercept WebSocket connections.
 *   Provides functions for the content script to interact with the captured WebSocket.
 */

// Inject the inline script into the page context
(function() {
  const script = document.createElement('script');
  script.src = chrome.runtime.getURL('injectedWebSocketHook.js');
  script.onload = function() {
      this.remove(); // Remove script tag after it loads
  };
  (document.head || document.documentElement).appendChild(script);

  console.log("Skribbl.io Helper: injectedWebSocketHook.js injected into page.");
})();

// Global flag to indicate if the WebSocket has been captured by the injected script
let isWebSocketCaptured = false;

// Listen for the custom event from the injected script to confirm WebSocket capture
window.addEventListener('skribblHelperWebSocketCaptured', () => {
  isWebSocketCaptured = true;
  console.log("Skribbl.io Helper: Confirmed WebSocket captured by injected script.");
});

/**
 * Sends a chat message via the WebSocket captured by the injected script.
 * It does this by dispatching a custom event to the page's context.
 * @param {string} message The chat message to send.
 */
function sendChatMessage(message) {
  if (isWebSocketCaptured) {
    // Dispatch a custom event to the injected script to send the message
    window.dispatchEvent(new CustomEvent('skribblHelperSendMessage', {
      detail: { message: message }
    }));
    console.log("Skribbl.io Helper: Dispatched send message event to injected script for:", message);
  } else {
    console.warn("Skribbl.io Helper: WebSocket not yet captured. Cannot send message:", message);
    // Optionally, request status to see if it's just a timing issue
    window.dispatchEvent(new CustomEvent('skribblHelperRequestWebSocketStatus'));
    window.addEventListener('skribblHelperWebSocketStatus', (event) => {
      if (event.detail.isAvailable) {
        isWebSocketCaptured = true;
        // Retry sending message immediately if it became available
        sendChatMessage(message);
      }
    }, { once: true }); // Listen once and then remove
  }
}

