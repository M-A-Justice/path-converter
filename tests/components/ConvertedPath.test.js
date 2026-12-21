const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const { createComponentContext, act, text } = require('../helpers/component-context');
const React = require('react');
const ConvertedPath = require('../../client/src/components/ConvertedPath').default;

const { state: context, mount, click } = createComponentContext();

describe('ConvertedPath', () => {
  test('shows a placeholder with no copy control before conversion', () => {
    const root = mount(ConvertedPath, {
      result: null,
      onCopy() {},
    });
    assert(text(root).includes('Your converted path will appear here'));
    assert.equal(root.findAllByType('button').length, 0);
  });
  test('labels Windows, Unix, and WSL results and delegates copying', () => {
    let copiedPath;
    const onCopy = (value) => {
      copiedPath = value;
    };
    const results = [
      [
        {
          output: '/mnt/c/work',
          target: 'unix',
        },
        'WSL',
      ],
      [
        {
          output: '../work',
          target: 'unix',
        },
        'UNIX',
      ],
      [
        {
          output: 'C:\\work',
          target: 'windows',
        },
        'WINDOWS',
      ],
    ];
    for (const [result, label] of results) {
      if (context.mounted)
        act(() =>
          context.mounted.update(
            React.createElement(ConvertedPath, {
              result,
              onCopy,
            }),
          ),
        );
      else
        mount(ConvertedPath, {
          result,
          onCopy,
        });
      assert(text(context.mounted.root).includes('CONVERTED PATH \u00b7 ' + label));
      assert.equal(
        context.mounted.root.findByProps({
          role: 'textbox',
        }).props['aria-readonly'],
        'true',
      );
      click('Copy path');
      assert.equal(copiedPath, result.output);
    }
  });
});
