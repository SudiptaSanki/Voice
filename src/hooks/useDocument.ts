import { useEffect, useState } from 'react';
import { samples } from '../lib/samples';

const DOCUMENT_KEY = 'voice.document.v1';
const welcome = samples[0];

interface StoredDocument {
  text: string;
  sourceTitle: string;
}

function loadDocument(): StoredDocument {
  try {
    const raw = window.sessionStorage.getItem(DOCUMENT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredDocument>;
      return {
        text: typeof parsed.text === 'string' ? parsed.text : '',
        sourceTitle: typeof parsed.sourceTitle === 'string' ? parsed.sourceTitle : '',
      };
    }
  } catch {
    // A blocked session store simply means no restoration.
  }
  return { text: welcome.text, sourceTitle: '' };
}

/**
 * The document lives in sessionStorage, not localStorage. It survives a reload
 * in this tab, then disappears when the tab closes.
 */
export function useDocument() {
  const [initial] = useState(loadDocument);
  const [text, setText] = useState(initial.text);
  const [sourceTitle, setSourceTitle] = useState(initial.sourceTitle);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(DOCUMENT_KEY, JSON.stringify({ text, sourceTitle }));
    } catch {
      // Large documents or private windows can hit the quota. Keep working.
    }
  }, [text, sourceTitle]);

  return { text, setText, sourceTitle, setSourceTitle };
}
