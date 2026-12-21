const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act } = require('../helpers/component-context');
const PathForm = require('../../client/src/components/PathForm').default;

const { mount } = createComponentContext();

describe('PathForm (retained original component)', () => {
  test('renders a controlled input, submits its value, prevents navigation, and resets', () => {
    const converted = [];
    let prevented = false;
    const root = mount(PathForm, {
      pathConvert: (value) => converted.push(value),
    });
    assert.equal(root.findByType('input').props.value, '');
    act(() =>
      root.findByType('input').props.onChange({
        target: {
          value: 'C:\\work',
        },
      }),
    );
    assert.equal(root.findByType('input').props.value, 'C:\\work');
    act(() =>
      root.findByType('form').props.onSubmit({
        preventDefault() {
          prevented = true;
        },
      }),
    );
    assert.deepEqual(converted, ['C:\\work']);
    assert.equal(prevented, true);
    assert.equal(root.findByType('input').props.value, '');
  });
});
