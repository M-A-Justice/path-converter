import React from 'react';
import Icon from './Icon';

const Notice = ({ message, onDismiss }) => (
  <div className="toast" role="status">
    <Icon name="check" />
    {message}
    <button aria-label="Dismiss notification" onClick={onDismiss}>
      ×
    </button>
  </div>
);

export default Notice;
