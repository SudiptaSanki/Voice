import {
  type CSSProperties,
  type DragEvent,
  type KeyboardEvent,
  type RefObject,
  Fragment,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import {
  BookOpen,
  ClipboardPaste,
  Code2,
  FileText,
  Lock,
  Sigma,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { PlaybackStatus } from '../hooks/useSpeech';
import type { SpeechChunk } from '../lib/chunk';
import { formatDuration } from '../lib/chunk';
import type { CleanupStats } from '../lib/normalize';
import { plural } from '../lib/plural';
import type { SampleDocument } from '../lib/samples';
import type { HighlightColor, HighlightMode, ReadingFont, ViewMode } from '../types';

interface ReaderProps {
  view: ViewMode;
  text: string;
  onChange: (value: string) => void;
  cleanedText: string;
  chunks: SpeechChunk[];
  stats: CleanupStats;
  wordCount: number;
  totalSeconds: number;
  title: string;
  status: PlaybackStatus;
  chunkIndex: number;
  charIndex: number;
  hasBoundary: boolean;
  highlightMode: HighlightMode;
  highlightColor: HighlightColor;
  fontSize: number;
  readingFont: ReadingFont;
  onReadFrom: (index: number) => void;
  onEnableCode: () => void;
  onEnableMath: () => void;
  onSample: (sample: SampleDocument) => void;
  samples: SampleDocument[];
  onUpload: () => void;
  onPaste: () => void;
  dragActive: boolean;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  onDragEnter: (event: DragEvent<HTMLDivElement>) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

function ChunkText({
  chunk,
  active,
  charIndex,
  wordHighlight,
  hasBoundary,
}: {
  chunk: SpeechChunk;
  active: boolean;
  charIndex: number;
  wordHighlight: boolean;
  hasBoundary: boolean;
}) {
  if (!active || !wordHighlight || !hasBoundary) return <>{chunk.text}</>;

  const tokens = chunk.text.split(/(\s+)/);
  let cursor = 0;
  return (
    <>
      {tokens.map((token, index) => {
        const start = cursor;
        cursor += token.length;
        const isWord = /\S/.test(token);
        const isCurrent = isWord && charIndex >= start && charIndex < cursor;
        return isCurrent ? (
          <mark className="word-highlight" key={`${index}-${token}`}>
            {token}
          </mark>
        ) : (
          <Fragment key={`${index}-${token}`}>{token}</Fragment>
        );
      })}
    </>
  );
}

export function Reader({
  view,
  text,
  onChange,
  cleanedText,
  chunks,
  stats,
  wordCount,
  totalSeconds,
  title,
  status,
  chunkIndex,
  charIndex,
  hasBoundary,
  highlightMode,
  highlightColor,
  fontSize,
  readingFont,
  onReadFrom,
  onEnableCode,
  onEnableMath,
  onSample,
  samples,
  onUpload,
  onPaste,
  dragActive,
  onDrop,
  onDragOver,
  onDragLeave,
  onDragEnter,
  textareaRef,
}: ReaderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const active = status === 'playing' || status === 'paused';
  const sentenceHighlight = highlightMode === 'sentence-word' || highlightMode === 'sentence';
  const wordHighlight = highlightMode === 'sentence-word' || highlightMode === 'word';
  const isEmpty = text.trim().length === 0;
  const cleanedEmpty = cleanedText.trim().length === 0;

  const paragraphBreaks = useMemo(() => {
    const breaks = new Map<number, 'line' | 'block'>();
    for (let index = 0; index < chunks.length - 1; index += 1) {
      const gap = cleanedText.slice(chunks[index].end, chunks[index + 1].start);
      if (gap.includes('\n\n')) breaks.set(index, 'block');
      else if (gap.includes('\n')) breaks.set(index, 'line');
    }
    return breaks;
  }, [chunks, cleanedText]);

  useEffect(() => {
    if (view !== 'edit') return;
    const element = textareaRef.current;
    if (!element) return;

    const fit = () => {
      element.style.height = 'auto';
      element.style.height = `${Math.max(380, element.scrollHeight)}px`;
    };

    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [fontSize, text, textareaRef, view]);

  useEffect(() => {
    if (status !== 'playing') return;
    const container = scrollRef.current;
    if (!container) return;
    const element = container.querySelector<HTMLElement>(`[data-chunk="${chunkIndex}"]`);
    if (!element) return;

    const containerRect = container.getBoundingClientRect();
    const elementRect = element.getBoundingClientRect();
    const outside =
      elementRect.top < containerRect.top + 90 || elementRect.bottom > containerRect.bottom - 60;
    if (!outside) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({
      block: 'center',
      inline: 'nearest',
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [chunkIndex, status]);

  const handleChunkKey = (event: KeyboardEvent<HTMLSpanElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onReadFrom(index);
    }
  };

  return (
    <section className="reader" aria-label="Reader">
      <div
        className="reader__scroll"
        ref={scrollRef}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDragEnter={onDragEnter}
      >
        <article
          className={`paper ${view === 'read' ? 'paper--reading' : ''}`}
          style={
            {
              '--reader-size': `${fontSize}px`,
            } as CSSProperties
          }
          data-highlight={highlightColor}
          data-font={readingFont}
        >
          <header className="paper__header">
            <div className="paper__heading">
              <span className="paper__kicker">Now reading</span>
              <h2 className="paper__title">{title || 'Untitled paste'}</h2>
            </div>
            <div className="paper__meta" aria-label="Document statistics">
              <span>{plural(wordCount, 'word')}</span>
              <span>{formatDuration(totalSeconds)}</span>
            </div>
          </header>

          {view === 'edit' ? (
            <div className="editor">
              <textarea
                ref={textareaRef}
                className="editor__textarea"
                value={text}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Paste an essay, a paper, or a page. LaTeX and markdown are welcome — they will be cleaned before they are spoken."
                spellCheck
                aria-label="Text to read aloud"
              />

              {isEmpty ? (
                <div className="empty-state">
                  <div className="empty-state__heading">
                    <span className="empty-state__icon" aria-hidden="true">
                      <BookOpen size={20} />
                    </span>
                    <div>
                      <h3>Start with something dense.</h3>
                      <p>
                        Drop a file, paste from the clipboard, or borrow one of these samples. Every
                        sample shows a different cleanup rule at work.
                      </p>
                    </div>
                  </div>

                  <div className="empty-state__actions">
                    <button type="button" className="soft-button" onClick={onPaste}>
                      <ClipboardPaste size={16} />
                      Paste from clipboard
                    </button>
                    <button type="button" className="soft-button" onClick={onUpload}>
                      <Upload size={16} />
                      Upload a document
                    </button>
                  </div>

                  <div className="sample-grid">
                    {samples.map((sample) => (
                      <button
                        type="button"
                        className="sample-card"
                        key={sample.id}
                        onClick={() => onSample(sample)}
                      >
                        <FileText size={16} aria-hidden="true" />
                        <span className="sample-card__title">{sample.title}</span>
                        <span className="sample-card__blurb">{sample.blurb}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {!isEmpty ? (
                <div className="cleaned-note">
                  <span className="cleaned-note__badge">
                    <Sparkles size={13} aria-hidden="true" />
                    Cleaned for speech
                  </span>
                  <span>{plural(wordCount, 'word')}</span>
                  <span>{formatDuration(totalSeconds)}</span>
                  {stats.math > 0 ? <span>{plural(stats.math, 'equation')} read</span> : null}
                  {stats.codeBlocks > 0 ? (
                    <span>{plural(stats.codeBlocks, 'code block')} skipped</span>
                  ) : null}
                  {stats.links > 0 ? <span>{plural(stats.links, 'link')} skipped</span> : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="read-view">
              {cleanedEmpty ? (
                <div className="read-empty">
                  <span className="read-empty__icon" aria-hidden="true">
                    <Sigma size={22} />
                  </span>
                  <h3>There is nothing left to say.</h3>
                  <p>
                    The cleanup rules removed every line. If the page was mostly code or equations,
                    turn one of those rules back on.
                  </p>
                  <div className="read-empty__actions">
                    <button type="button" className="soft-button" onClick={onEnableMath}>
                      <Sigma size={16} />
                      Read math
                    </button>
                    <button type="button" className="soft-button" onClick={onEnableCode}>
                      <Code2 size={16} />
                      Read code
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="read-status">
                    <span className="cleaned-note__badge">
                      <Sparkles size={13} aria-hidden="true" />
                      Cleaned for speech
                    </span>
                    <span>
                      {plural(chunks.length, 'passage')}
                      {stats.math > 0 ? ` · ${plural(stats.math, 'equation')} read` : ''}
                      {stats.codeBlocks > 0
                        ? ` · ${plural(stats.codeBlocks, 'code block')} skipped`
                        : ''}
                    </span>
                  </div>

                  <div className="prose" aria-live="off">
                    {chunks.map((chunk, index) => {
                      const isActive = active && index === chunkIndex;
                      const lineBreak = paragraphBreaks.get(index);
                      return (
                        <Fragment key={chunk.id}>
                          <span
                            className={`chunk ${isActive && sentenceHighlight ? 'is-active' : ''}`}
                            data-chunk={index}
                            role="button"
                            tabIndex={0}
                            title="Start reading from here"
                            aria-label={`Read from here: ${chunk.text}`}
                            onClick={() => onReadFrom(index)}
                            onKeyDown={(event) => handleChunkKey(event, index)}
                          >
                            <ChunkText
                              chunk={chunk}
                              active={isActive}
                              charIndex={charIndex}
                              wordHighlight={wordHighlight}
                              hasBoundary={hasBoundary}
                            />
                          </span>
                          {lineBreak === 'block' ? (
                            <>
                              <br />
                              <br />
                            </>
                          ) : lineBreak === 'line' ? (
                            <br />
                          ) : (
                            ' '
                          )}
                        </Fragment>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          <footer className="paper__footer">
            <span>
              <Lock size={13} aria-hidden="true" />
              Your text stays in this tab
            </span>
            <span className="paper__footer-filter">
              Math {stats.math > 0 ? 'converted' : 'ready'} · Markdown stripped · Code skipped
            </span>
          </footer>
        </article>
      </div>

      {dragActive ? (
        <div className="drop-overlay" aria-hidden="true">
          <div className="drop-overlay__inner">
            <Upload size={26} />
            <strong>Drop it here</strong>
            <span>PDF, TXT, Markdown, LaTeX, HTML, CSV, or JSON</span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
