const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, text } = require('../helpers/component-context');
const Draggables = require('../../client/src/components/Draggables').default;

const { state: context, mount } = createComponentContext();

describe('Draggables (retained original component)', () => {
  function props(extra = {}) {
    return {
      paths: [
        {
          id: 0,
          path: '/one',
        },
        {
          id: 1,
          path: '/two',
        },
      ],
      setPaths() {},
      setPath() {},
      openCopy: false,
      setOpenCopy() {},
      ...extra,
    };
  }
  test('renders paths and forwards reordered lists through the sortable boundary', () => {
    let updated;
    const root = mount(
      Draggables,
      props({
        setPaths: (value) => {
          updated = value;
        },
      }),
    );
    assert(text(root).includes('/one'));
    assert(text(root).includes('/two'));
    const sortable = root.findByType('sortable-list');
    const reordered = [...sortable.props.list].reverse();
    act(() => sortable.props.setList(reordered));
    assert.equal(updated, reordered);
  });
  test('copies a selected path and opens feedback after success', async () => {
    let path;
    let opened;
    const root = mount(
      Draggables,
      props({
        setPath: (value) => {
          path = value;
        },
        setOpenCopy: (value) => {
          opened = value;
        },
      }),
    );
    const row = root.findAll((node) => node.type === 'div' && node.props.onDragEnd)[0];
    await act(async () =>
      row.props.onClick({
        target: {
          nodeName: 'DIV',
          textContent: '/one',
          parentNode: {
            nodeName: 'DIV',
            className: 'new-copy',
          },
        },
      }),
    );
    assert.equal(path, '/one');
    assert.deepEqual(context.copied, ['/one']);
    assert.equal(opened, true);
  });
  test('ignores clicks originating inside SVG icons', () => {
    const root = mount(Draggables, props());
    const row = root.findAll((node) => node.type === 'div' && node.props.onDragEnd)[0];
    act(() =>
      row.props.onClick({
        target: {
          parentNode: {
            nodeName: 'svg',
          },
        },
      }),
    );
    assert.deepEqual(context.copied, []);
  });
  test('reindexes and persists paths when a drag ends', () => {
    let updated;
    const root = mount(
      Draggables,
      props({
        paths: [
          {
            id: 8,
            path: '/two',
          },
          {
            id: 3,
            path: '/one',
          },
        ],
        setPaths: (value) => {
          updated = value;
        },
      }),
    );
    act(() =>
      root.findAll((node) => node.type === 'div' && node.props.onDragEnd)[0].props.onDragEnd(),
    );
    assert.deepEqual(updated, [
      {
        id: 0,
        path: '/two',
      },
      {
        id: 1,
        path: '/one',
      },
    ]);
    assert.equal(context.storage['0'], '/two');
    assert.equal(context.storage['1'], '/one');
  });
  test('clipboard rejection keeps legacy copy feedback closed', async (t) => {
    let opened = false;
    t.mock.method(console, 'log', () => {});
    navigator.clipboard.writeText = () => Promise.reject(new Error('denied'));
    const root = mount(
      Draggables,
      props({
        setOpenCopy: (value) => {
          opened = value;
        },
      }),
    );
    const row = root.findAll((node) => node.type === 'div' && node.props.onDragEnd)[0];
    await act(async () =>
      row.props.onClick({
        target: {
          nodeName: 'DIV',
          textContent: '/one',
          parentNode: {
            nodeName: 'DIV',
            className: 'new-copy',
          },
        },
      }),
    );
    assert.equal(opened, false);
  });
  test('deletes the requested path and reindexes remaining legacy entries', () => {
    let updated;
    const root = mount(
      Draggables,
      props({
        setPaths: (value) => {
          updated = value;
        },
      }),
    );
    act(() =>
      root.findAllByType('button')[0].props.onClick({
        target: {
          parentNode: {
            dataset: {
              id: '0',
            },
          },
        },
      }),
    );
    assert.deepEqual(updated, [
      {
        id: 0,
        path: '/two',
      },
    ]);
    assert.equal(context.storage['0'], '/two');
  });
});
