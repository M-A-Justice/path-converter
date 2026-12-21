import { useEffect, useState } from 'react';
export default function useNotifications() {
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  const copy = (value) => {
    const unavailable = () =>
      setNotice('Clipboard unavailable. Select the result and copy it manually.');
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        unavailable();
        return;
      }
      navigator.clipboard
        .writeText(value)
        .then(() => setNotice('Path copied to clipboard'))
        .catch(unavailable);
    } catch (copyError) {
      unavailable();
    }
  };

  return { notice, notify: setNotice, dismiss: () => setNotice(''), copy };
}
