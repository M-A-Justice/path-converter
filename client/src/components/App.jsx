import React, { useState } from 'react';
import GlobalStyle from '../styles/GlobalStyle';
import { Shell } from '../styles/App.style';
import AppHeader from './AppHeader';
import HelpPanel from './HelpPanel';
import PathConverter from './PathConverter';
import HistoryPanel from './HistoryPanel';
import Notice from './Notice';
import Icon from './Icon';
import useHistory from '../hooks/useHistory';
import useNotifications from '../hooks/useNotifications';

const App = () => {
  const [help, setHelp] = useState(false);
  const { notice, notify, dismiss, copy } = useNotifications();
  const { history, addPath, deletePath, clearHistory, reorderPaths } = useHistory(notify);

  return (
    <>
      <GlobalStyle />
      <Shell>
        <AppHeader help={help} onToggleHelp={() => setHelp(!help)} />
        <main>
          <section className="intro">
            <div className="eyebrow">
              <span /> A LITTLE UTILITY FOR YOUR EVERYDAY WORK
            </div>
            <h1>
              Different systems.
              <br />
              <span>Same destination.</span>
            </h1>
            <p>
              Move between Windows and Unix paths without missing a slash.
              <br className="desktop-break" /> Paste a path, convert it, and get back to building.
            </p>
          </section>

          {help && <HelpPanel onClose={() => setHelp(false)} />}
          <PathConverter onConvert={addPath} onCopy={copy} />
          <HistoryPanel
            history={history}
            onCopy={copy}
            onDelete={deletePath}
            onClear={clearHistory}
            onReorder={reorderPaths}
            onNotify={notify}
          />
          <div className="privacy">
            <Icon name="shield" size={16} />
            <span>Your paths stay yours. All conversions happen in your browser.</span>
          </div>
        </main>
        <footer>
          <span>Small tool. Smoother workflow.</span>
          <span>Made for the paths you take.</span>
        </footer>
        {notice && <Notice message={notice} onDismiss={dismiss} />}
      </Shell>
    </>
  );
};

export default App;
