const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext } = require('../helpers/component-context');
const PathConverter = require('../../client/src/components/PathConverter').default;

const { state: context, mount, input, submit } = createComponentContext();

describe('PathConverter', () => {
  test('owns input and conversion state and emits a history record only on success', () => {
    const emitted = [];
    mount(PathConverter, {
      onConvert: (item) => emitted.push(item),
      onCopy() {},
    });
    submit();
    assert.equal(emitted.length, 0);
    assert.equal(
      context.mounted.root.findAllByProps({
        role: 'alert',
      }).length,
      1,
    );
    submit('C:\\project');
    assert.equal(emitted.length, 1);
    assert.equal(emitted[0].input, 'C:\\project');
    assert.equal(emitted[0].output, '/mnt/c/project');
    assert.equal(typeof emitted[0].id, 'string');
    assert.equal(
      context.mounted.root.findAllByProps({
        role: 'alert',
      }).length,
      0,
    );
    input('/home/alex');
    assert.equal(
      context.mounted.root.findAllByProps({
        className: 'output',
      }).length,
      0,
    );
  });
});
