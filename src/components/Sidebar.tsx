import { Check, ChevronRight, FileText, Lock, Minus, Volume2 } from 'lucide-react';
import { formatDuration } from '../lib/chunk';
import type { CleanupOptions, CleanupStats } from '../lib/normalize';
import { plural } from '../lib/plural';
import type { SampleDocument } from '../lib/samples';

interface SidebarProps {
  title: string;
  words: number;
  seconds: number;
  stats: CleanupStats;
  options: CleanupOptions;
  voiceName: string;
  voiceLanguage: string;
  voiceLocal: boolean | null;
  hasVoices: boolean;
  onOpenVoice: () => void;
  onOpenCleanup: () => void;
  onSample: (sample: SampleDocument) => void;
  samples: SampleDocument[];
  onHowItWorks: () => void;
}

function FilterRow({ enabled, label }: { enabled: boolean; label: string }) {
  return (
    <li className={enabled ? 'is-on' : 'is-off'}>
      <span className="filter-row__mark" aria-hidden="true">
        {enabled ? <Check size={12} /> : <Minus size={12} />}
      </span>
      <span>{label}</span>
    </li>
  );
}

export function Sidebar({
  title,
  words,
  seconds,
  stats,
  options,
  voiceName,
  voiceLanguage,
  voiceLocal,
  hasVoices,
  onOpenVoice,
  onOpenCleanup,
  onSample,
  samples,
  onHowItWorks,
}: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Reading details">
      <div className="sidebar__document">
        <span className="sidebar__label">Now reading</span>
        <h2 className="sidebar__title">{title || 'Untitled paste'}</h2>
        <div className="sidebar__stats">
          <span>{plural(words, 'word')}</span>
          <span>{formatDuration(seconds)}</span>
        </div>
      </div>

      <button type="button" className="voice-card" onClick={onOpenVoice}>
        <span className="voice-card__icon" aria-hidden="true">
          <Volume2 size={17} />
        </span>
        <span className="voice-card__copy">
          <span className="voice-card__label">Voice</span>
          <span className="voice-card__name">{voiceName}</span>
          <span className="voice-card__meta">
            {voiceLanguage}
            {voiceLocal === true ? ' · on this device' : voiceLocal === false ? ' · cloud voice' : ''}
            {!hasVoices ? ' · loading voices' : ''}
          </span>
        </span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>

      <section className="sidebar__section">
        <div className="sidebar__section-head">
          <h3>Text filter</h3>
          <button type="button" onClick={onOpenCleanup}>
            Edit
          </button>
        </div>
        <ul className="filter-list">
          <FilterRow enabled={options.readMath} label="Read math" />
          <FilterRow enabled={options.stripMarkdown} label="Strip markdown" />
          <FilterRow enabled={options.readCode} label={options.readCode ? 'Read code' : 'Skip code'} />
          <FilterRow enabled={options.readUrls} label={options.readUrls ? 'Read links' : 'Skip links'} />
          <FilterRow enabled={options.expandAbbreviations} label="Expand short forms" />
        </ul>
        <p className="sidebar__filter-note">
          {stats.math > 0 || stats.codeBlocks > 0 || stats.links > 0
            ? [
                stats.math > 0 ? `${plural(stats.math, 'equation')} converted` : '',
                stats.codeBlocks > 0
                  ? `${plural(stats.codeBlocks, 'code block')} skipped`
                  : '',
                stats.links > 0 ? `${plural(stats.links, 'link')} skipped` : '',
              ]
                .filter(Boolean)
                .join(' · ')
            : 'Nothing noisy found yet.'}
        </p>
      </section>

      <section className="sidebar__section sidebar__section--samples">
        <div className="sidebar__section-head">
          <h3>Samples</h3>
        </div>
        <div className="sidebar__samples">
          {samples.map((sample) => (
            <button
              type="button"
              key={sample.id}
              className="sidebar-sample"
              onClick={() => onSample(sample)}
            >
              <FileText size={14} aria-hidden="true" />
              <span>{sample.title}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="sidebar__footer">
        <span>
          <Lock size={13} aria-hidden="true" />
          No uploads, no accounts.
        </span>
        <button type="button" onClick={onHowItWorks}>
          How the cleaner works
        </button>
      </div>
    </aside>
  );
}
