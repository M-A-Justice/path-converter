/* Resolve the theme before the app paints. No dependencies or build step needed. */
(function () {
  const key = 'path-converter.theme.v1';
  let preference = 'system';
  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function valid(value) {
    return value === 'light' || value === 'dark' || value === 'system';
  }
  try {
    const saved = window.localStorage.getItem(key);
    if (valid(saved)) preference = saved;
  } catch (error) {
    /* Device preference still works when storage is blocked. */
  }
  function apply() {
    const resolved =
      preference === 'system' ? (media && media.matches ? 'dark' : 'light') : preference;
    document.documentElement.setAttribute('data-theme', resolved);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#101722' : '#f7f8fa');
    window.dispatchEvent(new Event('path-converter-theme-change'));
  }
  window.pathConverterTheme = {
    getPreference: function () {
      return preference;
    },
    setPreference: function (value) {
      if (!valid(value)) return;
      preference = value;
      try {
        window.localStorage.setItem(key, value);
      } catch (error) {
        /* Keep this session's choice. */
      }
      apply();
    },
  };
  if (media) {
    if (media.addEventListener) media.addEventListener('change', apply);
    else if (media.addListener) media.addListener(apply);
  }
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) {
      preference = valid(event.newValue) ? event.newValue : 'system';
      apply();
    }
  });
  apply();
})();
