/**
 * Escapes characters in a string that have special meaning in regular expressions.
 * This prevents them from being interpreted as regex metacharacters when building a pattern.
 * For example, a literal dot `.` needs to be escaped to `\.` to match a literal dot.
 * @param {string} string The input string to escape.
 * @returns {string} The escaped string.
 */
function escapeRegExp(string) {
  // Matches any of the following characters: . * + ? ^ $ { } ( ) | [ ] \
  // And replaces them with a backslash followed by the matched character.
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Converts a Skribbl.io hint string (e.g., "___a_ _b_") into a regular expression object.
 * Underscores `_` are treated as wildcards (`.`) matching any single character.
 * Spaces are treated as literal spaces. Other characters are matched literally.
 * The regex is case-insensitive.
 * @param {string} hintWithSpaces The hint string, potentially containing underscores and spaces.
 * @returns {RegExp} A regular expression object that can be used to test words.
 */
function hintToRegex(hintWithSpaces) {
  // First, escape all regex special characters in the hint.
  // This ensures that any actual regex metacharacters in the hint (if any) are treated literally.
  let pattern = escapeRegExp(hintWithSpaces);

  // Now, replace the literal underscore characters (`_`) in the escaped pattern with `.` (the wildcard).
  // The `escapeRegExp` function does not escape `_`, so we can directly target it here.
  pattern = pattern.replace(/_/g, '.');

  // Add `^` and `$` anchors to ensure the regex matches the entire word from start to end.
  // The 'i' flag makes the regex case-insensitive.
  return new RegExp("^" + pattern + "$", "i");
}