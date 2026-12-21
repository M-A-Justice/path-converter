import styled from 'styled-components';

export const Shell = styled.div`
  max-width: 1104px;
  margin: 0 auto;
  padding: 0 40px;
  button {
    transition:
      background 0.15s,
      color 0.15s,
      border-color 0.15s;
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: 18px;
  }
  .theme-control {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--muted);
    font-size: 11px;
  }
  .theme-control select {
    font: inherit;
    color: var(--text);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 7px 8px;
    cursor: pointer;
  }
  .error {
    color: var(--danger);
    font-size: 12px;
  }
  .search:focus-within {
    outline: 2px solid var(--focus);
    outline-offset: 2px;
  }
  .search input::placeholder {
    color: var(--subtle);
  }
  .header {
    height: 93px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid var(--border);
  }
  .brand {
    display: flex;
    align-items: center;
    text-decoration: none;
    color: var(--text);
    font-size: 20px;
    font-weight: 750;
    letter-spacing: -0.7px;
  }
  .brand-light {
    font-weight: 400;
    color: var(--muted);
  }
  .brand-icon {
    width: 35px;
    height: 35px;
    display: grid;
    place-items: center;
    background: #2563eb;
    color: var(--on-primary);
    border-radius: 9px;
    margin-right: 11px;
  }
  .version {
    margin-left: 11px;
    padding: 3px 6px;
    border: 1px solid var(--border);
    border-radius: 4px;
    color: var(--subtle);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0;
  }
  .help-button {
    display: flex;
    gap: 8px;
    align-items: center;
    background: none;
    border: 0;
    font-size: 12px;
    color: var(--muted);
  }
  .question {
    border: 1.5px solid var(--subtle);
    border-radius: 50%;
    width: 16px;
    height: 16px;
    font-size: 11px;
  }
  main {
    max-width: 760px;
    margin: auto;
  }
  .intro {
    padding: 58px 0 31px;
  }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 10px;
    letter-spacing: 1.6px;
    font-weight: 650;
    color: var(--muted);
  }
  .eyebrow > span {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
  }
  h1 {
    font-size: 49px;
    line-height: 1.13;
    letter-spacing: -2.1px;
    margin: 18px 0 18px;
    font-weight: 650;
  }
  h1 > span {
    color: var(--accent);
  }
  .intro > p {
    font-size: 14px;
    line-height: 1.8;
    color: var(--muted);
    margin: 0;
  }
  .converter {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 13px;
    box-shadow:
      0 4px 18px #26364b05,
      0 1px 3px #26364b04;
    overflow: hidden;
  }
  .card-heading {
    display: flex;
    gap: 9px;
    align-items: center;
    padding: 21px 25px 18px;
  }
  h2 {
    font-size: 14px;
    margin: 0;
    font-weight: 600;
    letter-spacing: -0.15px;
  }
  .heading-icon {
    color: var(--muted);
    display: flex;
  }
  .local-badge {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    color: var(--success);
    background: var(--success-bg);
    border: 1px solid var(--success-border);
    padding: 4px 7px;
    border-radius: 5px;
  }
  .local-badge > span {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--success);
  }
  form {
    padding: 0 25px 23px;
  }
  .tabs {
    display: flex;
    padding: 4px;
    border-radius: 7px;
    background: var(--inset);
    gap: 4px;
    margin-bottom: 24px;
  }
  .tab {
    flex: 1;
    background: transparent;
    border: 1px solid transparent;
    padding: 9px 5px;
    border-radius: 5px;
    color: var(--muted);
    font-size: 12px;
  }
  .tab.active {
    background: var(--surface);
    color: var(--accent);
    border-color: var(--border);
    box-shadow: 0 1px 3px #182c4610;
    font-weight: 600;
  }
  .tab:hover {
    color: var(--accent);
  }
  .input-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    font-size: 12px;
  }
  .input-label label {
    font-weight: 550;
  }
  .input-label > span {
    font-size: 10px;
    color: var(--subtle);
  }
  textarea {
    display: block;
    width: 100%;
    min-height: 99px;
    resize: vertical;
    border: 1px solid var(--border);
    border-radius: 7px;
    padding: 15px;
    font:
      12px/1.8 Consolas,
      'SFMono-Regular',
      monospace;
    color: var(--code);
    background: var(--input);
  }
  textarea::placeholder {
    color: var(--subtle);
  }
  textarea:focus {
    border-color: var(--focus);
    outline: 3px solid var(--accent-soft);
  }
  .form-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 15px;
  }
  .keyboard-hint {
    color: var(--subtle);
    font-size: 10px;
  }
  kbd {
    font-family: inherit;
    font-size: 9px;
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 2px 4px;
    background: var(--inset);
  }
  .primary {
    display: flex;
    align-items: center;
    gap: 17px;
    border: 1px solid #205bd1;
    border-radius: 6px;
    background: #2c69df;
    color: var(--on-primary);
    padding: 11px 15px;
    font-size: 12px;
    font-weight: 550;
    box-shadow: 0 2px 3px #2866d818;
  }
  .primary:hover {
    background: #1c55c5;
  }
  .result {
    background: var(--inset);
    border-top: 1px solid var(--border);
    padding: 18px 25px 22px;
    min-height: 104px;
  }
  .result-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 22px;
    font-size: 9px;
    font-weight: 600;
    color: var(--subtle);
    letter-spacing: 1.2px;
  }
  .result-placeholder {
    display: flex;
    gap: 8px;
    align-items: center;
    color: var(--subtle);
    font:
      11px Consolas,
      monospace;
    margin: 12px 0 0;
  }
  .output {
    display: block;
    font:
      12px/1.8 Consolas,
      monospace;
    overflow-wrap: anywhere;
    margin-top: 8px;
    color: var(--code);
    user-select: all;
  }
  .has-result {
    background: var(--accent-soft);
  }
  .copy-button {
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--accent);
    background: var(--surface);
    border: 1px solid var(--accent-border);
    border-radius: 5px;
    padding: 5px 8px;
    font-size: 10px;
    letter-spacing: 0;
  }
  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin: 17px 0 39px;
    font-size: 10px;
    color: var(--subtle);
  }
  .examples > span {
    margin-right: 4px;
  }
  .examples button {
    display: flex;
    gap: 8px;
    align-items: center;
    border: 1px solid var(--border);
    color: var(--muted);
    border-radius: 5px;
    padding: 5px 8px;
    background: transparent;
    font-size: 10px;
  }
  .examples button:hover {
    background: var(--accent-soft);
    border-color: var(--accent-border);
    color: var(--accent);
  }
  .history-heading,
  .history-heading > div {
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .history-heading {
    justify-content: space-between;
    margin-bottom: 16px;
  }
  .history-heading svg {
    color: var(--subtle);
  }
  .count {
    font-size: 10px;
    color: var(--subtle);
    background: var(--inset);
    padding: 2px 6px;
    border-radius: 4px;
  }
  .text-button {
    border: 0;
    background: none;
    color: var(--subtle);
    font-size: 11px;
    padding: 5px 0;
  }
  .text-button:hover {
    color: var(--accent);
  }
  .empty-history {
    border: 1px dashed var(--border);
    border-radius: 9px;
    padding: 27px 18px 26px;
    text-align: center;
  }
  .empty-icon {
    display: inline-flex;
    padding: 9px;
    background: var(--inset);
    color: var(--subtle);
    border-radius: 50%;
  }
  h3 {
    font-size: 12px;
    font-weight: 550;
    margin: 12px 0 7px;
    color: var(--muted);
  }
  .empty-history p {
    font-size: 11px;
    color: var(--subtle);
    margin: 0 0 9px;
  }
  .empty-history > span:last-child {
    color: var(--subtle);
    font-size: 10px;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 6px;
    color: var(--subtle);
    background: var(--surface);
    margin-bottom: 10px;
  }
  .search input {
    border: 0;
    background: none;
    width: 100%;
    font-size: 12px;
    color: var(--muted);
    outline: none;
  }
  .history-list {
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
    background: var(--surface);
  }
  .history-row {
    display: flex;
    gap: 12px;
    padding: 16px;
    align-items: center;
    border-bottom: 1px solid var(--border);
  }
  .history-row:last-child {
    border: 0;
  }
  .history-hint {
    color: var(--subtle);
    font-size: 10px;
    line-height: 1.6;
    margin: 0 0 12px;
  }
  .pointer-reorder-help {
    display: none;
  }
  @media (hover: hover) and (pointer: fine) {
    .touch-reorder-help {
      display: none;
    }
    .pointer-reorder-help {
      display: inline;
    }
  }
  .drag-handle {
    display: grid;
    place-items: center;
    align-self: stretch;
    flex-shrink: 0;
    width: 36px;
    min-height: 72px;
    margin: -16px 0 -16px -16px;
    padding: 0;
    border: 0;
    border-right: 1px solid var(--border);
    background: var(--inset);
    color: var(--subtle);
    cursor: grab;
    touch-action: none;
  }
  .drag-handle:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .drag-handle:active {
    cursor: grabbing;
  }
  .drag-handle:focus-visible {
    outline-offset: -3px;
  }
  .history-ghost {
    opacity: 0.35;
    background: var(--accent-soft);
  }
  .history-chosen {
    background: var(--accent-soft);
  }
  @media (prefers-reduced-motion: reduce) {
    .history-row {
      transition: none !important;
    }
  }
  .history-paths {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 6px;
  }
  .history-paths code {
    font:
      11px/1.5 Consolas,
      monospace;
    overflow-wrap: anywhere;
    color: var(--code);
  }
  .history-paths .original {
    color: var(--subtle);
    font-size: 10px;
  }
  .direction {
    color: var(--subtle);
    font-size: 8px;
    letter-spacing: 0.7px;
  }
  .icon-button {
    display: flex;
    border: 0;
    border-radius: 4px;
    padding: 6px;
    background: transparent;
    color: var(--subtle);
  }
  .icon-button:hover {
    background: var(--accent-soft);
    color: var(--accent);
  }
  .delete:hover,
  .danger {
    color: var(--danger);
  }
  .no-results {
    text-align: center;
    font-size: 12px;
    color: var(--subtle);
    padding: 20px;
  }
  .clear-confirm {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    margin-bottom: 10px;
    border: 1px solid var(--border);
    border-radius: 6px;
    font-size: 12px;
    background: var(--surface);
  }
  .clear-confirm > div {
    display: flex;
    gap: 16px;
  }
  .privacy {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin: 24px 0 43px;
    color: var(--subtle);
    font-size: 10px;
  }
  footer {
    display: flex;
    justify-content: space-between;
    border-top: 1px solid var(--border);
    padding: 22px 0 27px;
    color: var(--subtle);
    font-size: 10px;
  }
  .footer-mark {
    margin-left: 8px;
    color: var(--subtle);
  }
  .toast {
    display: flex;
    align-items: center;
    gap: 10px;
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: calc(100% - 32px);
    padding: 14px 18px;
    background: #233751;
    color: var(--on-primary);
    border-radius: 9px;
    box-shadow: 0 5px 25px #22334b25;
    font-size: 12px;
    z-index: 5;
  }
  .toast button {
    border: 0;
    background: none;
    color: var(--on-primary);
    margin-left: 10px;
    font-size: 19px;
  }
  .help-panel {
    padding: 20px;
    background: var(--accent-soft);
    border: 1px solid var(--accent-border);
    border-radius: 9px;
    margin-bottom: 20px;
    font-size: 13px;
    color: var(--muted);
    line-height: 1.7;
  }
  .help-panel p {
    margin: 8px 0;
  }
  @media (max-width: 600px) {
    padding: 0 20px;
    .header {
      min-height: 76px;
      height: auto;
      padding: 18px 0;
      flex-wrap: wrap;
      gap: 16px;
    }
    .header-actions {
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      font-size: 17px;
    }
    .brand-icon {
      width: 30px;
      height: 30px;
      margin-right: 7px;
    }
    .version {
      display: none;
    }
    .help-button {
      font-size: 11px;
    }
    .intro {
      padding-top: 36px;
    }
    .eyebrow {
      font-size: 8px;
      letter-spacing: 1px;
    }
    h1 {
      font-size: 40px;
    }
    .intro > p {
      font-size: 13px;
    }
    .desktop-break {
      display: none;
    }
    .card-heading {
      padding: 18px;
    }
    form {
      padding: 0 18px 18px;
    }
    .tab {
      font-size: 10px;
    }
    .result {
      padding: 16px 18px;
    }
    .keyboard-hint {
      display: none;
    }
    .form-bottom {
      justify-content: flex-end;
    }
    .examples {
      margin-bottom: 30px;
    }
    .examples > span {
      width: 100%;
      margin-bottom: 2px;
    }
    .history-row {
      gap: 5px;
      padding: 12px 8px;
    }
    .drag-handle {
      width: 32px;
      margin: -12px 4px -12px -8px;
    }
    .direction {
      display: none;
    }
    .privacy {
      font-size: 9px;
      align-items: flex-start;
    }
    .privacy svg {
      flex-shrink: 0;
    }
    footer {
      gap: 16px;
      font-size: 9px;
    }
  }
`;
export default Shell;
