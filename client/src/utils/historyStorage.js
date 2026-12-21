export const STORAGE_KEY = 'path-converter.history.v1';
function readHistory() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      return Object.keys(localStorage)
        .filter((key) => /^\d+$/.test(key))
        .sort((a, b) => Number(a) - Number(b))
        .map((key) => {
          const output = localStorage.getItem(key);
          return {
            id: 'legacy-' + key,
            input: 'Imported conversion',
            output,
            target: output.includes('\\') ? 'windows' : 'unix',
          };
        })
        .filter((item) => item.output)
        .slice(0, 100);
    }
    const saved = JSON.parse(stored);
    return Array.isArray(saved)
      ? saved
          .filter(
            (item) =>
              item &&
              typeof item.id === 'string' &&
              typeof item.input === 'string' &&
              typeof item.output === 'string',
          )
          .slice(0, 100)
      : [];
  } catch (error) {
    return [];
  }
}

export { readHistory };
