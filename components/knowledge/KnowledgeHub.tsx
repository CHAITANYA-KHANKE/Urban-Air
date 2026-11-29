import React from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import type { KnowledgeArticle } from '../types';
import { SectionHead } from '../ui';

interface KnowledgeHubProps {
  articles: KnowledgeArticle[];
  onSelectArticle: (index: number) => void;
}

export function KnowledgeHub({ articles, onSelectArticle }: KnowledgeHubProps) {
  return (
    <>
      <SectionHead
        eyebrow="A LITTLE UNDERSTANDING, A LOT MORE CLARITY"
        title="Get to know the air you share."
        desc="Short, practical explainers. No jargon. No miracle cures."
      />
      <div className="knowledge-grid">
        {articles.map((k, i) => (
          <button
            className="card knowledge-card"
            onClick={() => onSelectArticle(i)}
            key={k.title}
            type="button"
          >
            <div className={`knowledge-art art-${i}`}>
              <k.icon size={73} strokeWidth={1} />
              <span className="art-circle" />
            </div>
            <div>
              <span className="eyebrow">{k.tag}</span>
              <h2>{k.title}</h2>
              <p>{k.text.split('\n')[0].slice(0, 130)}…</p>
              <span className="text-link">
                Read the guide
                <ArrowUpRight size={15} />
              </span>
            </div>
          </button>
        ))}
      </div>
      <div className="info-strip">
        <BookOpen size={17} />
        <span>
          Educational summaries with links to authoritative background reading. Not a substitute for
          local public-health advisories.
        </span>
      </div>
    </>
  );
}
