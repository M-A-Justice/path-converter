import React, { useState } from 'react';
import { ReactSortable } from 'react-sortablejs';

import Icon from './Icon';
import HistoryRow from './HistoryRow';

const HistoryPanel = ({ history, onCopy, onDelete, onClear, onReorder, onNotify }) => {
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const filtered = history.filter((item) =>
    `${item.input} ${item.output}`.toLowerCase().includes(query.toLowerCase()),
  );

  const reorderPaths = (ordered) => onReorder(ordered, filtered);
  const movePath = (event, id) => {
    if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const index = filtered.findIndex((item) => item.id === id);
    const destination = index + (event.key === 'ArrowUp' ? -1 : 1);
    if (destination < 0 || destination >= filtered.length) return;
    const ordered = [...filtered];
    [ordered[index], ordered[destination]] = [ordered[destination], ordered[index]];
    reorderPaths(ordered);
    onNotify(`Path moved to position ${destination + 1} of ${filtered.length}.`);
  };

  return (
    <section className="history" aria-labelledby="history-title">
      <div className="history-heading">
        <div>
          <Icon name="clock" size={19} />
          <h2 id="history-title">Recent conversions</h2>
          <span className="count">{history.length}</span>
        </div>
        {history.length > 0 && (
          <button className="text-button" onClick={() => setConfirmClear(!confirmClear)}>
            Clear history
          </button>
        )}
      </div>
      {confirmClear && (
        <div className="clear-confirm">
          Clear all saved conversions?
          <div>
            <button className="text-button" onClick={() => setConfirmClear(false)}>
              Cancel
            </button>
            <button
              className="text-button danger"
              onClick={() => {
                onClear();
                setConfirmClear(false);
              }}
            >
              Clear all
            </button>
          </div>
        </div>
      )}
      {history.length > 0 ? (
        <>
          <div className="search">
            <Icon name="search" size={17} />
            <input
              aria-label="Search conversion history"
              placeholder="Find a path…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <p id="history-reorder-help" className="history-hint">
            <span className="touch-reorder-help">
              Touch and drag the terminal handle to reorder.
            </span>
            <span className="pointer-reorder-help">
              Drag the terminal handle to reorder. Or focus it and use the up and down arrow keys.
            </span>
          </p>
          <ReactSortable
            className="history-list"
            list={filtered.map((item) => ({ ...item }))}
            setList={reorderPaths}
            handle=".drag-handle"
            draggable=".history-row"
            animation={180}
            ghostClass="history-ghost"
            chosenClass="history-chosen"
            forceFallback
          >
            {filtered.map((item) => (
              <HistoryRow
                key={item.id}
                className="history-row"
                item={item}
                onMove={movePath}
                onCopy={onCopy}
                onDelete={onDelete}
              />
            ))}
          </ReactSortable>
          {!filtered.length && <p className="no-results">No paths match your search.</p>}
        </>
      ) : (
        <div className="empty-history">
          <span className="empty-icon">
            <Icon name="clock" size={25} />
          </span>
          <h3>A little history goes a long way.</h3>
          <p>Your converted paths will be saved here, ready when you need them.</p>
          <span>Only in this browser. Always in your control.</span>
        </div>
      )}
    </section>
  );
};

export default HistoryPanel;
