import { detectPath } from '../../../server/scripts/index';
const pathLabel = (value) => {
  try {
    return { windows: 'Windows', wsl: 'WSL', unix: 'Unix', relative: 'Relative' }[
      detectPath(value)
    ];
  } catch (error) {
    return '';
  }
};

export default pathLabel;
