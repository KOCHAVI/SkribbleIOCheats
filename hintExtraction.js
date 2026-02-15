/**
 * @file hintExtraction.js
 * @description Contains the logic for extracting the current word hint from the Skribbl.io DOM.
 */

/**
 * Constructs the current hint string from the displayed hint elements within a given container.
 * This function handles individual letter elements and correctly interprets spaces.
 * It also filters out a trailing word count display element.
 * @param {HTMLElement} container The DOM element containing the hint elements (e.g., `.hints .container`).
 * @returns {string} The constructed hint string (e.g., "___a_ _b_").
 */
function getHintFromElements(container) {
  // Select all elements with the class 'hint' within the provided container.
  // These typically represent individual letter slots or spaces in the hint.
  let hintElements = container.querySelectorAll(".hint");

  // Convert the NodeList of hint elements into a mutable array.
  let actualHintElements = Array.from(hintElements);

  // Logic to filter out the word count display which sometimes appears as the last 'hint' element.
  // This element usually contains numbers and spaces (e.g., "5 3" for word lengths).
  if (actualHintElements.length > 0) {
    const lastElement = actualHintElements[actualHintElements.length - 1];
    const textContent = lastElement.textContent.trim();
    // Use a regex to check if the last element's text content looks like a word count (e.g., "5 3").
    if (textContent.match(/^(\d+\s*)+\d*$/)) {
      actualHintElements.pop(); // Remove this element from the array if it's a word count.
    }
  }

  // If no actual hint elements remain after filtering, return an empty string.
  if (actualHintElements.length === 0) {
    return "";
  }

  let currentHint = [];
  // Iterate through each hint element to construct the hint string.
  actualHintElements.forEach((hintDiv) => {
    // If the hint element has the 'uncover' class, it means the letter (or space) is revealed.
    if (hintDiv.classList.contains("uncover")) {
      // Directly use the textContent. This ensures that actual letters are taken,
      // and literal space characters (' ') are also preserved if the element contains only a space.
      currentHint.push(hintDiv.textContent);
    } else {
      // If the hint element is not 'uncover'ed, it means the letter is still hidden.
      // Represent hidden letters with an underscore.
      currentHint.push("_");
    }
  });

  // Join all parts to form the complete hint string.
  return currentHint.join("");
}