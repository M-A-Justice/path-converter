// Compile only application modules. Dependencies use Node's normal loader.
const fs = require('node:fs');
const path = require('node:path');
const babel = require('@babel/core');
const React = require('react');
const clientRoot = path.resolve(__dirname, '../../client/src') + path.sep;
const originalJsLoader = require.extensions['.js'];
function loadComponent(module, filename) {
  if (!filename.startsWith(clientRoot)) return originalJsLoader(module, filename);
  const originalRequire = module.require.bind(module);
  module.require = (name) => {
    // SortableJS needs real DOM nodes; exercise the component's callbacks instead.
    if (name === 'react-sortablejs')
      return {
        ReactSortable: (props) => React.createElement('sortable-list', props, props.children),
      };
    return originalRequire(name);
  };
  const compiled = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
    filename,
    babelrc: false,
    configFile: false,
    presets: [
      [require.resolve('@babel/preset-env'), { targets: { node: 'current' } }],
      [require.resolve('@babel/preset-react'), { runtime: 'automatic' }],
    ],
  });
  module._compile(compiled.code, filename);
}
require.extensions['.jsx'] = loadComponent;
require.extensions['.js'] = loadComponent;
