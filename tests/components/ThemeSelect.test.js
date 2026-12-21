const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act } = require('../helpers/component-context');
const ThemeSelect = require('../../client/src/components/ThemeSelect').default;

const { state: context, mount } = createComponentContext();

describe('ThemeSelect', () => {
  test('owns the theme subscription and removes it when unmounted', () => {
    context.theme = 'dark';
    mount(ThemeSelect);
    assert.equal(context.mounted.root.findByType('select').props.value, 'dark');
    act(() =>
      context.mounted.root.findByType('select').props.onChange({
        target: {
          value: 'system',
        },
      }),
    );
    assert.equal(context.theme, 'system');
    act(() => {
      context.theme = 'light';
      context.listeners.get('path-converter-theme-change')();
    });
    assert.equal(context.mounted.root.findByType('select').props.value, 'light');
    act(() => context.mounted.unmount());
    assert.equal(context.listeners.size, 0);
  });
});
