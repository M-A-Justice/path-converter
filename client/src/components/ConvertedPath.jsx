import React from 'react';
import Icon from './Icon';
import pathLabel from '../utils/pathLabel';

const ConvertedPath = ({ result, onCopy }) => (
  <div className={`result ${result ? 'has-result' : ''}`}>
    <div className="result-label">
      <span>
        {result
          ? `CONVERTED PATH · ${result.target === 'windows' ? 'WINDOWS' : pathLabel(result.output).toUpperCase()}`
          : 'CONVERTED PATH'}
      </span>
      {result && (
        <button className="copy-button" onClick={() => onCopy(result.output)}>
          <Icon name="copy" size={15} /> Copy path
        </button>
      )}
    </div>
    {result ? (
      <div
        className="output"
        role="textbox"
        aria-label="Converted path"
        aria-readonly="true"
        tabIndex="0"
      >
        {result.output}
      </div>
    ) : (
      <p className="result-placeholder">
        <Icon name="terminal" /> Your converted path will appear here
      </p>
    )}
  </div>
);

export default ConvertedPath;
