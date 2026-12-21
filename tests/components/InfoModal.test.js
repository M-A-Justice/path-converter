const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, text } = require('../helpers/component-context');
const InfoModal = require('../../client/src/components/InfoModal').default;

const { mount } = createComponentContext();

describe('InfoModal (retained original component)', () => {
  test('renders all five instructions', () => {
    const root = mount(InfoModal);
    assert(text(root).includes('Instructions'));
    assert.equal(root.findAllByType('li').length, 5);
    for (const term of ['text field', 'clipboard', 'drag', 'trashcan'])
      assert(text(root).includes(term));
  });
});
