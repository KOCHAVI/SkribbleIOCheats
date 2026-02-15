/**
 * @file levenshtein.js
 * @description Provides a utility function to check if two words are "one character close"
 * (i.e., have a Levenshtein distance of 1). This means one word can be transformed into the other
 * by a single insertion, deletion, or substitution.
 */

/**
 * Checks if two strings (words) have a Levenshtein distance of 1.
 * This means one word can be transformed into the other by a single
 * insertion, deletion, or substitution of a character.
 *
 * @param {string} s1 The first string.
 * @param {string} s2 The second string.
 * @returns {boolean} True if the strings are one character close, false otherwise.
 */
function isOneCharClose(s1, s2) {
  const len1 = s1.length;
  const len2 = s2.length;

  // If the absolute difference in lengths is greater than 1, they cannot be 1-char close.
  if (Math.abs(len1 - len2) > 1) {
    return false;
  }

  let mismatches = 0;
  let i = 0; // Pointer for s1
  let j = 0; // Pointer for s2

  while (i < len1 && j < len2) {
    if (s1[i] !== s2[j]) {
      mismatches++;
      if (mismatches > 1) {
        return false; // More than one difference found
      }

      // Handle insertion/deletion: advance the pointer of the longer string
      if (len1 > len2) { // s1 is longer, implies deletion in s1 to match s2
        i++;
      } else if (len2 > len1) { // s2 is longer, implies insertion in s1 to match s2
        j++;
      } else { // Lengths are equal, implies substitution
        i++;
        j++;
      }
    } else {
      // Characters match, advance both pointers
      i++;
      j++;
    }
  }

  // After the loop, check for any remaining characters in either string.
  // If one string still has a character left, it counts as one more mismatch (insertion/deletion).
  if (i < len1 || j < len2) {
    mismatches++;
  }

  // The words are 1-char close if there was exactly one mismatch (or zero if lengths are equal and already matched).
  // The algorithm counts mismatches for differing lengths or substitutions, so final check is === 1.
  // If lengths were equal and all matched, mismatches would be 0, so 1-char close implies exactly one mismatch.
  return mismatches === 1;
}