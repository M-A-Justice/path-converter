const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, fixture } = require('../helpers/component-context');
const HistoryRow = require('../../client/src/components/HistoryRow').default;

const { mount } = createComponentContext();

describe('HistoryRow', () => {
  test('forwards sortable classes and stable identity to the article and delegates row controls', () => {
    const item = fixture('one');
    const moves = [];
    const copies = [];
    const deleted = [];
    const root = mount(HistoryRow, {
      item,
      className: 'history-row history-chosen',
      onMove: (event, id) => moves.push([event.key, id]),
      onCopy: (value) => copies.push(value),
      onDelete: (id) => deleted.push(id),
    });
    const article = root.findByType('article');
    assert.equal(article.props.className, 'history-row history-chosen');
    assert.equal(article.props['data-id'], 'one');
    act(() =>
      root
        .findByProps({
          className: 'drag-handle',
        })
        .props.onKeyDown({
          key: 'ArrowUp',
        }),
    );
    act(() =>
      root
        .findByProps({
          title: 'Copy path',
        })
        .props.onClick(),
    );
    act(() =>
      root
        .findByProps({
          title: 'Delete conversion',
        })
        .props.onClick(),
    );
    assert.deepEqual(moves, [['ArrowUp', 'one']]);
    assert.deepEqual(copies, [item.output]);
    assert.deepEqual(deleted, ['one']);
  });
});
