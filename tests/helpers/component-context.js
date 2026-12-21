require('./register-components');
const { beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { create, act } = require('react-test-renderer');

const HISTORY = 'path-converter.history.v1';
const text = (node) => (typeof node === 'string' ? node : (node.children || []).map(text).join(''));
const fixture = (id, input = 'C:\\work\\file.txt') => ({
  id,
  input,
  output: '/mnt/c/work/file.txt',
  target: 'unix',
});
const globalValue = (name, value) =>
  Object.defineProperty(global, name, { configurable: true, writable: true, value });

function createComponentContext() {
  const state = {};
  const originals = Object.fromEntries(
    ['window', 'document', 'navigator', 'localStorage'].map((key) => [
      key,
      Object.getOwnPropertyDescriptor(global, key),
    ]),
  );
  const mount = (Component, props = {}) => {
    act(() => {
      state.mounted = create(React.createElement(Component, props));
    });
    return state.mounted.root;
  };
  const button = (label) =>
    state.mounted.root.findAllByType('button').find((node) => text(node).trim() === label);
  const click = (label) => {
    const node = button(label);
    assert(node, `Button not found: ${label}`);
    act(() => node.props.onClick());
  };
  const input = (value) =>
    act(() => state.mounted.root.findByType('textarea').props.onChange({ target: { value } }));
  const submit = (value) => {
    if (value !== undefined) input(value);
    act(() => state.mounted.root.findByType('form').props.onSubmit({ preventDefault() {} }));
  };
  const saved = () => JSON.parse(state.storage[HISTORY]);
  const rows = () => state.mounted.root.findAllByType('article');

  beforeEach(() => {
    const storage = {};
    Object.defineProperties(storage, {
      getItem: { value: (key) => (Object.hasOwn(storage, key) ? storage[key] : null) },
      setItem: {
        value: (key, value) => {
          storage[key] = String(value);
        },
      },
      clear: { value: () => Object.keys(storage).forEach((key) => delete storage[key]) },
    });
    Object.assign(state, {
      mounted: undefined,
      storage,
      listeners: new Map(),
      copied: [],
      focused: false,
      theme: 'system',
    });
    globalValue('localStorage', storage);
    globalValue('navigator', {
      clipboard: {
        writeText: (value) => {
          state.copied.push(value);
          return Promise.resolve();
        },
      },
    });
    globalValue('document', {
      getElementById: () => ({
        focus: () => {
          state.focused = true;
        },
      }),
    });
    globalValue('window', {
      addEventListener: (name, callback) => state.listeners.set(name, callback),
      removeEventListener: (name, callback) => {
        if (state.listeners.get(name) === callback) state.listeners.delete(name);
      },
      pathConverterTheme: {
        getPreference: () => state.theme,
        setPreference: (value) => {
          state.theme = value;
          state.listeners.get('path-converter-theme-change')();
        },
      },
    });
  });
  afterEach(() => {
    if (state.mounted) act(() => state.mounted.unmount());
    state.mounted = undefined;
    for (const [key, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(global, key, descriptor);
      else delete global[key];
    }
  });
  return { state, mount, button, click, input, submit, saved, rows };
}

module.exports = { createComponentContext, act, text, fixture, globalValue, HISTORY };
