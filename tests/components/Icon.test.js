const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act } = require('../helpers/component-context');
const React = require('react');
const Icon = require('../../client/src/components/Icon').default;

const { state: context, mount } = createComponentContext();

describe('Icon', () => {
  test('renders every supported symbol as a decorative scalable SVG', () => {
    const names = [
      'arrow',
      'copy',
      'check',
      'clock',
      'search',
      'trash',
      'shield',
      'terminal',
      'swap',
    ];
    for (const name of names) {
      if (context.mounted)
        act(() =>
          context.mounted.update(
            React.createElement(Icon, {
              name,
              size: 24,
            }),
          ),
        );
      else
        mount(Icon, {
          name,
          size: 24,
        });
      const svg = context.mounted.root.findByType('svg');
      assert.equal(svg.props['aria-hidden'], 'true');
      assert.equal(svg.props.width, 24);
      assert.equal(svg.props.height, 24);
      assert(svg.findAllByType('path').length > 0);
    }
  });
});
