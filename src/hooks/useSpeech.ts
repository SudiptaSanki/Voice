import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpeechChunk } from '../lib/chunk';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'error';

export interface SpeakSettings {
  voice: SpeechSynthesisVoice | null;
  rate: number;
  pitch: number;
  volume: number;
  lang: string;
}

const EMPTY_SETTINGS: SpeakSettings = {
  voice: null,
  rate: 1,
  pitch: 1,
  volume: 1,
  lang: 'en-US',
};

function speechErrorMessage(code: string): string {
  switch (code) {
    case 'not-allowed':
      return 'Your browser blocked speech. Press play again to allow it.';
    case 'voice-unavailable':
      return 'That voice is no longer available. Pick another one.';
    case 'audio-busy':
      return 'Another tab is using the speech engine. Close it and try again.';
    case 'network':
      return 'This voice needs a network connection. Try a local voice.';
    case 'synthesis-unavailable':
      return 'Speech synthesis is unavailable in this browser.';
    case 'language-unavailable':
      return 'This voice does not support the selected language.';
    default:
      return 'The voice stopped unexpectedly. Try again.';
  }
}

export function useSpeech() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [chunkIndex, setChunkIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [boundarySeen, setBoundarySeen] = useState(false);

  const statusRef = useRef<PlaybackStatus>('idle');
  const chunkIndexRef = useRef(0);
  const chunksRef = useRef<SpeechChunk[]>([]);
  const settingsRef = useRef<SpeakSettings>(EMPTY_SETTINGS);
  const runRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const speakIndexRef = useRef<(index: number, run: number) => void>(() => {});

  const updateStatus = useCallback((next: PlaybackStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const updateChunk = useCallback((next: number) => {
    chunkIndexRef.current = next;
    setChunkIndex(next);
  }, []);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const speakIndex = useCallback(
    (index: number, run: number) => {
      if (!supported) return;
      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        const last = Math.max(0, chunks.length - 1);
        updateStatus('idle');
        setFinished(true);
        updateChunk(last);
        setCharIndex(chunks[last]?.text.length ?? 0);
        return;
      }

      const settings = settingsRef.current;
      const utterance = new SpeechSynthesisUtterance(chunks[index].text);
      if (settings.voice) utterance.voice = settings.voice;
      utterance.lang = settings.voice?.lang || settings.lang || 'en-US';
      utterance.rate = settings.rate;
      utterance.pitch = settings.pitch;
      utterance.volume = settings.volume;

      utterance.onstart = () => {
        if (run !== runRef.current) return;
        updateStatus('playing');
        updateChunk(index);
        setBoundarySeen(false);
        setCharIndex(0);
      };

      utterance.onboundary = (event) => {
        if (run !== runRef.current) return;
        if (event.charIndex >= 0) {
          setBoundarySeen(true);
          setCharIndex(event.charIndex);
        }
      };

      utterance.onend = () => {
        if (run !== runRef.current) return;
        speakIndexRef.current(index + 1, run);
      };

      utterance.onerror = (event) => {
        if (run !== runRef.current) return;
        const code = String(event.error);
        if (code === 'interrupted' || code === 'canceled') return;
        setError(speechErrorMessage(code));
        updateStatus('error');
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        setError('This browser could not start the voice. Try another voice.');
        updateStatus('error');
      }
    },
    [supported, updateChunk, updateStatus],
  );

  useEffect(() => {
    speakIndexRef.current = speakIndex;
  }, [speakIndex]);

  const startAt = useCallback(
    (index: number) => {
      if (!supported) {
        setError('This browser does not support the Web Speech API. Try Chrome, Edge, or Safari.');
        updateStatus('error');
        return;
      }
      const chunks = chunksRef.current;
      if (chunks.length === 0) return;

      const clamped = Math.max(0, Math.min(chunks.length - 1, index));
      const run = runRef.current + 1;
      runRef.current = run;
      clearTimer();
      window.speechSynthesis.cancel();
      setError(null);
      setFinished(false);
      setBoundarySeen(false);
      setCharIndex(0);
      updateChunk(clamped);
      updateStatus('playing');

      // A short gap after cancel() keeps Chrome from swallowing the first word.
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (run === runRef.current) speakIndexRef.current(clamped, run);
      }, 70);
    },
    [clearTimer, supported, updateChunk, updateStatus],
  );

  const play = useCallback(
    (chunks: SpeechChunk[], startIndex: number, settings: SpeakSettings) => {
      chunksRef.current = chunks;
      settingsRef.current = settings;
      startAt(startIndex);
    },
    [startAt],
  );

  const pause = useCallback(() => {
    if (!supported || statusRef.current !== 'playing') return;
    window.speechSynthesis.pause();
    updateStatus('paused');
  }, [supported, updateStatus]);

  const resume = useCallback(() => {
    if (!supported || statusRef.current !== 'paused') return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      updateStatus('playing');
    } else {
      startAt(chunkIndexRef.current);
    }
  }, [startAt, supported, updateStatus]);

  const stop = useCallback(() => {
    runRef.current += 1;
    clearTimer();
    if (supported) window.speechSynthesis.cancel();
    setError(null);
    setFinished(false);
    setBoundarySeen(false);
    setCharIndex(0);
    updateChunk(0);
    updateStatus('idle');
  }, [clearTimer, supported, updateChunk, updateStatus]);

  /**
   * Cancel the current utterance but keep the passage position, so a voice
   * preview or a temporary interruption can resume where the reader stopped.
   */
  const halt = useCallback(() => {
    runRef.current += 1;
    clearTimer();
    if (supported) window.speechSynthesis.cancel();
    setError(null);
    setBoundarySeen(false);
    updateStatus('idle');
  }, [clearTimer, supported, updateStatus]);

  /**
   * Settings apply to the next utterance. This lets a rate or voice change take
   * effect without chopping the sentence that is already being spoken.
   */
  const updateSettings = useCallback((next: SpeakSettings) => {
    settingsRef.current = next;
  }, []);

  const jumpTo = useCallback(
    (index: number) => {
      if (chunksRef.current.length === 0) return;
      startAt(index);
    },
    [startAt],
  );

  const dismissError = useCallback(() => {
    setError(null);
    if (statusRef.current === 'error') updateStatus('idle');
  }, [updateStatus]);

  useEffect(() => {
    return () => {
      runRef.current += 1;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return {
    supported,
    status,
    chunkIndex,
    charIndex,
    error,
    finished,
    boundarySeen,
    play,
    pause,
    resume,
    stop,
    halt,
    jumpTo,
    updateSettings,
    dismissError,
  };
}
