import React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Bookmark,
  Trash2,
  ChevronDown,
  Info,
  ArrowRight,
} from 'lucide-react';
import type { SavedRoutine } from '../types';
import { formatDate } from '../utils';
import { SectionHead, IconBox } from '../ui';

interface SavedProgressProps {
  saved: SavedRoutine[];
  done: string[];
  savedSwaps: string[];
  timezone: string;
  onClearSaved: () => void;
  onDeleteRoutine: (id: number) => void;
  onNavigate: (path: string) => void;
}

export function SavedProgress({
  saved,
  done,
  savedSwaps,
  timezone,
  onClearSaved,
  onDeleteRoutine,
  onNavigate,
}: SavedProgressProps) {
  const dateLabel = (d: string, opts?: Intl.DateTimeFormatOptions) =>
    formatDate(d, opts, timezone);

  return (
    <>
      <SectionHead
        eyebrow="YOUR SMALL STEPS, ALL TOGETHER"
        title="A little progress to come back to."
        desc="Routines and choices saved on this browser only. Not synced or backed up."
      />
      <div className="history-stats">
        <div className="card">
          <CalendarDays />
          <strong>{saved.length}</strong>
          <span>saved routines</span>
        </div>
        <div className="card">
          <CheckCircle2 />
          <strong>{done.length}</strong>
          <span>actions checked off</span>
        </div>
        <div className="card">
          <Bookmark />
          <strong>{savedSwaps.length}</strong>
          <span>swaps to try</span>
        </div>
      </div>

      <div className="section-title">
        <h2>Your saved routines</h2>
        {saved.length > 0 && (
          <button className="text-link" onClick={onClearSaved} type="button">
            <Trash2 size={14} />
            Clear routines
          </button>
        )}
      </div>

      {saved.length ? (
        saved.map((s) => (
          <details className="card saved-routine" key={s.id}>
            <summary>
              <IconBox icon={CalendarDays} />
              <span>
                <strong>A thoughtful day in {s.city}</strong>
                <small>
                  {dateLabel(s.date, {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}{' '}
                  · {s.actions.length} actions
                </small>
              </span>
              <ChevronDown size={18} />
            </summary>
            <div className="saved-content">
              {s.planContext && (
                <div className="info-strip">
                  <Info size={14} />
                  <span>
                    {s.planContext}
                    {s.planGeneratedAt && (
                      <small className="plan-provenance">
                        Generated{' '}
                        {dateLabel(s.planGeneratedAt, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </small>
                    )}
                  </span>
                </div>
              )}
              {s.actions.map((a) => (
                <div key={a.id}>
                  <span className="eyebrow">{a.time}</span>
                  <h3>{a.title}</h3>
                  <p>{a.instruction}</p>
                </div>
              ))}
              <button
                className="text-link danger"
                onClick={() => onDeleteRoutine(s.id)}
                type="button"
              >
                <Trash2 size={14} />
                Delete this routine
              </button>
            </div>
          </details>
        ))
      ) : (
        <div className="card empty-state">
          <CalendarDays size={40} />
          <h2>Your next small step starts here.</h2>
          <p>Build a routine and save it locally to find it here later.</p>
          <button
            className="btn primary"
            onClick={() => onNavigate('/app/routine')}
            type="button"
          >
            Create a daily routine
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}
