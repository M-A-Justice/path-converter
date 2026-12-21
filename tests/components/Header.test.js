const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, text } = require('../helpers/component-context');
const React = require('react');
const Header = require('../../client/src/components/Header').default;
const InfoModal = require('../../client/src/components/InfoModal').default;

const { state: context, mount } = createComponentContext();

describe('Header (retained original component)', () => {
  test('shows branding and hides instructions when closed', () => {
    const root = mount(Header, {
      openInfo: false,
      setOpenInfo() {},
    });
    assert(text(root).includes('/Path/'));
    assert.equal(root.findAllByType(InfoModal).length, 0);
  });
  test('requests opening on mouse enter and closing on mouse leave', () => {
    const values = [];
    const root = mount(Header, {
      openInfo: false,
      setOpenInfo: (value) => values.push(value),
    });
    const trigger = root.findAll(
      (node) => typeof node.type === 'string' && node.props.onMouseEnter,
    )[0];
    act(() => trigger.props.onMouseEnter());
    assert.deepEqual(values, [true]);
    act(() =>
      context.mounted.update(
        React.createElement(Header, {
          openInfo: true,
          setOpenInfo: (value) => values.push(value),
        }),
      ),
    );
    assert.equal(root.findAllByType(InfoModal).length, 1);
    act(() =>
      root
        .findAll((node) => typeof node.type === 'string' && node.props.onMouseLeave)[0]
        .props.onMouseLeave(),
    );
    assert.deepEqual(values, [true, false]);
  });
});
