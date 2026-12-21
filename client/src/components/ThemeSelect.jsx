import React, { useEffect, useState } from 'react';

const ThemeSelect = () => {
  const [themePreference, setThemePreference] = useState(() =>
    window.pathConverterTheme.getPreference(),
  );

  useEffect(() => {
    const update = () => setThemePreference(window.pathConverterTheme.getPreference());
    window.addEventListener('path-converter-theme-change', update);
    return () => window.removeEventListener('path-converter-theme-change', update);
  }, []);

  return (
    <label className="theme-control" htmlFor="theme-preference">
      Theme
      <select
        id="theme-preference"
        value={themePreference}
        onChange={(event) => window.pathConverterTheme.setPreference(event.target.value)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
};

export default ThemeSelect;
