const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('public/theme.js', 'utf8');
function setup({ saved = null, dark = false, blocked = false, legacy = false } = {}) {
  const attributes = {};
  const meta = {};
  const listeners = {};
  let stored = saved;
  let mediaChange;
  const media = { matches: dark };
  media[legacy ? 'addListener' : 'addEventListener'] = legacy
    ? (callback) => {
        mediaChange = callback;
      }
    : (name, callback) => {
        mediaChange = callback;
      };
  const window = {
    matchMedia: () => media,
    localStorage: {
      getItem: () => {
        if (blocked) throw new Error('Blocked');
        return stored;
      },
      setItem: (key, value) => {
        if (blocked) throw new Error('Blocked');
        stored = value;
      },
    },
    addEventListener: (name, callback) => {
      listeners[name] = callback;
    },
    dispatchEvent: (event) => {
      if (listeners[event.type]) listeners[event.type](event);
    },
  };
  vm.runInNewContext(source, {
    window,
    Event: class Event {
      constructor(type) {
        this.type = type;
      }
    },
    document: {
      documentElement: {
        setAttribute: (key, value) => {
          attributes[key] = value;
        },
      },
      querySelector: () => ({
        setAttribute: (key, value) => {
          meta[key] = value;
        },
      }),
    },
  });
  return {
    theme: window.pathConverterTheme,
    attributes,
    meta,
    stored: () => stored,
    changeDevice: (value) => {
      media.matches = value;
      mediaChange();
    },
    storage: (event) => listeners.storage(event),
  };
}
test('defaults to the device theme and follows live changes', () => {
  const app = setup({ dark: true });
  assert.equal(app.theme.getPreference(), 'system');
  assert.equal(app.attributes['data-theme'], 'dark');
  assert.equal(app.meta.content, '#101722');
  app.changeDevice(false);
  assert.equal(app.attributes['data-theme'], 'light');
  assert.equal(app.meta.content, '#f7f8fa');
});
test('saved overrides win and switching back to system resumes device tracking', () => {
  const app = setup({ saved: 'light', dark: true });
  assert.equal(app.attributes['data-theme'], 'light');
  app.theme.setPreference('dark');
  assert.equal(app.stored(), 'dark');
  app.changeDevice(false);
  assert.equal(app.attributes['data-theme'], 'dark');
  app.theme.setPreference('system');
  assert.equal(app.stored(), 'system');
  assert.equal(app.attributes['data-theme'], 'light');
});
test('blocked storage still allows switching and legacy media listeners', () => {
  const app = setup({ blocked: true, dark: true, legacy: true });
  app.theme.setPreference('light');
  assert.equal(app.attributes['data-theme'], 'light');
  app.theme.setPreference('system');
  app.changeDevice(false);
  assert.equal(app.attributes['data-theme'], 'light');
});
test('invalid saved preferences fall back to system and invalid selections are ignored', () => {
  const app = setup({ saved: 'invalid', dark: true });
  assert.equal(app.theme.getPreference(), 'system');
  app.theme.setPreference('invalid');
  assert.equal(app.attributes['data-theme'], 'dark');
});
test('theme preferences synchronize across tabs without touching history', () => {
  const app = setup();
  app.storage({ key: 'path-converter.history.v1', newValue: 'dark' });
  assert.equal(app.theme.getPreference(), 'system');
  app.storage({ key: 'path-converter.theme.v1', newValue: 'dark' });
  assert.equal(app.attributes['data-theme'], 'dark');
  app.storage({ key: null, newValue: null });
  assert.equal(app.theme.getPreference(), 'system');
});
