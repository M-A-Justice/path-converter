const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, text, fixture } = require('../helpers/component-context');
const HistoryPanel = require('../../client/src/components/HistoryPanel').default;

const { state: context, mount, button, click } = createComponentContext();

describe('HistoryPanel', () => {
  const props = (extra) => ({
    history: [],
    onCopy() {},
    onDelete() {},
    onClear() {},
    onReorder() {},
    onNotify() {},
    ...extra,
  });
  test('renders an empty state without a sortable list', () => {
    const root = mount(HistoryPanel, props());
    assert(text(root).includes('A little history goes a long way.'));
    assert.equal(root.findAllByType('sortable-list').length, 0);
  });
  test('passes only visible paths to reordering and does not mutate supplied records', () => {
    const history = [
      fixture('one', 'match-one'),
      fixture('hidden', 'other'),
      fixture('two', 'match-two'),
    ];
    const reorders = [];
    mount(
      HistoryPanel,
      props({
        history,
        onReorder: (ordered, visible) =>
          reorders.push([ordered.map((item) => item.id), visible.map((item) => item.id)]),
      }),
    );
    act(() =>
      context.mounted.root
        .findByProps({
          'aria-label': 'Search conversion history',
        })
        .props.onChange({
          target: {
            value: 'match',
          },
        }),
    );
    const sortable = context.mounted.root.findByType('sortable-list');
    sortable.props.list[0].chosen = true;
    act(() => sortable.props.setList([...sortable.props.list].reverse()));
    assert.deepEqual(reorders, [
      [
        ['two', 'one'],
        ['one', 'two'],
      ],
    ]);
    assert(history.every((item) => !Object.hasOwn(item, 'chosen')));
  });
  test('requires confirmation before delegating history clearing', () => {
    let cleared = 0;
    mount(
      HistoryPanel,
      props({
        history: [fixture('one')],
        onClear: () => {
          cleared += 1;
        },
      }),
    );
    click('Clear history');
    click('Cancel');
    assert.equal(cleared, 0);
    click('Clear history');
    click('Clear all');
    assert.equal(cleared, 1);
    assert.equal(button('Clear all'), undefined);
  });
});
