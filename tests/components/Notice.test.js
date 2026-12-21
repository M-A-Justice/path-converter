const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, text } = require('../helpers/component-context');
const Notice = require('../../client/src/components/Notice').default;

const { mount } = createComponentContext();

describe('Notice', () => {
  test('announces the message and delegates dismissal', () => {
    let dismissed = false;
    const root = mount(Notice, {
      message: 'Path copied',
      onDismiss: () => {
        dismissed = true;
      },
    });
    assert(
      text(
        root.findByProps({
          role: 'status',
        }),
      ).includes('Path copied'),
    );
    act(() =>
      root
        .findByProps({
          'aria-label': 'Dismiss notification',
        })
        .props.onClick(),
    );
    assert.equal(dismissed, true);
  });
});
