import { useEffect, useMemo, useState } from 'react';

const languageNames =
  typeof Intl !== 'undefined' && 'DisplayNames' in Intl
    ? new Intl.DisplayNames(['en'], { type: 'language' })
    : null;

export function languageName(lang: string): string {
  const base = lang.split('-')[0];
  try {
    const name = languageNames?.of(base);
    if (name) return name.charAt(0).toUpperCase() + name.slice(1);
  } catch {
    // Fall through to the tag.
  }
  return base.toUpperCase();
}

export function shortVoiceName(name: string): string {
  return name
    .replace(/^Microsoft\s+/i, '')
    .replace(/^Google\s+/i, '')
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pickDefaultVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const english = voices.filter((voice) => voice.lang.toLowerCase().startsWith('en'));
  return (
    english.find((voice) => voice.default && voice.localService) ??
    english.find((voice) => voice.localService && voice.lang.toLowerCase() === 'en-us') ??
    english.find((voice) => voice.localService) ??
    english.find((voice) => voice.default) ??
    english[0] ??
    voices[0]
  );
}

export function useVoices() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;

    const synth = window.speechSynthesis;
    const timers: number[] = [];
    const load = () => {
      const next = synth.getVoices();
      if (next.length > 0) setVoices(next);
    };

    load();
    synth.addEventListener?.('voiceschanged', load);
    timers.push(window.setTimeout(load, 350));
    timers.push(window.setTimeout(load, 1200));

    return () => {
      synth.removeEventListener?.('voiceschanged', load);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [supported]);

  const sorted = useMemo(
    () =>
      [...voices].sort((a, b) => {
        const language = a.lang.localeCompare(b.lang);
        return language !== 0 ? language : a.name.localeCompare(b.name);
      }),
    [voices],
  );

  return { supported, voices: sorted };
}
