const js = require('@eslint/js');
const globals = require('globals');
const react = require('eslint-plugin-react');
const hooks = require('eslint-plugin-react-hooks');
const a11y = require('eslint-plugin-jsx-a11y');
const prettier = require('eslint-config-prettier');

module.exports = [
  { ignores: ['node_modules/**', 'public/dist/**', 'coverage/**', 'release/**', '.vscode/**'] },
  {
    files: ['**/*.{js,jsx,cjs}'],
    ...js.configs.recommended,
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      ...js.configs.recommended.rules,
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
    },
  },
  {
    files: ['client/src/**/*.{js,jsx}', 'public/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['client/src/**/*.{js,jsx}'],
    plugins: { react, 'react-hooks': hooks, 'jsx-a11y': a11y },
    settings: { react: { version: 'detect' } },
    rules: {
      ...react.configs.recommended.rules,
      ...react.configs['jsx-runtime'].rules,
      ...a11y.configs.recommended.rules,
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      // This JavaScript project does not use runtime prop-type validation.
      'react/prop-types': 'off',
    },
  },
  {
    files: [
      'server/**/*.js',
      'scripts/**/*.cjs',
      'tests/**/*.cjs',
      'desktop/**/*.cjs',
      'tests/**/*.js',
      '*.js',
      '*.cjs',
    ],
    ignores: ['public/**'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
  {
    files: ['tests/**/*.js'],
    // Browser APIs are installed and restored by the component test fixtures.
    languageOptions: { globals: globals.browser },
  },
  // Formatting belongs to Prettier; keep this last to prevent conflicting rules.
  prettier,
];
