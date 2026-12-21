import { useEffect, useState } from 'react';
import { readHistory, STORAGE_KEY } from '../utils/historyStorage';
export default function useHistory(notify) {
  const [history, setHistory] = useState(readHistory);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (storageError) {
      notify('History could not be saved in this browser.');
    }
  }, [history, notify]);

  const reorderPaths = (ordered, filtered) => {
    // Ignore Sortable's initialization and selection updates.
    if (
      ordered.length !== filtered.length ||
      ordered.every((item, index) => item.id === filtered[index].id)
    )
      return;
    const visibleIds = new Set(filtered.map((item) => item.id));
    if (
      new Set(ordered.map((item) => item.id)).size !== visibleIds.size ||
      ordered.some((item) => !visibleIds.has(item.id))
    )
      return;
    setHistory((previous) => {
      const byId = new Map(previous.map((item) => [item.id, item]));
      let index = 0;
      // Reorder matching slots while keeping hidden paths in their positions.
      return previous.map((item) =>
        visibleIds.has(item.id) ? byId.get(ordered[index++].id) : item,
      );
    });
  };

  const addPath = (item) =>
    setHistory((previous) =>
      [
        item,
        ...previous.filter((entry) => entry.input !== item.input || entry.output !== item.output),
      ].slice(0, 100),
    );
  const deletePath = (id) => setHistory((previous) => previous.filter((item) => item.id !== id));
  const clearHistory = () => setHistory([]);
  return { history, addPath, deletePath, clearHistory, reorderPaths };
}
