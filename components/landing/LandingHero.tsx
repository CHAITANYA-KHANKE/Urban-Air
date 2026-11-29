import React from 'react';
import { ArrowUpRight, Wind, CalendarDays, House } from 'lucide-react';
import { TipCard } from '../ui';

interface LandingHeroProps {
  onNavigate: (path: string) => void;
  onOpenAccount: () => void;
}

export function LandingHero({ onNavigate, onOpenAccount }: LandingHeroProps) {
  return (
    <div className="landing">
      <div className="eyebrow">MEET YOUR EVERYDAY AIR COMPANION</div>
      <h1>
        A little awareness.
        <br />
        A healthier every day.
      </h1>
      <p>
        Understand the air around you. Find thoughtful, practical ways to care for your family—and
        the air we share.
      </p>
      <button className="btn primary" onClick={() => onNavigate('/app')} type="button">
        Explore as a guest <ArrowUpRight size={17} />
      </button>
      <button className="btn outline" onClick={onOpenAccount} type="button">
        Account information
      </button>
      <img src="/pune-hills.webp" alt="Peaceful forested Western Ghats landscape" />
      <div className="tip-grid">
        <TipCard
          icon={Wind}
          title="Understand your air"
          desc="Clearly labelled regional air-quality estimates and forecasts."
          label="Explore the overview"
          link="/app"
          onNavigate={onNavigate}
        />
        <TipCard
          icon={CalendarDays}
          title="Find your next step"
          desc="Practical routines shaped around your commute and budget."
          label="Plan your day"
          link="/app/routine"
          onNavigate={onNavigate}
        />
        <TipCard
          icon={House}
          title="Start close to home"
          desc="Indoor guidance that puts source control and safety first."
          label="Check your space"
          link="/app/indoor"
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
