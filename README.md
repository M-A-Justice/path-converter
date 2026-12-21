# Path Converter

An offline desktop and browser utility for converting file and folder paths between Windows, Unix, and WSL notation. The Electron app runs locally without an HTTP server or a separate Node.js installation for users.

## Download

Download a ready-to-run package from [GitHub Releases](https://github.com/M-A-Justice/path-converter/releases/latest). No fork, clone, Node.js installation, or build is required.

Download links resolve to assets in the latest published release. If no release is listed, ready-to-run packages are not yet available.

| Platform | CPU                      | Direct download                                                                                                          | Alternative                                                                                                         |
| -------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Windows  | Intel / AMD (x64)        | [Portable .exe](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-Windows-x64.exe)   |                                                                                                                     |
| Windows  | ARM64                    | [Portable .exe](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-Windows-arm64.exe) |                                                                                                                     |
| macOS    | Apple Silicon (M-series) | [.dmg](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-macOS-arm64.dmg)            | [.zip](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-macOS-arm64.zip)       |
| macOS    | Intel                    | [.dmg](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-macOS-x64.dmg)              | [.zip](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-macOS-x64.zip)         |
| Linux    | Intel / AMD (x64)        | [AppImage](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-Linux-x64.AppImage)     | [.tar.gz](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-Linux-x64.tar.gz)   |
| Linux    | ARM64                    | [AppImage](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-Linux-arm64.AppImage)   | [.tar.gz](https://github.com/M-A-Justice/path-converter/releases/latest/download/Path-Converter-Linux-arm64.tar.gz) |

On Windows, open the portable executable. On macOS, open the disk image and drag Path Converter to Applications. On Linux, allow the AppImage to run as a program in its file permissions, then open it. If AppImage support is unavailable, extract the tar archive and launch `path-converter` from the extracted folder.

Windows builds are unsigned. Default macOS builds are ad-hoc signed and are not notarized; the maintainer can enable Developer ID signing and Apple notarization as described below. Download [SHA256SUMS.txt](https://github.com/M-A-Justice/path-converter/releases/latest/download/SHA256SUMS.txt) alongside a release to verify file checksums. Release files live in GitHub Releases, not in Git history.

## Usage

1. Paste a file or folder path into **Your path**, or select an example.
2. Leave **Auto-detect** selected, or choose a conversion direction.
3. Select **Convert path**. The result appears below the input and is saved to local history.
4. Select **Copy path** to copy the result. Saved paths can also be copied from their history rows.

Ctrl+Enter on Windows/Linux or Command+Enter on macOS converts the current input. Search filters saved conversions. Drag the terminal handle to reorder them, delete individual entries with the trash button, or select **Clear history** and confirm to remove all entries. The **Theme** selector provides System, Light, and Dark modes.

Conversion changes path notation only. It does not access, move, or rename files.

## Screenshots

| Light mode                                                                                                      | Dark mode                                                                                                |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| ![Light theme showing a Windows path converted to WSL notation and saved history](docs/media/desktop-light.png) | ![Dark theme showing the converter, saved paths, and terminal drag handles](docs/media/desktop-dark.png) |

<details>
<summary>Mobile layout</summary>

The layout adapts to smaller screens, follows the device theme, and provides touch-specific drag instructions.

<img src="docs/media/mobile-dark.png" alt="Mobile dark theme with a converted path and a touch drag handle in history" width="320" />

</details>

## Demos

### Convert and copy a path

Enter a Windows path, convert it to WSL notation, then copy the result. The converted path is added to local history and a status message confirms the copy.

![Animation of entering a Windows path, converting it, and copying the WSL result](docs/media/convert-and-copy.gif)

### Reorder and search history

Drag a saved path by its terminal handle to change the order, then search for a path. Clearing the search restores the full list in its new order.

![Animation of dragging a history row by its terminal handle, searching for website, and clearing the search](docs/media/reorder-and-search.gif)

## Development

Development requires **Node.js 22.12 or newer** and npm. Install the locked dependencies and launch the desktop app:

```sh
npm ci
npm start
```

This builds the UI and opens Electron. No web server is started. Electron downloads its runtime on first use if it is not already cached. `npm run setup:electron` explicitly installs the runtime using Electron's official installer, with IPv4-first DNS resolution and up to three attempts for transient failures. For UI development, run `npm run react-dev` in one terminal and `npx electron .` in another; reload the window after changes.

### Build desktop packages

Desktop packages are built on the target operating system using Node.js 22.12 or newer:

```sh
npm run dist:win    # Windows portable .exe
npm run dist:mac    # macOS .dmg and .zip
npm run dist:linux  # Linux .AppImage and .tar.gz
```

Builds are written to `release/` with stable names matching the direct download links. By default, local builds use the host CPU architecture; append `-- --x64` or `-- --arm64` to choose it. macOS packages must be built on macOS. `npm run pack:desktop` produces an unpacked build for local testing. `npm run smoke:desktop` checks the real Electron renderer, conversion, clipboard, and persisted settings after building the UI.

The Windows portable launcher extracts its runtime when opened. Preferences and history are kept in the user's app-data directory, separately from browser history and downloaded packages. Automatic updates are not configured.

### Release process

1. Run `npm run check` and `npm run build`.
2. Update `package.json` and `package-lock.json` to the release version, then commit and push the tested changes.
3. Create and push a matching version tag. For example, version `1.0.0` uses `v1.0.0`:

   ```sh
   git tag v1.0.0
   git push origin v1.0.0
   ```

The **Desktop releases** workflow runs native Windows, macOS, and Linux jobs for both x64 and ARM64. Each job runs component tests and a real Electron smoke check before packaging. Runtime downloads are cached per OS, CPU architecture, and lockfile; a separate installation step retries failed downloads before starting Electron. Linux tests use Xvfb. The publish job waits for all six jobs, checks all ten download files, generates `SHA256SUMS.txt`, uploads to a draft release, and publishes only after every upload succeeds. A failed upload leaves a draft rather than exposing a partial release. Published releases are not overwritten; use a new version for changes.

For a build preview, run **Actions > Desktop releases > Run workflow** and leave **publish** unchecked. For a manual release, select an existing version tag in **release_tag** and check **publish**. The workflow verifies that the tag points to the tested commit. Preview artifacts are retained for seven days. Stable releases update the README's `releases/latest/download/...` links automatically; prereleases do not replace the latest stable release.

No personal GitHub token is required in CI: only the publish job receives `contents: write` through GitHub's workflow token. Repository Actions policy must permit that permission. To enable signed and notarized macOS distribution, configure these repository Actions secrets before releasing:

- `MACOS_CERTIFICATE`: base64-encoded Developer ID Application certificate (.p12).
- `MACOS_CERTIFICATE_PASSWORD`: certificate password.
- `APPLE_API_KEY_BASE64`: base64-encoded App Store Connect API private key (.p8).
- `APPLE_API_KEY_ID` and `APPLE_API_ISSUER`: the corresponding key and issuer IDs.

Blank certificate-link environment variables are treated as absent, so unset optional secrets do not become certificate directory paths. Without these secrets, macOS packages use an explicit ad-hoc signature and skip notarization. Standard trusted macOS distribution requires the Developer ID certificate and notarization credentials. Windows code signing is not configured.

### Browser preview

The same UI can run in a browser using the local preview server:

```sh
npm run web
```

Open http://localhost:8000. The preview uses Node's built-in HTTP server bound to the local machine. Set `PORT` to use another port. `npm run serve` serves an existing build. For browser development, run `npm run react-dev` and `npm run dev` in separate terminals.

The desktop app loads only packaged files through the local `path-converter://app/` origin. Its renderer is sandboxed, has Node integration disabled, and uses the same UI and conversion logic as the browser version. Clipboard writes use the browser API; no privileged renderer bridge is needed.

## Features

- Offline desktop app with Windows, macOS, and Linux packaging plus an optional browser preview.
- Light and dark themes with automatic device preference detection.
- Automatic path detection or an explicit conversion direction.
- Windows drive mapping to WSL (`C:\Users\alex` ↔ `/mnt/c/Users/alex`).
- Support for relative paths, network paths, quoted paths, spaces, and Unicode.
- Visible, selectable results with an explicit copy button.
- Searchable history with drag-and-drop reordering, individual deletion, and confirmed clearing.
- Responsive layout, labeled controls, and keyboard focus indicators. Ctrl+Enter (or Command+Enter) converts from the input.

Conversion and history stay in the local renderer. History stores up to 100 recent conversions under the dedicated `path-converter.history.v1` local storage key. The desktop app supports clipboard copying through its secure local origin. In the browser, clipboard access requires localhost or HTTPS; results can also be selected and copied manually.

## Reorder saved paths

Drag the terminal (`>_`) handle on the left of a history row to move it. The handle works with a mouse or touch and stays visible on small screens. You can also focus the handle with Tab and use Arrow Up or Arrow Down to move the path; keyboard moves are announced through the status message. Copy, delete, and text selection work independently of the drag handle.

Your order is saved in the current desktop or browser profile and restored when you return. While searching, reordering changes only the matching paths within their existing history positions; hidden paths stay in place. New conversions still appear first.

## Appearance

Use the **Theme** selector in the header:

- **System** (default): follows your device's light or dark setting and updates immediately when that setting changes.
- **Light**: always uses the light palette.
- **Dark**: always uses the dark palette.

Your choice is saved in the current desktop or browser profile under the separate `path-converter.theme.v1` local storage key and synchronized between open tabs. Choose System to return to automatic detection. Clearing conversion history keeps your theme preference. If browser storage is unavailable, the choice lasts for the current page session.

The theme is applied before the app renders to avoid a flash of the wrong background. Both palettes cover forms, results, history, help, notifications, focus indicators, and browser form controls. To customize colors, edit the shared CSS variables in `public/theme.css`.

## Conversion rules

This tool changes path notation; it does not access files or guarantee a path exists on another system. Windows drives map to `/mnt/<drive>/`. Unix paths without a WSL drive keep their root when converted (`/home/alex` → `\home\alex`). UNC paths preserve their two leading separators. Relative paths keep their relative meaning. Drive-relative inputs such as `C:folder` require an absolute path to avoid guessing the working directory.

### Path detection and regex

Auto-detect converts Windows paths to Unix/WSL notation and Unix or WSL paths to Windows notation. The input and output labels distinguish Unix paths from WSL drive mounts. The **Windows → Unix** and **Unix → Windows** controls override the automatic direction.

| Input style             | Detection                                                  | Example conversion                     |
| ----------------------- | ---------------------------------------------------------- | -------------------------------------- |
| Windows drive           | `/^[a-z]:/i`                                               | `C:\Users\alex` -> `/mnt/c/Users/alex` |
| WSL drive mount         | `/^\/mnt\/([a-z])(?=\/\|$)/`                               | `/mnt/c/Users/alex` -> `C:\Users\alex` |
| Unix                    | Leading `/` or `~/`, or forward slashes in a relative path | `/home/alex` -> `\home\alex`           |
| Windows relative or UNC | Backslashes, after checking Unix roots                     | `..\folder` -> `../folder`             |

The WSL pattern matches a lowercase drive letter only when followed by a slash or the end of the input. This prevents `/mnt/data`, `/mnt/cc`, and `/mnt/c-backup` from being mistaken for drives. Unix mount paths are case-sensitive: `/MNT/c` and `/mnt/C` are ordinary Unix paths. Windows drive letters are case-insensitive.

In the WSL expression, `^` anchors the prefix, `([a-z])` captures the drive, and `(?=\/|$)` checks the boundary without consuming the slash. No global or multiline flags are needed for detection. Global replacement is used only when replacing every separator.

A Unix path such as `/home/alex` cannot reveal whether it originated in WSL, Linux, or macOS. Only conventional WSL drive mounts are labeled WSL; custom mount locations cannot be inferred. Separator-free relative paths such as `readme.md` are labeled Relative, and auto-detect leaves their text unchanged. Conversion changes notation only: it cannot map Unix home directories or WSL distributions to an equivalent Windows directory.

## Project structure

- `client/src/components/App.jsx`: page composition and connections between features.
- `client/src/components/PathConverter.jsx`: form state, validation, conversion, and example inputs. `ConvertedPath.jsx` displays the result and copy control.
- `client/src/components/HistoryPanel.jsx`: search, clearing confirmation, drag-and-drop, and keyboard reordering. `HistoryRow.jsx` renders each saved path and its controls, forwarding sortable classes to the article.
- `client/src/components/AppHeader.jsx` and `ThemeSelect.jsx`: branding, help toggle, and theme subscription.
- `client/src/components/HelpPanel.jsx`, `Notice.jsx`, and `Icon.jsx`: instructions, notification display, and shared symbols.
- `client/src/hooks/useHistory.js`: history persistence, deduplication, deletion, and filtered reordering. Only history records are saved, without drag-library metadata.
- `client/src/hooks/useNotifications.js`: clipboard feedback, status messages, and notification timer cleanup.
- `client/src/utils/`: history loading and legacy migration, plus shared path labels.
- `client/src/styles/`: global styles and responsive application styling.
- `public/theme.css` and `public/theme.js`: theme color tokens, early detection, and preference persistence.
- `server/scripts/index.js`: shared, independently tested conversion logic.
- `desktop/main.cjs`: Electron lifecycle, sandboxed window, and local asset protocol.
- `desktop/assets.cjs`: allowlisted desktop and preview assets.
- `electron-builder.config.cjs`: Windows, macOS, and Linux package formats and stable download names.
- `.github/workflows/desktop.yml`: native platform checks, package builds, and GitHub Releases publication.
- `scripts/release-assets.cjs`: complete release asset validation and checksum generation.
- `server/index.js`: optional local browser preview using Node HTTP; never used by Electron.

Component state stays with its feature: conversion state belongs to PathConverter, search and clearing confirmation belong to HistoryPanel, and theme subscription belongs to ThemeSelect. App connects those components to history and notifications. The five original components are retained for compatibility but are not mounted by the current application.

The UI uses React 18.3, styled-components 6, and Webpack 5 with Babel 7. React uses the concurrent root API and the automatic JSX transform. JavaScript targets currently supported browsers through Babel's `defaults` target. Production builds explicitly use Terser because the Webpack 5.114 default minifier produces an empty React root in this application. Minification remains enabled, and generated third-party license notices are included in desktop packages.

### Dependency maintenance

Direct development dependencies are pinned, and `package-lock.json` records the complete dependency tree. All application libraries are bundled into the renderer; the desktop main process uses only Electron and Node built-ins.

```sh
npm outdated
npm audit
npm run check
npm run build
npm run smoke:desktop
```

Run the smoke test against the production build when changing React, JSX compilation, minification, styles, or drag-and-drop dependencies. The regular code-quality workflow includes a production Electron smoke test, and release jobs run it on every target platform. Source-only component tests do not exercise the minified bundle.

- Keep `react`, `react-dom`, and `react-test-renderer` on the same version. React 18.3 is the current migration baseline; React 19 adoption requires reviewing the deprecated test-renderer API and the component test strategy.
- Babel 7 supports the synchronous CommonJS JSX test loader. A Babel 8 migration must verify the supported Node.js baseline and the loader's module integration.
- ESLint 9 matches the React plugin's declared peer dependency range. Update the plugin compatibility requirements before moving to ESLint 10.
- `react-sortablejs` uses an explicit SortableJS dependency. Verify terminal-handle dragging, touch input, filtered ordering, and saved order after upgrades.
- Review transitive packaging-tool advisories separately from renderer dependencies. Major overrides must preserve consumers' APIs: tar 8 changes the streaming extraction API used by the current node-gyp dependency. Avoid forcing that override into the packaging tree.

## Testing

```sh
npm test                 # All component, conversion, and theme tests
npm run test:components  # Component tests only
```

Component tests use the Node.js test runner and `react-test-renderer` pinned to the React 18.3 version used by the app. Babel compiles application JSX in the test process; no production build or running server is needed.

Component suites live in separate files under `tests/components/`, one file per component. Shared browser fixtures and renderer helpers live in `tests/helpers/component-context.js`; assertions stay in their component suites. Run a single suite with `node --test tests/components/HistoryRow.test.js`.

App integration tests cover conversion, validation, direction controls, keyboard shortcuts, examples, history restoration/search/reordering/deletion, clipboard success and failure, notification cleanup, help, theme updates, and storage failures. Individual components have direct rendering and interaction tests. HistoryRow tests verify that sortable classes and stable identifiers reach the rendered article. The five retained original components still have their own tests.

Browser storage, clipboard, focus, and theme events are isolated for each test. SortableJS is replaced at its component boundary to verify list callbacks without DOM-dependent dragging. These are component unit tests; they do not verify browser layout, real clipboard permissions, or physical drag gestures. Conversion, theme-controller, and desktop unit tests are part of the full suite. Desktop tests cover the asset allowlist, renderer isolation, navigation restrictions, clipboard permission policy, and platform-specific menus and lifecycle. Release tests reject incomplete or empty download sets before publication.

## Code style and formatting

```sh
npm run lint          # ESLint; fails on errors or warnings
npm run lint:fix      # Apply safe ESLint fixes
npm run format        # Format source, styles, HTML, JSON, YAML, and Markdown
npm run format:check  # Check formatting without changing files
npm run check         # Lint, formatting check, and all unit tests
```

Run `npm run format` and `npm run check` before submitting changes. GitHub Actions runs the same checks and the production build on pushes and pull requests. To require these checks before merging, enable branch protection for the `check` job in your GitHub repository settings.

ESLint uses `eslint.config.cjs` with separate browser and Node environments, React rules, accessibility checks, and hooks validation. ESLint 9 is pinned because the React plugin currently declares support through ESLint 9. Runtime prop-type validation is not required by this JavaScript project. The control-character regex has a documented local exception because detecting those characters is intentional.

Prettier owns formatting; `eslint-config-prettier` disables conflicting lint rules. Formatting uses two spaces, single quotes in JavaScript, semicolons, trailing commas, a 100-character print width, and LF line endings. `.editorconfig` and `.gitattributes` align editor and Git behavior across platforms. Install the Prettier and ESLint extensions in your editor to use these repository configurations while editing.

Generated bundles, desktop release output, dependencies, coverage, and local editor settings are excluded from checks. The npm lockfile is maintained by npm rather than Prettier. These checks cover the retained original components as well as the current application.
