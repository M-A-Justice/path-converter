const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, text } = require('../helpers/component-context');
const CopyModal = require('../../client/src/components/CopyModal').default;

const { mount } = createComponentContext();

describe('CopyModal (retained original component)', () => {
  test('shows the copied path and closes via the close button', () => {
    const values = [];
    const root = mount(CopyModal, {
      path: '/mnt/c/work',
      openCopy: true,
      setOpenCopy: (value) => values.push(value),
    });
    assert(text(root).includes('/mnt/c/work'));
    assert(text(root).includes('Successfully copied'));
    act(() => root.findByType('button').props.onClick());
    assert.deepEqual(values, [false]);
  });
  test('closes on the backdrop while ignoring content and SVG class objects', () => {
    const values = [];
    const root = mount(CopyModal, {
      path: 'file',
      openCopy: true,
      setOpenCopy: (value) => values.push(value),
    });
    const backdrop = root.findAll(
      (node) => node.type === 'div' && typeof node.props.onClick === 'function',
    )[0];
    act(() =>
      backdrop.props.onClick({
        target: {
          className: 'content',
        },
      }),
    );
    act(() =>
      backdrop.props.onClick({
        target: {
          className: {},
        },
      }),
    );
    assert.deepEqual(values, []);
    act(() =>
      backdrop.props.onClick({
        target: {
          className: 'exit',
        },
      }),
    );
    assert.deepEqual(values, [false]);
  });
});
