import React, { useState } from 'react';

import { convertPath } from '../../../server/scripts/index';
import Icon from './Icon';
import ConvertedPath from './ConvertedPath';
import pathLabel from '../utils/pathLabel';

const examples = [
  { label: 'Windows path', value: 'C:\\Users\\alex\\Documents\\project\\readme.md' },
  { label: 'WSL path', value: '/mnt/c/Users/alex/Documents/project/readme.md' },
  { label: 'Unix path', value: '/home/alex/projects/website/index.html' },
];

const PathConverter = ({ onConvert, onCopy }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('auto');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const submit = (event) => {
    event.preventDefault();
    try {
      const converted = convertPath(input, mode);
      const item = {
        ...converted,
        input: input.trim(),
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      };
      setResult(item);
      setError('');
      onConvert(item);
    } catch (conversionError) {
      setError(conversionError.message);
      setResult(null);
    }
  };

  return (
    <>
      <section className="converter" aria-label="Path converter">
        <div className="card-heading">
          <span className="heading-icon">
            <Icon name="swap" />
          </span>
          <h2>Convert a path</h2>
          <span className="local-badge">
            <span /> Runs locally
          </span>
        </div>
        <form onSubmit={submit}>
          <div className="tabs" role="group" aria-label="Conversion direction">
            {[
              ['auto', 'Auto-detect'],
              ['unix', 'Windows → Unix'],
              ['windows', 'Unix → Windows'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                className={mode === value ? 'tab active' : 'tab'}
                onClick={() => {
                  setMode(value);
                  setResult(null);
                  setError('');
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="input-label">
            <label htmlFor="source-path">Your path</label>
            <span>
              {input.trim() ? `${pathLabel(input) || 'Unrecognized'} path` : 'File or folder'}
            </span>
          </div>
          <textarea
            id="source-path"
            spellCheck="false"
            rows="3"
            placeholder={'Paste a path here, e.g. C:\\Users\\you\\Documents'}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setError('');
              setResult(null);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'path-error' : undefined}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') submit(event);
            }}
          />
          {error && (
            <p id="path-error" className="error" role="alert">
              {error}
            </p>
          )}
          <div className="form-bottom">
            <span className="keyboard-hint">
              <kbd>Ctrl</kbd> + <kbd>Enter</kbd> to convert
            </span>
            <button className="primary" type="submit">
              Convert path <Icon name="arrow" />
            </button>
          </div>
        </form>
        <ConvertedPath result={result} onCopy={onCopy} />
      </section>
      <div className="examples">
        <span>Just exploring? Try a path</span>
        {examples.map((example) => (
          <button
            key={example.label}
            onClick={() => {
              setInput(example.value);
              setResult(null);
              setError('');
              document.getElementById('source-path').focus();
            }}
          >
            {example.label}
            <Icon name="arrow" size={13} />
          </button>
        ))}
      </div>
    </>
  );
};

export default PathConverter;
