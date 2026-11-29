import React from 'react';
import { ShieldCheck, Check, Trash2 } from 'lucide-react';
import type { Preferences } from '../types';
import { SectionHead } from '../ui';

interface UserProfileProps {
  prefs: Preferences;
  onUpdatePrefs: (prefs: Preferences) => void;
  onDone: () => void;
  onClearData: () => void;
}

export function PreferencesForm({
  prefs,
  onUpdatePrefs,
  onDone,
}: {
  prefs: Preferences;
  onUpdatePrefs: (prefs: Preferences) => void;
  onDone: () => void;
}) {
  return (
    <>
      <div className="form-grid">
        <label>
          What should we call you?{' '}
          <input
            value={prefs.name}
            maxLength={40}
            placeholder="Your first name (optional)"
            onChange={(e) => onUpdatePrefs({ ...prefs, name: e.target.value })}
          />
        </label>
        <label>
          Usual start to your day
          <input
            type="time"
            value={prefs.start}
            onChange={(e) => onUpdatePrefs({ ...prefs, start: e.target.value })}
          />
        </label>
        <label>
          Typical commute
          <select
            value={prefs.commute}
            onChange={(e) =>
              onUpdatePrefs({
                ...prefs,
                commute: e.target.value as Preferences['commute'],
              })
            }
          >
            {(
              ['Public transport', 'Car', 'Walking', 'Cycling', 'Work from home'] as const
            ).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label>
          Budget preference
          <select
            value={prefs.budget}
            onChange={(e) =>
              onUpdatePrefs({
                ...prefs,
                budget: e.target.value as Preferences['budget'],
              })
            }
          >
            {(['No-cost first', 'Low-cost options', 'Flexible'] as const).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <label className="span-two">
          Household context (optional)
          <select
            value={prefs.household}
            onChange={(e) =>
              onUpdatePrefs({
                ...prefs,
                household: e.target.value as Preferences['household'],
              })
            }
          >
            {(
              [
                'General household',
                'Household with children',
                'Household with older adults',
                'Prefer not to say',
              ] as const
            ).map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="info-strip">
        <ShieldCheck size={16} />
        <span>
          Preferences are saved only on this browser. No precise address or medical details are needed.
        </span>
      </div>

      <button className="btn primary" onClick={onDone} type="button">
        <Check size={16} />
        Done
      </button>
    </>
  );
}

export function UserProfile({
  prefs,
  onUpdatePrefs,
  onDone,
  onClearData,
}: UserProfileProps) {
  return (
    <>
      <SectionHead
        eyebrow="A LITTLE PERSONAL, NEVER INTRUSIVE"
        title="Make a little room for you."
        desc="Share only what helps. Your preferences stay on this browser."
      />
      <section className="card profile-form">
        <h2>Your everyday preferences</h2>
        <p className="muted-text">All fields are optional. Changes save locally as you go.</p>
        <PreferencesForm prefs={prefs} onUpdatePrefs={onUpdatePrefs} onDone={onDone} />
      </section>

      <section className="card privacy-card">
        <ShieldCheck size={25} />
        <div>
          <h2>You’re in control.</h2>
          <p>
            This guest app stores non-sensitive preferences, routines, and checkmarks in local storage.
            Conversations stay in memory and clear when the page reloads. Nothing is synced or backed
            up. Account services are not configured in this deployment.
          </p>
          <button className="btn outline danger" onClick={onClearData} type="button">
            <Trash2 size={15} />
            Clear my browser data
          </button>
        </div>
      </section>
    </>
  );
}
