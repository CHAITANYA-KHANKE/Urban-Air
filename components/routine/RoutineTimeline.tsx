import React from 'react';
import {
  CalendarDays,
  MapPin,
  Sparkles,
  Loader2,
  Info,
  Leaf,
  Check,
  Bookmark,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import type { City, Preferences, GeneratedRoutine } from '../types';
import type { RoutineAction } from '../../lib/routine';
import { formatDate } from '../utils';
import { SectionHead, Pill, IconBox } from '../ui';

interface RoutineTimelineProps {
  city: City;
  prefs: Preferences;
  activePlan: GeneratedRoutine | null;
  routine: RoutineAction[];
  generating: boolean;
  done: string[];
  routineTab: string;
  onTabChange: (tab: string) => void;
  onGenerate: () => void;
  onToggleDone: (id: string) => void;
  onSave: () => void;
  onResetDone: () => void;
  onOpenModal: (modal: string) => void;
}

export function RoutineTimeline({
  city,
  prefs,
  activePlan,
  routine,
  generating,
  done,
  routineTab,
  onTabChange,
  onGenerate,
  onToggleDone,
  onSave,
  onResetDone,
  onOpenModal,
}: RoutineTimelineProps) {
  const dateLabel = (d: string, opts?: Intl.DateTimeFormatOptions) =>
    formatDate(d, opts, city.timezone || 'Asia/Kolkata');

  return (
    <>
      <SectionHead
        eyebrow="A LITTLE STRUCTURE, A LITTLE LESS GUESSWORK"
        title="Your day. A little more intentional."
        desc="Practical steps around your schedule, not a whole new lifestyle."
      >
        <button
          className="btn outline"
          onClick={() => onOpenModal('preferences')}
          type="button"
        >
          <SlidersHorizontal size={16} />
          Edit preferences
        </button>
      </SectionHead>

      <div className="routine-layout">
        <div>
          <div className="card routine-context">
            <div>
              <IconBox icon={CalendarDays} />
              <div>
                <h2>A plan that fits your life</h2>
                <p>
                  <MapPin size={13} />
                  {city.name} <span>·</span> {prefs.commute} <span>·</span> {prefs.budget}
                </p>
              </div>
            </div>
            <button
              className="btn primary"
              disabled={generating}
              onClick={onGenerate}
              type="button"
            >
              {generating ? (
                <Loader2 className="spinning" size={16} />
              ) : (
                <Sparkles size={16} />
              )}{' '}
              {activePlan ? 'Refresh my routine' : 'Build my routine'}
            </button>
          </div>

          <div className="info-strip">
            <Info size={16} />
            <span>
              {activePlan?.context ||
                'Preference-based educational preview. Build your routine to use generative AI when a server key is configured. No live AQI assumptions are made.'}
              {activePlan?.generatedAt && (
                <small className="plan-provenance">
                  Generated{' '}
                  {dateLabel(activePlan.generatedAt, {
                    day: 'numeric',
                    month: 'short',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}{' '}
                  · {city.timezone || 'Asia/Kolkata'}
                  {activePlan?.dataContext?.source ? ` · ${activePlan.dataContext.source}` : ''}
                  {activePlan?.dataContext?.validAt
                    ? ` · Air context valid ${dateLabel(activePlan.dataContext.validAt, {
                        day: 'numeric',
                        month: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}`
                    : ''}
                </small>
              )}
            </span>
          </div>

          <div className="tabs">
            {['All day', 'Morning', 'Daytime', 'Evening'].map((t) => (
              <button
                key={t}
                className={routineTab === t ? 'active' : ''}
                onClick={() => onTabChange(t)}
                type="button"
              >
                {t}
              </button>
            ))}
          </div>

          <div className="timeline">
            {routine
              .filter((r) => routineTab === 'All day' || r.time === routineTab)
              .map((r) => (
                <article
                  className={`card routine-action ${done.includes(r.id) ? 'completed' : ''}`}
                  key={r.id}
                >
                  <div className="timeline-time">
                    <CalendarDays size={19} />
                    <span>{r.time}</span>
                    <small>{r.clock}</small>
                  </div>
                  <div className="action-body">
                    <div className="action-title">
                      <div>
                        <h3>{r.title}</h3>
                        {r.title_hi && (
                          <div style={{ fontSize: '12px', color: '#56715b', marginTop: '2px', fontWeight: 500 }}>
                            {r.title_hi}
                          </div>
                        )}
                      </div>
                      <button
                        className={`check-action ${done.includes(r.id) ? 'checked' : ''}`}
                        aria-label={`${done.includes(r.id) ? 'Undo completion: ' : 'Complete: '}${r.title}`}
                        onClick={() => onToggleDone(r.id)}
                        type="button"
                      >
                        {done.includes(r.id) && <Check size={16} />}
                      </button>
                    </div>
                    <p>{r.instruction}</p>
                    {r.instruction_hi && (
                      <p style={{ fontSize: '12px', color: '#687864', fontStyle: 'italic', marginTop: '4px' }}>
                        {r.instruction_hi}
                      </p>
                    )}
                    <div className="why">
                      <Leaf size={14} />
                      <span>
                        <strong>Why it helps:</strong> {r.reason}
                      </span>
                    </div>
                    {r.estimatedImpact && (
                      <div style={{ margin: '8px 0 4px', fontSize: '11px', color: '#275236', background: '#edf5ee', padding: '5px 10px', borderRadius: '5px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <strong>Estimated Exposure Reduction:</strong> {r.estimatedImpact}
                      </div>
                    )}
                    <div className="action-tags">
                      <Pill>{r.cost}</Pill>
                      <span>{r.effort} effort</span>
                    </div>
                    <small className="caveat">{r.caveat}</small>
                  </div>
                </article>
              ))}
          </div>

          <button className="btn primary" onClick={onSave} type="button">
            <Bookmark size={16} />
            Save this routine locally
          </button>
        </div>

        <aside>
          <section className="card progress-card">
            <div className="eyebrow">PROGRESS, NOT PERFECTION</div>
            <div
              className="progress-ring"
              style={{
                background: `conic-gradient(#397058 ${
                  (done.filter((x) => routine.some((r) => r.id === x)).length / 4) * 360
                }deg,#edf0e9 0)`,
              }}
            >
              <div>
                <strong>
                  {done.filter((x) => routine.some((r) => r.id === x)).length}
                  <small>/4</small>
                </strong>
                <span>steps complete</span>
              </div>
            </div>
            <h3>Every thoughtful choice counts.</h3>
            <p>
              Today’s checkmarks stay in this browser and reset on a new day in the selected
              location’s timezone. They are not a health or pollution score.
            </p>
            <button className="text-link" onClick={onResetDone} type="button">
              Reset checkmarks <RefreshCw size={13} />
            </button>
          </section>

          <section className="side-note">
            <Leaf size={26} />
            <h3>Start with what’s doable.</h3>
            <p>
              You don’t need expensive equipment or a perfect schedule to make a useful change.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
