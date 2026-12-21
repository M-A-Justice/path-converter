import React from 'react';
import Icon from './Icon';
import ThemeSelect from './ThemeSelect';

const AppHeader = ({ help, onToggleHelp }) => (
  <header className="header">
    <a className="brand" href="./" aria-label="Path Converter home">
      <span className="brand-icon">
        <Icon name="terminal" size={22} />
      </span>
      path<span className="brand-light">converter</span>
      <span className="version">v2.0</span>
    </a>
    <div className="header-actions">
      <ThemeSelect />
      <button className="help-button" onClick={onToggleHelp} aria-expanded={help}>
        <span className="question">?</span> How it works
      </button>
    </div>
  </header>
);

export default AppHeader;
