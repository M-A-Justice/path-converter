import React from 'react';
import Icon from './Icon';
import pathLabel from '../utils/pathLabel';

const HistoryRow = ({ item, className = 'history-row', onMove, onCopy, onDelete }) => (
  <article className={className} data-id={item.id}>
    <button
      type="button"
      className="drag-handle"
      aria-label={`Reorder ${item.output}`}
      aria-describedby="history-reorder-help"
      title="Drag to reorder"
      onKeyDown={(event) => onMove(event, item.id)}
    >
      <Icon name="terminal" />
    </button>
    <div className="history-paths">
      <code className="original">{item.input}</code>
      <code>{item.output}</code>
    </div>
    <span className="direction">
      {item.target === 'windows' ? 'WINDOWS' : pathLabel(item.output).toUpperCase()}
    </span>
    <button
      className="icon-button"
      aria-label={`Copy ${item.output}`}
      title="Copy path"
      onClick={() => onCopy(item.output)}
    >
      <Icon name="copy" size={17} />
    </button>
    <button
      className="icon-button delete"
      aria-label={`Delete ${item.output}`}
      title="Delete conversion"
      onClick={() => onDelete(item.id)}
    >
      <Icon name="trash" size={17} />
    </button>
  </article>
);

export default HistoryRow;
