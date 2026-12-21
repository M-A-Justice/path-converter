const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, text } = require('../helpers/component-context');
const HelpPanel = require('../../client/src/components/HelpPanel').default;

const { mount, click } = createComponentContext();

describe('HelpPanel', () => {
  test('provides touch and pointer guidance and delegates closing', () => {
    let closed = false;
    const root = mount(HelpPanel, {
      onClose: () => {
        closed = true;
      },
    });
    assert(
      text(
        root.findByProps({
          className: 'touch-reorder-help',
        }),
      ).includes('Touch and drag'),
    );
    assert(
      text(
        root.findByProps({
          className: 'pointer-reorder-help',
        }),
      ).includes('arrow keys'),
    );
    click('Got it');
    assert.equal(closed, true);
  });
});
