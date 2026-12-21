const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const {
  createComponentContext,
  act,
  text,
  fixture,
  globalValue,
  HISTORY,
} = require('../helpers/component-context');
const App = require('../../client/src/components/App').default;

const {
  state: context,
  mount,
  button,
  click,
  input,
  submit,
  saved,
  rows,
} = createComponentContext();

describe('App', () => {
  test('renders the empty workspace with labeled controls and decorative icons', () => {
    const root = mount(App);
    assert.equal(root.findByType('textarea').props.id, 'source-path');
    assert.equal(root.findByType('select').props.value, 'system');
    assert(text(root).includes('A little history goes a long way.'));
    assert(root.findAllByType('svg').every((icon) => icon.props['aria-hidden'] === 'true'));
    assert.equal(button('Auto-detect').props['aria-pressed'], true);
  });
  test('converts a Windows path, labels WSL output, persists and deduplicates history', () => {
    mount(App);
    submit('C:\\work\\file.txt');
    assert.equal(
      context.mounted.root.findByProps({
        className: 'output',
      }).children[0],
      '/mnt/c/work/file.txt',
    );
    assert(text(context.mounted.root).includes('CONVERTED PATH · WSL'));
    assert.equal(saved().length, 1);
    submit();
    assert.equal(saved().length, 1);
  });
  test('detects WSL and Unix input and converts both to Windows notation', () => {
    mount(App);
    input('/mnt/c/work');
    assert(text(context.mounted.root).includes('WSL path'));
    submit();
    assert.equal(saved()[0].output, 'C:\\work');
    input('/home/alex');
    submit();
    assert.equal(saved()[0].output, '\\home\\alex');
  });
  test('validates input without storing failures and clears errors when editing', () => {
    mount(App);
    submit();
    assert(
      text(
        context.mounted.root.findByProps({
          role: 'alert',
        }),
      ).includes('Please enter'),
    );
    assert.equal(context.mounted.root.findByType('textarea').props['aria-invalid'], true);
    assert.equal(saved().length, 0);
    input('/home/alex');
    assert.equal(
      context.mounted.root.findAllByProps({
        role: 'alert',
      }).length,
      0,
    );
  });
  test('changing direction clears stale results and applies the explicit target', () => {
    mount(App);
    submit('C:\\work');
    const direction = context.mounted.root
      .findAllByType('button')
      .find(
        (node) =>
          node.props['aria-pressed'] === false &&
          text(node).includes('Windows') &&
          !text(node).includes('Unix →'),
      );
    act(() => direction.props.onClick());
    assert.equal(
      context.mounted.root.findAllByProps({
        className: 'output',
      }).length,
      0,
    );
    const toWindows = context.mounted.root
      .findAllByType('button')
      .find((node) => /Unix → Windows|To Windows/.test(text(node)));
    act(() => toWindows.props.onClick());
    submit('/mnt/d/work');
    assert.equal(saved()[0].output, 'D:\\work');
  });
  test('supports Ctrl+Enter and Command+Enter, while ordinary Enter does not submit', () => {
    mount(App);
    input('/home/alex');
    const key = (extra) =>
      act(() =>
        context.mounted.root.findByType('textarea').props.onKeyDown({
          key: 'Enter',
          preventDefault() {},
          ...extra,
        }),
      );
    key({});
    assert.equal(saved().length, 0);
    key({
      ctrlKey: true,
    });
    assert.equal(saved().length, 1);
    input('/home/sam');
    key({
      metaKey: true,
    });
    assert.equal(saved().length, 2);
  });
  test('examples populate and focus the input without submitting', () => {
    mount(App);
    click('WSL path');
    assert(context.mounted.root.findByType('textarea').props.value.startsWith('/mnt/c/'));
    assert.equal(context.focused, true);
    assert.equal(saved().length, 0);
    click('Unix path');
    assert(context.mounted.root.findByType('textarea').props.value.startsWith('/home/'));
    click('Windows path');
    assert(context.mounted.root.findByType('textarea').props.value.startsWith('C:\\'));
  });
  test('uses the terminal icon as the only drag handle and supplies instructions', () => {
    context.storage[HISTORY] = JSON.stringify([fixture('one'), fixture('two')]);
    mount(App);
    const sortable = context.mounted.root.findByType('sortable-list');
    assert.equal(sortable.props.handle, '.drag-handle');
    assert.equal(sortable.props.draggable, '.history-row');
    const handles = context.mounted.root.findAllByProps({
      className: 'drag-handle',
    });
    assert.equal(handles.length, 2);
    assert(handles.every((handle) => handle.type === 'button' && handle.findByType('svg')));
    assert.equal(handles[0].props['aria-describedby'], 'history-reorder-help');
    assert.equal(handles[0].props['aria-label'], 'Reorder /mnt/c/work/file.txt');
  });
  test('persists drag reordering and restores the order on remount without Sortable metadata', () => {
    context.storage[HISTORY] = JSON.stringify([fixture('one'), fixture('two'), fixture('three')]);
    context.storage.other = 'keep';
    mount(App);
    const sortable = context.mounted.root.findByType('sortable-list');
    act(() =>
      sortable.props.setList(
        [...sortable.props.list].reverse().map((item) => ({
          ...item,
          chosen: true,
        })),
      ),
    );
    assert.deepEqual(
      saved().map((item) => item.id),
      ['three', 'two', 'one'],
    );
    assert(saved().every((item) => !Object.hasOwn(item, 'chosen')));
    assert.equal(context.storage.other, 'keep');
    act(() => context.mounted.unmount());
    mount(App);
    assert.deepEqual(
      rows().map((row) => row.props['data-id']),
      ['three', 'two', 'one'],
    );
    assert.deepEqual(context.copied, []);
  });
  test('reorders search results without losing or moving hidden paths', () => {
    context.storage[HISTORY] = JSON.stringify([
      fixture('one', 'C:\\match-one'),
      fixture('hidden', 'C:\\other'),
      fixture('two', 'C:\\match-two'),
    ]);
    mount(App);
    const search = (value) =>
      act(() =>
        context.mounted.root
          .findByProps({
            'aria-label': 'Search conversion history',
          })
          .props.onChange({
            target: {
              value,
            },
          }),
      );
    search('match');
    const sortable = context.mounted.root.findByType('sortable-list');
    act(() => sortable.props.setList([...sortable.props.list].reverse()));
    assert.deepEqual(
      saved().map((item) => item.id),
      ['two', 'hidden', 'one'],
    );
    search('');
    assert.deepEqual(
      rows().map((row) => row.props['data-id']),
      ['two', 'hidden', 'one'],
    );
  });
  test('isolates Sortable selection mutations from persisted history records', () => {
    context.storage[HISTORY] = JSON.stringify([fixture('one'), fixture('two')]);
    mount(App);
    const sortable = context.mounted.root.findByType('sortable-list');
    // The library mutates these flags in place before reporting the new order.
    sortable.props.list[0].chosen = true;
    sortable.props.list[0].selected = true;
    act(() => sortable.props.setList([...sortable.props.list].reverse()));
    assert(
      saved().every((item) => !Object.hasOwn(item, 'chosen') && !Object.hasOwn(item, 'selected')),
    );
    assert.deepEqual(
      saved().map((item) => item.id),
      ['two', 'one'],
    );
  });
  test('ignores initialization, selection updates, and invalid reordered lists', () => {
    context.storage[HISTORY] = JSON.stringify([fixture('one'), fixture('two')]);
    mount(App);
    const sortable = context.mounted.root.findByType('sortable-list');
    for (const ordered of [
      sortable.props.list.map((item) => ({
        ...item,
        selected: true,
      })),
      [],
      [fixture('bad'), fixture('one')],
      [fixture('one'), fixture('one')],
    ]) {
      act(() => sortable.props.setList(ordered));
      assert.deepEqual(
        saved().map((item) => item.id),
        ['one', 'two'],
      );
    }
  });
  test('reorders from a focused handle with arrow keys and respects list boundaries', () => {
    context.storage[HISTORY] = JSON.stringify([fixture('one'), fixture('two')]);
    mount(App);
    const firstHandle = context.mounted.root.findAllByProps({
      className: 'drag-handle',
    })[0];
    let prevented = 0;
    const key = (value) =>
      act(() =>
        firstHandle.props.onKeyDown({
          key: value,
          preventDefault() {
            prevented += 1;
          },
        }),
      );
    key('Enter');
    assert.equal(prevented, 0);
    key('ArrowUp');
    assert.deepEqual(
      saved().map((item) => item.id),
      ['one', 'two'],
    );
    key('ArrowDown');
    assert.deepEqual(
      saved().map((item) => item.id),
      ['two', 'one'],
    );
    assert(
      text(
        context.mounted.root.findByProps({
          role: 'status',
        }),
      ).includes('position 2 of 2'),
    );
    key('ArrowDown');
    assert.deepEqual(
      saved().map((item) => item.id),
      ['two', 'one'],
    );
    key('ArrowUp');
    assert.deepEqual(
      saved().map((item) => item.id),
      ['one', 'two'],
    );
  });
  test('restores valid history and filters out malformed entries', () => {
    context.storage[HISTORY] = JSON.stringify([
      fixture('one'),
      null,
      {
        id: 2,
      },
      {
        id: 'bad',
        input: 5,
        output: 'x',
      },
    ]);
    mount(App);
    assert.equal(rows().length, 1);
    assert.equal(saved()[0].id, 'one');
  });
  test('recovers from malformed JSON and non-array history', () => {
    context.storage[HISTORY] = '{bad';
    mount(App);
    assert.equal(saved().length, 0);
    act(() => context.mounted.unmount());
    context.storage[HISTORY] = '{}';
    mount(App);
    assert.equal(saved().length, 0);
  });
  test('imports legacy numeric entries without modifying unrelated storage', () => {
    context.storage['0'] = '/mnt/c/work';
    context.storage['1'] = 'D:\\work';
    context.storage.other = 'keep';
    mount(App);
    assert.equal(rows().length, 2);
    assert.equal(saved()[0].input, 'Imported conversion');
    assert.equal(context.storage.other, 'keep');
    assert.equal(context.storage['0'], '/mnt/c/work');
  });
  test('caps history at 100 entries with the newest conversion first', () => {
    context.storage[HISTORY] = JSON.stringify(
      Array.from(
        {
          length: 105,
        },
        (_, index) => fixture(String(index), `C:\\${index}`),
      ),
    );
    mount(App);
    assert.equal(rows().length, 100);
    submit('/home/new');
    assert.equal(saved().length, 100);
    assert.equal(saved()[0].input, '/home/new');
  });
  test('searches input and output without changing saved history', () => {
    context.storage[HISTORY] = JSON.stringify([
      fixture('one'),
      {
        id: 'two',
        input: '/home/sam',
        output: '\\home\\sam',
        target: 'windows',
      },
    ]);
    mount(App);
    const search = (value) =>
      act(() =>
        context.mounted.root
          .findByProps({
            'aria-label': 'Search conversion history',
          })
          .props.onChange({
            target: {
              value,
            },
          }),
      );
    search('SAM');
    assert.equal(rows().length, 1);
    search('/mnt/c');
    assert.equal(rows().length, 1);
    search('missing');
    assert.equal(rows().length, 0);
    assert(text(context.mounted.root).includes('No paths match'));
    assert.equal(saved().length, 2);
  });
  test('deletes individual entries and requires confirmation to clear history', () => {
    context.storage[HISTORY] = JSON.stringify([fixture('one'), fixture('two')]);
    context.storage['path-converter.theme.v1'] = 'dark';
    mount(App);
    act(() =>
      context.mounted.root
        .findAllByProps({
          title: 'Delete conversion',
        })[0]
        .props.onClick(),
    );
    assert.equal(saved().length, 1);
    click('Clear history');
    click('Cancel');
    assert.equal(saved().length, 1);
    click('Clear history');
    click('Clear all');
    assert.equal(saved().length, 0);
    assert.equal(context.storage['path-converter.theme.v1'], 'dark');
  });
  test('copies the result and history with dismissible feedback', async () => {
    mount(App);
    submit('C:\\work');
    await act(async () => button('Copy path').props.onClick());
    assert.deepEqual(context.copied, ['/mnt/c/work']);
    assert(
      text(
        context.mounted.root.findByProps({
          role: 'status',
        }),
      ).includes('Path copied'),
    );
    act(() =>
      context.mounted.root
        .findByProps({
          'aria-label': 'Dismiss notification',
        })
        .props.onClick(),
    );
    assert.equal(
      context.mounted.root.findAllByProps({
        role: 'status',
      }).length,
      0,
    );
    await act(async () =>
      context.mounted.root
        .findByProps({
          title: 'Copy path',
        })
        .props.onClick(),
    );
    assert.equal(context.copied.length, 2);
  });
  for (const failure of ['missing', 'rejected', 'throws']) {
    test(`handles ${failure} clipboard access without losing the result`, async () => {
      if (failure === 'missing') navigator.clipboard = undefined;
      else
        navigator.clipboard.writeText = () => {
          if (failure === 'throws') throw new Error('blocked');
          return Promise.reject(new Error('denied'));
        };
      mount(App);
      submit('/home/alex');
      await act(async () => button('Copy path').props.onClick());
      assert(
        text(
          context.mounted.root.findByProps({
            role: 'status',
          }),
        ).includes('Clipboard unavailable'),
      );
      assert.equal(
        context.mounted.root.findByProps({
          className: 'output',
        }).children[0],
        '\\home\\alex',
      );
    });
  }
  test('automatically dismisses clipboard feedback and clears the timer on unmount', async (t) => {
    let expire;
    const cleared = [];
    const token = {};
    const realSetTimeout = global.setTimeout;
    const realClearTimeout = global.clearTimeout;
    t.mock.method(global, 'setTimeout', (callback, delay, ...args) => {
      if (delay !== 3500) return realSetTimeout(callback, delay, ...args);
      expire = callback;
      return token;
    });
    t.mock.method(global, 'clearTimeout', (value) => {
      if (value === token) cleared.push(value);
      else realClearTimeout(value);
    });
    mount(App);
    submit('/home/alex');
    await act(async () => button('Copy path').props.onClick());
    assert.equal(typeof expire, 'function');
    act(() => expire());
    assert.equal(
      context.mounted.root.findAllByProps({
        role: 'status',
      }).length,
      0,
    );
    assert(cleared.includes(token));
    await act(async () => button('Copy path').props.onClick());
    act(() => context.mounted.unmount());
    assert.equal(cleared.length, 2);
  });
  test('opens and closes help', () => {
    mount(App);
    click('? How it works');
    assert.equal(context.mounted.root.findAllByType('aside').length, 1);
    assert.equal(button('? How it works').props['aria-expanded'], true);
    click('Got it');
    assert.equal(context.mounted.root.findAllByType('aside').length, 0);
  });
  test('updates theme selections from controls and external events, and cleans up listeners', () => {
    mount(App);
    act(() =>
      context.mounted.root.findByType('select').props.onChange({
        target: {
          value: 'dark',
        },
      }),
    );
    assert.equal(context.theme, 'dark');
    assert.equal(context.mounted.root.findByType('select').props.value, 'dark');
    act(() => {
      context.theme = 'light';
      context.listeners.get('path-converter-theme-change')();
    });
    assert.equal(context.mounted.root.findByType('select').props.value, 'light');
    act(() => context.mounted.unmount());
    assert.equal(context.listeners.size, 0);
  });
  test('storage failures leave conversion usable and report unsaved history', () => {
    globalValue('localStorage', {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
    });
    mount(App);
    submit('/home/alex');
    assert.equal(rows().length, 1);
    assert(
      text(
        context.mounted.root.findByProps({
          role: 'status',
        }),
      ).includes('History could not be saved'),
    );
  });
});
