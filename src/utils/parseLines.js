// Splits a textarea value into trimmed, non-empty lines, each split on commas.
export function parseLines(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(',').map((part) => part.trim()));
}
