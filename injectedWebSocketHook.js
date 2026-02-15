/**
 * @file injectedWebSocketHook.js
 * @description This script is injected directly into the web page's context
 *   to intercept WebSocket connections and allow the content script to interact with them.
 *   It captures the game's WebSocket instance and provides a method to send messages
 *   from the content script's isolated world to the page's context.
 */

(function () {
  let gameWebSocket = null;
  let messageIdCounter = 1; // Counter for Socket.IO message IDs

  // Override WebSocket.prototype.send to capture the WebSocket instance
  const originalWebSocketSend = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (!gameWebSocket && this.url.includes("skribbl.io")) {
      gameWebSocket = this;
      // console.log("Skribbl.io Helper (Injected): Captured game WebSocket:", gameWebSocket);

      // Notify the content script that the WebSocket has been captured
      window.dispatchEvent(new CustomEvent("skribblHelperWebSocketCaptured"));
    }

    // Pass the original send method call
    originalWebSocketSend.apply(this, arguments);
  };

  // Listen for custom events from the content script to send messages
  window.addEventListener("skribblHelperSendMessage", (event) => {
    const message = event.detail.message;
    if (gameWebSocket && gameWebSocket.readyState === WebSocket.OPEN) {
      const payload = {
        id: 30,
        data: message,
      };
      const socketIOMessage = ["data", payload];
      const fullMessage = "42" + JSON.stringify(socketIOMessage);

      gameWebSocket.send(fullMessage);
      // console.log("Skribbl.io Helper (Injected): Sent chat message via WebSocket:", fullMessage);
    } else {
      console.warn(
        "Skribbl.io Helper (Injected): WebSocket not available or not open. Cannot send message:",
        message,
      );
    }
  });

  // Expose a way for the content script to request the WebSocket status
  window.addEventListener("skribblHelperRequestWebSocketStatus", () => {
    window.dispatchEvent(
      new CustomEvent("skribblHelperWebSocketStatus", {
        detail: {
          isAvailable:
            !!gameWebSocket && gameWebSocket.readyState === WebSocket.OPEN,
        },
      }),
    );
  });
})();
