/**
 * Filters the global `wordlist` based on the provided hint string.
 * The hint can contain underscores (`_`) as wildcards and spaces as literal spaces.
 *
 * This function relies on:
 * - `wordlist` (global array of words, from `wordlist.js`)
 * - `hintToRegex` (function to convert hint to regex, from `regexUtils.js`)
 * - `isOneCharClose` (function to check if words are 1-char close, from `levenshtein.js`)
 * - `closeWordsForRound` (global variable for filtering close words, from `mainExecution.js`)
 * - `usedWordsForRound` (global variable for filtering words already guessed, from `mainExecution.js`)
 *
 * @param {string} hintWithSpaces The hint string from Skribbl.io, potentially with underscores and spaces.
 * @param {Array<string>} list The wordlist to filter against (defaults to global wordlist if not provided).
 * @returns {Array<string>} An array of all unique matching words.
 */
function filterWords(hintWithSpaces, list = wordlist) {
  // Use default parameter for global wordlist
  // The length of the hint, including spaces, must match the length of the word in the list.
  const wordLength = hintWithSpaces.length;

  // If the hint is empty or contains the "*" character (sometimes used by Skribbl.io for blank words),
  // return an empty array as there's nothing meaningful to match.
  if (wordLength === 0 || hintWithSpaces.includes("*")) {
    return [];
  }

  // Convert the hint string into a regular expression for flexible matching.
  const regex = hintToRegex(hintWithSpaces);

  // Filter the global wordlist (or provided list) based on length and regex.
  let matches = list.filter((word) => {
    return word.length === wordLength && regex.test(word);
  });

  // If there are words identified as "close" in this round,
  // further filter matches to include only those that are 1-character close to any of them.
  if (closeWordsForRound.size > 0) {
    matches = matches.filter((word) => {
      // A match is valid if it is 1-char close to at least one word in closeWordsForRound
      for (const closeWord of closeWordsForRound) {
        const isClose = isOneCharClose(word, closeWord);
        if (!isClose) {
          return false;
        }
      }
      return true;
    });
  }

  // Filter out words that have already been used (guessed by any player) in the current round.
  matches = matches.filter(
    (word) => !usedWordsForRound.has(word.toLowerCase()),
  );

  // Remove duplicates and return all unique matches.
  return [...new Set(matches)];
}
