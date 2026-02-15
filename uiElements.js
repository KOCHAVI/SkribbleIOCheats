/**
 * @file uiElements.js
 * @description Manages global UI elements and their state for the Skribbl.io Helper.
 */

/**
 * @type {HTMLElement | null} helperUI - Reference to the main injected UI element.
 *   This is the container that holds the "Possible Matches" title and the list of words.
 *   It is initialized to `null` and set once `createHelperUI()` is called.
 */
let helperUI = null;