import React from 'react';
import {
  Utensils,
  Flame,
  Wind,
  ShieldCheck,
  Check,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Leaf,
  AlertCircle,
  House,
} from 'lucide-react';
import { SectionHead, Pill, IconBox } from '../ui';

export type IndoorState = {
  cooking: 'Exhaust to outdoors' | 'Window only' | 'No exhaust' | 'Not sure';
  smoke: 'No' | 'Sometimes' | 'Often' | 'Not sure';
  dust: 'Rarely' | 'Sometimes' | 'Often' | 'Not sure';
  filter: 'Yes' | 'No' | 'Not sure';
};

interface IndoorCoachProps {
  indoor: IndoorState;
  assessed: boolean;
  onUpdateField: <K extends keyof IndoorState>(key: K, value: IndoorState[K]) => void;
  onAssess: (assessed: boolean) => void;
}

export function IndoorCoach({
  indoor,
  assessed,
  onUpdateField,
  onAssess,
}: IndoorCoachProps) {
  const questions = [
    {
      key: 'cooking' as const,
      icon: Utensils,
      label: 'How is your kitchen ventilated?',
      opts: ['Exhaust to outdoors', 'Window only', 'No exhaust', 'Not sure'] as const,
    },
    {
      key: 'smoke' as const,
      icon: Flame,
      label: 'Any indoor smoke, incense, or candles?',
      opts: ['No', 'Sometimes', 'Often', 'Not sure'] as const,
    },
    {
      key: 'dust' as const,
      icon: Wind,
      label: 'Does dust build up on surfaces?',
      opts: ['Rarely', 'Sometimes', 'Often', 'Not sure'] as const,
    },
    {
      key: 'filter' as const,
      icon: ShieldCheck,
      label: 'Do you use a mechanical HEPA air cleaner?',
      opts: ['Yes', 'No', 'Not sure'] as const,
    },
  ];

  const results = [
    {
      title: 'Do now',
      icon: CheckCircle2,
      kind: 'green' as const,
      items: [
        indoor.smoke === 'No'
          ? 'Keep your home smoke-free. Avoid adding incense or candles.'
          : 'Reduce indoor incense, candles, and tobacco smoke; remove the source rather than masking it.',
        indoor.cooking === 'Exhaust to outdoors'
          ? 'Run your outdoor-venting exhaust during cooking.'
          : 'Use outdoor-venting kitchen exhaust if available. Never block required combustion ventilation.',
      ],
    },
    {
      title: 'Improve when possible',
      icon: Leaf,
      kind: 'sand' as const,
      items: [
        indoor.dust === 'Rarely'
          ? 'Keep up a gentle damp-dusting routine.'
          : 'Damp-dust and damp-mop instead of dry sweeping to avoid stirring up dust.',
        indoor.filter === 'Yes'
          ? 'Maintain and replace filters as the manufacturer recommends.'
          : 'If budget allows, consider a properly sized mechanical HEPA air cleaner; avoid ozone-producing devices.',
      ],
    },
    {
      title: 'Avoid',
      icon: AlertCircle,
      kind: 'blue' as const,
      items: [
        'Do not seal off ventilation needed for fuel-burning appliances.',
        'Plants and fragrances do not substitute for source control or effective filtration.',
      ],
    },
  ];

  return (
    <>
      <SectionHead
        eyebrow="FEEL MORE AT HOME WITH YOUR AIR"
        title="Good air starts at the source."
        desc="A quick check-in with your space. No sensors or expensive equipment required."
      />
      <div className="indoor-layout">
        <section className="card assessment">
          <div className="card-heading">
            <h2>Tell us about your space</h2>
            <Pill>2-minute check-in</Pill>
          </div>
          <p className="muted-text">Answer what you know. “Not sure” is always okay.</p>

          {questions.map((q) => (
            <fieldset key={q.key}>
              <legend>
                <q.icon size={17} />
                {q.label}
              </legend>
              <div className="option-grid">
                {q.opts.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={indoor[q.key] === o ? 'selected' : ''}
                    onClick={() => {
                      onUpdateField(q.key, o);
                      onAssess(false);
                    }}
                  >
                    {o}
                    {indoor[q.key] === o && <Check size={14} />}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}

          <button
            className="btn primary full"
            onClick={() => onAssess(true)}
            type="button"
          >
            <Sparkles size={16} />
            Find my next steps
            <ArrowRight size={16} />
          </button>
          <small className="form-note">
            Rule-based education, not an indoor-air measurement.
          </small>
        </section>

        <section className={assessed ? 'indoor-results' : 'card indoor-placeholder'}>
          {assessed ? (
            <>
              <div className="result-heading">
                <Pill>
                  <CheckCircle2 size={13} />
                  Your check-in is ready
                </Pill>
                <h2>A few changes worth starting with.</h2>
                <p>Prioritized from your answers. Source control comes first.</p>
              </div>

              {results.map((group) => (
                <div className="card result-group" key={group.title}>
                  <h3>
                    <IconBox icon={group.icon} kind={group.kind} />
                    {group.title}
                  </h3>
                  {group.items.map((t) => (
                    <p key={t}>
                      <Check size={15} />
                      {t}
                    </p>
                  ))}
                </div>
              ))}
            </>
          ) : (
            <>
              <span className="indoor-illustration">
                <House size={72} strokeWidth={1} />
                <Leaf size={29} />
              </span>
              <span className="eyebrow">YOUR HOME, YOUR STARTING POINT</span>
              <h2>
                A healthier space.
                <br />
                One useful change at a time.
              </h2>
              <p>
                Complete the quick check-in to see what to do now, what to improve when
                possible, and what to avoid.
              </p>
              <div>
                <ShieldCheck size={16} />
                No precise home address needed.
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
