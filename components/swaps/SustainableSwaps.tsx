import React from 'react';
import { Bookmark, Repeat2, Leaf, ArrowRight } from 'lucide-react';
import type { SwapItem } from '../types';
import { SectionHead, Pill, IconBox } from '../ui';

interface SustainableSwapsProps {
  swapItems: SwapItem[];
  savedSwaps: string[];
  swapTab: string;
  onTabChange: (tab: string) => void;
  onToggleSaveSwap: (id: string) => void;
}

export function SustainableSwaps({
  swapItems,
  savedSwaps,
  swapTab,
  onTabChange,
  onToggleSaveSwap,
}: SustainableSwapsProps) {
  const tabs = ['All swaps', 'Commute', 'Home', 'Energy', 'Waste', 'Saved'];

  const filtered = swapItems.filter((s) => {
    if (swapTab === 'All swaps') return true;
    if (swapTab === 'Saved') return savedSwaps.includes(s.id);
    return swapTab === s.category;
  });

  return (
    <>
      <SectionHead
        eyebrow="A LITTLE BETTER FOR THE AIR WE SHARE"
        title="Small swaps. Real possibilities."
        desc="Lower-emission habits that make sense for your budget and your day."
      >
        <span className="outline-chip">
          <Bookmark size={14} />
          {savedSwaps.length} saved locally
        </span>
      </SectionHead>

      <div className="swaps-banner">
        <IconBox icon={Repeat2} />
        <div>
          <h3>Start small. Keep what works.</h3>
          <p>
            No made-up carbon scores. Just honest explanations of where a change might help.
          </p>
        </div>
        <Leaf size={43} strokeWidth={1} />
      </div>

      <div className="tabs">
        {tabs.map((t) => (
          <button
            key={t}
            className={swapTab === t ? 'active' : ''}
            onClick={() => onTabChange(t)}
            type="button"
          >
            {t}
          </button>
        ))}
      </div>

      <div className="swaps-grid">
        {filtered.map((s) => (
          <article className="card swap-card" key={s.id}>
            <div className="tip-top">
              <IconBox icon={s.icon} />
              <Pill kind="neutral">{s.category}</Pill>
            </div>
            <h2>{s.title}</h2>
            <p>{s.desc}</p>
            <div className="why-swap">
              <span className="eyebrow">WHY IT MAY HELP</span>
              <p>{s.why}</p>
            </div>
            <div className="first-step">
              <strong>Your first step</strong>
              <p>{s.step}</p>
            </div>
            <div className="swap-bottom">
              <Pill>{s.cost}</Pill>
              <button
                className={`icon-btn ${savedSwaps.includes(s.id) ? 'is-saved' : ''}`}
                aria-label={`${savedSwaps.includes(s.id) ? 'Unsave ' : 'Save '}${s.title}`}
                onClick={() => onToggleSaveSwap(s.id)}
                type="button"
              >
                <Bookmark
                  size={19}
                  fill={savedSwaps.includes(s.id) ? 'currentColor' : 'none'}
                />
              </button>
            </div>
            <small className="caveat">
              Impact: qualitative. Benefits depend on your situation.
            </small>
          </article>
        ))}
      </div>

      {swapTab === 'Saved' && !savedSwaps.length && (
        <div className="card empty-state">
          <Bookmark size={38} />
          <h2>A little inspiration, kept for later.</h2>
          <p>Save a swap using its bookmark button. Your choices stay on this browser.</p>
          <button
            className="btn primary"
            onClick={() => onTabChange('All swaps')}
            type="button"
          >
            Explore swaps
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}
