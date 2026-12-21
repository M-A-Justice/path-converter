const assert = require('node:assert/strict');
const { test } = require('node:test');
const { convertPath } = require('../server/scripts');

const cases = [
  ['C:\\Users\\alex\\file.md', '/mnt/c/Users/alex/file.md', 'unix'],
  [
    'd:\\Folder with spaces\\report.longextension',
    '/mnt/d/Folder with spaces/report.longextension',
    'unix',
  ],
  ['/mnt/c/Users/alex/file.md', 'C:\\Users\\alex\\file.md', 'windows'],
  ['/mnt/d', 'D:\\', 'windows'],
  ['/home/alex/.config', '\\home\\alex\\.config', 'windows'],
  ['..\\folder\\file.txt', '../folder/file.txt', 'unix'],
  ['\\\\server\\share\\file.txt', '//server/share/file.txt', 'unix'],
  ['"C:\\Users\\alex"', '/mnt/c/Users/alex', 'unix'],
  ['C:\\', '/mnt/c/', 'unix'],
  ['/mnt/data/file', '\\mnt\\data\\file', 'windows'],
  ['C:/Users/alex', '/mnt/c/Users/alex', 'unix'],
  ['résumé/資料.txt', 'résumé\\資料.txt', 'windows'],
];
for (const [input, output, target] of cases) {
  test(`converts ${input}`, () => assert.deepEqual(convertPath(input), { output, target }));
}
test('explicit direction supports relative and network paths', () => {
  assert.equal(convertPath('file.txt', 'unix').output, 'file.txt');
  assert.equal(convertPath('//server/share/file', 'windows').output, '\\\\server\\share\\file');
});
test('Windows drive paths round trip', () => {
  const original = 'E:\\Projects\\資料\\report.final.md';
  assert.equal(convertPath(convertPath(original).output).output, original);
});
test('rejects missing input, URLs, control characters, and ambiguous drive paths', () => {
  for (const input of ['', '   ', null, 'https://example.com/a', 'a\nb', 'C:relative', 'C:'])
    assert.throws(() => convertPath(input));
});
test('rejects unsupported Windows characters and invalid modes', () => {
  assert.throws(() => convertPath('/home/a:b', 'windows'));
  assert.throws(() => convertPath('/home/alex', 'invalid'));
});

test('detects Windows, Unix, WSL mounts, and ambiguous relative paths separately', () => {
  const { detectPath } = require('../server/scripts');
  const samples = [
    ['C:\\Users\\alex', 'windows'],
    ['c:/Users/alex', 'windows'],
    ['..\\folder\\file', 'windows'],
    ['\\\\server\\share', 'windows'],
    ['/mnt/c/Users/alex', 'wsl'],
    ['/mnt/z', 'wsl'],
    ['"/mnt/c/file"', 'wsl'],
    ['/home/alex', 'unix'],
    ['~/projects/file', 'unix'],
    ['../folder/file', 'unix'],
    ['/mnt/data/file', 'unix'],
    ['/mnt/c-backup/file', 'unix'],
    ['/mnt/cc/file', 'unix'],
    ['/mnt/C/file', 'unix'],
    ['/MNT/c/file', 'unix'],
    ['/somewhere/mnt/c/file', 'unix'],
    ['/home/alex/a\\b', 'unix'],
    ['file.txt', 'relative'],
    ['資料', 'relative'],
  ];
  for (const [input, expected] of samples) assert.equal(detectPath(input), expected, input);
});
test('only exact WSL drive mount prefixes become Windows drive letters', () => {
  assert.equal(convertPath('/mnt/c').output, 'C:\\');
  assert.equal(convertPath('/mnt/c/').output, 'C:\\');
  assert.equal(convertPath('/mnt/c-backup/file').output, '\\mnt\\c-backup\\file');
  assert.equal(convertPath('/mnt/cc/file').output, '\\mnt\\cc\\file');
  assert.equal(convertPath('/mnt/C/file').output, '\\mnt\\C\\file');
  assert.equal(convertPath('/MNT/c/file').output, '\\MNT\\c\\file');
  assert.equal(convertPath('/home/mnt/c/file').output, '\\home\\mnt\\c\\file');
});
test('Unix-rooted input with backslashes is not mistaken for Windows', () => {
  assert.equal(convertPath('/home/alex/a\\b').target, 'windows');
  assert.equal(convertPath('/home/alex/a\\b', 'unix').output, '/home/alex/a\\b');
});
