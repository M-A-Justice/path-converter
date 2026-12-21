import React from 'react';
const HelpPanel = ({ onClose }) => (
  <aside className="help-panel">
    <strong>One path. A few less keystrokes.</strong>
    <p>
      Paste a file or folder path and choose a direction, or let auto-detect decide. Windows drives
      become WSL mounts, such as C:\ → /mnt/c/. Copy the result or revisit it in your local history.{' '}
      <span className="touch-reorder-help">
        Touch and drag the terminal handle to reorder saved paths.
      </span>
      <span className="pointer-reorder-help">
        Drag the terminal handle to reorder saved paths, or focus it and use the up and down arrow
        keys.
      </span>{' '}
      Conversion changes path notation; it does not move files.
    </p>
    <button className="text-button" onClick={onClose}>
      Got it
    </button>
  </aside>
);

export default HelpPanel;
