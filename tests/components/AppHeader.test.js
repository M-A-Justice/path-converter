const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act } = require('../helpers/component-context');
const React = require('react');
const AppHeader = require('../../client/src/components/AppHeader').default;

const { state: context, mount, button, click } = createComponentContext();

describe('AppHeader', () => {
  test('renders branding and delegates help toggling', () => {
    let toggled = false;
    const root = mount(AppHeader, {
      help: false,
      onToggleHelp: () => {
        toggled = true;
      },
    });
    assert.equal(root.findByType('a').props['aria-label'], 'Path Converter home');
    assert.equal(button('? How it works').props['aria-expanded'], false);
    click('? How it works');
    assert.equal(toggled, true);
    act(() =>
      context.mounted.update(
        React.createElement(AppHeader, {
          help: true,
          onToggleHelp() {},
        }),
      ),
    );
    assert.equal(button('? How it works').props['aria-expanded'], true);
  });
});
