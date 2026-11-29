import React from 'react';
import {
  Sun,
  CalendarDays,
  ChevronDown,
  Leaf,
  ArrowUpRight,
  Wind,
  RefreshCw,
  MapPin,
  Info,
  ShieldCheck,
  Sparkles,
  House,
  Repeat2,
} from 'lucide-react';
import type { City, Preferences, AirData } from '../types';
import { category, formatDate } from '../utils';
import { TipCard } from '../ui';

interface AirOverviewProps {
  city: City;
  prefs: Preferences;
  air: AirData | null;
  loading: boolean;
  ready: boolean;
  onRefresh: () => void;
  onNavigate: (path: string) => void;
  onOpenModal: (modal: string) => void;
}

export function AirOverview({
  city,
  prefs,
  air,
  loading,
  ready,
  onRefresh,
  onNavigate,
  onOpenModal,
}: AirOverviewProps) {
  const aqi = air?.value ?? null;
  const available = aqi !== null && !loading;
  const stale = air?.status === 'stale';
  const cat = category(aqi);

  const dateLabel = (d: string, opts?: Intl.DateTimeFormatOptions) =>
    formatDate(d, opts, city.timezone || 'Asia/Kolkata');

  const pts = air?.hours?.filter((x) => x.value != null) || [];
  const max = pts.length ? Math.max(100, ...pts.map((p) => p.value!)) * 1.15 : 100;
  const h = 145;
  const w = 650;
  const xy = pts.map((p, i) => [
    (i / (pts.length - 1 || 1)) * w,
    h - ((p.value ?? 0) / max) * h,
  ]);
  const path = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <div className="eyebrow">YOUR EVERYDAY AIR COMPANION</div>
          <h1>
            A fresh perspective{prefs.name ? `, ${prefs.name}` : ''}
            <span className="heading-dot">.</span> <Sun size={27} strokeWidth={1.5} />
          </h1>
          <p>Understand your air. Make a little room for healthier habits.</p>
        </div>
        <button
          className="date-chip"
          onClick={() => onNavigate('/app/routine')}
          type="button"
          aria-label="View routine for today"
        >
          <CalendarDays size={16} />
          {ready
            ? dateLabel(new Date().toISOString(), {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })
            : 'Today'}
          <ChevronDown size={13} />
        </button>
      </div>

      <section className="hero">
        <img src="/pune-hills.webp" alt="Misty forested hills in the Western Ghats" />
        <div className="hero-shade" />
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <Leaf size={13} /> SMALL STEPS. BETTER DAYS.
          </span>
          <h2>
            Your day, with a little
            <br />
            more breathing room.
          </h2>
          <p>Thoughtful choices for you, your family, and the air we share.</p>
          <button
            className="hero-button"
            onClick={() => onNavigate('/app/routine')}
            type="button"
          >
            Plan my day <ArrowUpRight size={16} />
          </button>
        </div>
        <div className="hero-note">
          <span className="hero-note-icon">
            <Wind size={21} />
          </span>
          <span>
            A healthier routine
            <br />
            <strong>starts with awareness.</strong>
          </span>
        </div>
        <span className="hero-photo-label">THE WESTERN GHATS, REIMAGINED · AI VISUAL</span>
      </section>

      <div className="air-section">
        <section className="card current-air">
          <div className="card-heading">
            <h2>Air around you</h2>
            <button
              className="icon-btn"
              title="Refresh air quality"
              aria-label="Refresh air quality"
              onClick={onRefresh}
              type="button"
            >
              <RefreshCw size={15} className={loading ? 'spinning' : ''} />
            </button>
          </div>
          <div className="location-small">
            <MapPin size={13} />
            {city.name}, {city.region.split(',')[0]} <span className="mini-tag">US AQI</span>
          </div>
          <div className="aqi-main">
            <div className={`aqi-number ${loading ? 'pulse' : ''}`}>
              {loading ? '···' : aqi !== null ? Math.round(aqi) : '—'}
              <span>US AQI</span>
            </div>
            <div className="aqi-description">
              <span className="aqi-category" style={{ color: cat.color, background: cat.bg }}>
                <span style={{ background: cat.color }} />
                {loading ? 'Checking…' : cat.label}
              </span>
              <p>
                {!available
                  ? 'No live reading is being substituted.'
                  : aqi <= 50
                  ? 'A good moment to stay aware.'
                  : aqi <= 100
                  ? 'Some extra care can go a long way.'
                  : 'Take extra care with outdoor activity.'}
              </p>
            </div>
          </div>
          {air?.cpcb && (
            <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '8px', background: air.cpcb.bg, border: `1px solid ${air.cpcb.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: air.cpcb.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>India CPCB (NAQI): {air.cpcb.category}</span>
                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#415242' }}>National Indian AQI standard calculated from PM₂.₅ & PM₁₀</p>
              </div>
              <span style={{ fontSize: '20px', fontWeight: 800, color: air.cpcb.color, marginLeft: '12px' }}>{air.cpcb.aqi}</span>
            </div>
          )}
          <div className="aqi-scale">
            <i
              style={{
                left: `${Math.min(98, ((aqi || 0) / 500) * 100)}%`,
                visibility: available ? 'visible' : 'hidden',
              }}
            />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div className="scale-labels">
            <span>Good</span>
            <span>Hazardous</span>
          </div>
          <div className="pollutant-row">
            {[
              ['PM₂.₅', air?.pollutants?.pm25],
              ['PM₁₀', air?.pollutants?.pm10],
              ['NO₂', air?.pollutants?.no2],
            ].map(([name, value]) => (
              <div key={name}>
                <span>{name}</span>
                <strong>
                  {value != null ? Number(value).toFixed(1) : '—'} <small>µg/m³</small>
                </strong>
              </div>
            ))}
          </div>
          <div className="source-line">
            <span className={`data-status ${available && !stale ? '' : 'muted'}`}>
              <span />
              {loading
                ? 'Connecting to source'
                : stale
                ? 'Stale model data'
                : available
                ? 'Model-based estimate'
                : 'Data unavailable'}
            </span>
            <button onClick={() => onOpenModal('data')} aria-label="About this data" type="button">
              <Info size={13} />
            </button>
          </div>
          <div className="source-caption">
            {available && air?.observedAt
              ? `${air.source} · Valid ${dateLabel(air.observedAt, {
                  day: 'numeric',
                  month: 'short',
                  hour: 'numeric',
                  minute: '2-digit',
                })} · ${city.timezone || 'Asia/Kolkata'}`
              : `Open-Meteo / CAMS · ${city.timezone || 'Asia/Kolkata'} · Retry to check availability`}
          </div>
        </section>

        <section className="card outlook">
          <div className="card-heading">
            <div>
              <h2>A little look ahead</h2>
              <p>Plan around the air, not the other way around.</p>
            </div>
            <span className="outline-chip">Next 24 hours</span>
          </div>
          <div className="chart-legend">
            <span />
            <span>US AQI</span>
            <span className="legend-model">Modelled · {city.timezone || 'Asia/Kolkata'}</span>
          </div>
          {pts.length < 2 ? (
            <div className="chart-empty">
              <Wind size={30} />
              <strong>{loading ? 'Fetching the latest outlook…' : 'No forecast to show right now'}</strong>
              <p>We’ll only plot values returned by the data provider.</p>
            </div>
          ) : (
            <div className="forecast-chart">
              <div className="chart-y">
                <span>{Math.round(max)}</span>
                <span>{Math.round(max / 2)}</span>
                <span>0</span>
              </div>
              <div className="plot">
                <svg
                  viewBox={`0 0 ${w} ${h}`}
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`Modelled US AQI forecast, range ${Math.round(
                    Math.min(...pts.map((p) => p.value ?? 0))
                  )} to ${Math.round(Math.max(...pts.map((p) => p.value ?? 0)))}`}
                >
                  <defs>
                    <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#79a58b" stopOpacity=".22" />
                      <stop offset="100%" stopColor="#79a58b" stopOpacity=".015" />
                    </linearGradient>
                  </defs>
                  {[0, 0.5, 1].map((v) => (
                    <line
                      key={v}
                      x1="0"
                      y1={v * h}
                      x2={w}
                      y2={v * h}
                      stroke="#e9ede8"
                      strokeDasharray="4 5"
                    />
                  ))}
                  <path d={`${path} L${w},${h} L0,${h} Z`} fill="url(#area)" />
                  <path
                    d={path}
                    fill="none"
                    stroke="#67957a"
                    strokeWidth="2.8"
                    vectorEffect="non-scaling-stroke"
                  />
                  {xy
                    .filter((_, i) => i % 4 === 0)
                    .map((p, i) => (
                      <circle
                        key={i}
                        cx={p[0]}
                        cy={p[1]}
                        r="3.4"
                        fill="white"
                        stroke="#67957a"
                        strokeWidth="2"
                      />
                    ))}
                </svg>
                <div className="chart-x">
                  {pts
                    .filter((_, i) => i % 5 === 0)
                    .map((p) => (
                      <span key={p.time}>{dateLabel(p.time, { hour: 'numeric' })}</span>
                    ))}
                </div>
              </div>
            </div>
          )}
          <div className="chart-note">
            <Info size={15} />
            <span>
              {stale
                ? 'Stale model data. Refresh before using this outlook.'
                : available
                ? 'Forecasts are regional estimates, not guarantees of local conditions.'
                : 'Forecast data is unavailable. You can still explore general daily guidance.'}
            </span>
            <button onClick={() => onOpenModal('data')} type="button">
              About the data <ArrowUpRight size={12} />
            </button>
          </div>
        </section>
      </div>

      <section className="daily-guidance">
        <ShieldCheck size={21} />
        <div>
          <h3>What this means for your day</h3>
          <p>
            {!available || stale
              ? 'A fresh local estimate is not available. Check official advisories before outdoor plans; keep indoor spaces smoke-free.'
              : aqi <= 50
              ? 'The regional estimate is in the Good range. Keep everyday activity flexible and choose quieter routes away from traffic.'
              : aqi <= 100
              ? 'The regional estimate is Moderate. People unusually sensitive to air pollution may need to adjust prolonged or strenuous outdoor activity.'
              : aqi <= 150
              ? 'Children, older adults, and people with heart or lung conditions should consider reducing prolonged or strenuous outdoor activity. Check official advisories.'
              : aqi <= 200
              ? 'Consider reducing prolonged or strenuous outdoor activity, with extra care for sensitive household members. Choose cleaner indoor options where practical.'
              : aqi <= 300
              ? 'Reduce outdoor exertion and follow local public-health advisories. Sensitive household members should take extra care and choose cleaner indoor settings where possible.'
              : 'Avoid unnecessary outdoor exertion where possible, and follow local emergency and public-health advisories. Keep essential indoor combustion ventilation safe.'}
          </p>
          <small>US AQI context from a regional model—not an individual health assessment.</small>
        </div>
        <button className="text-link" onClick={() => onNavigate('/app/assistant')} type="button">
          Talk it through <ArrowUpRight size={14} />
        </button>
      </section>

      <div className="section-title">
        <div>
          <h2>A healthier day starts small</h2>
          <p>A few practical ideas. No perfect routine required.</p>
        </div>
        <span className="subtle-tag">
          <Sparkles size={13} /> MADE FOR EVERYDAY LIFE
        </span>
      </div>

      <div className="tip-grid">
        <TipCard
          icon={CalendarDays}
          title="Your day, thoughtfully planned"
          desc="Simple morning-to-evening actions that fit your life and budget."
          label="Build my routine"
          link="/app/routine"
          onNavigate={onNavigate}
        />
        <TipCard
          icon={House}
          title="A breath of fresh air, indoors"
          desc="Find the sources that matter. Make your home a little healthier."
          label="Check my space"
          link="/app/indoor"
          kind="sand"
          onNavigate={onNavigate}
        />
        <TipCard
          icon={Repeat2}
          title="Small swaps. Shared impact."
          desc="Explore realistic, lower-emission choices without the extra pressure."
          label="Find my next swap"
          link="/app/swaps"
          kind="blue"
          onNavigate={onNavigate}
        />
      </div>

      <section className="assistant-banner">
        <div className="assistant-banner-icon">
          <Sparkles size={24} />
        </div>
        <div>
          <h3>A question about your air?</h3>
          <p>From school runs to smoky kitchens, let’s make sense of it together.</p>
        </div>
        <button
          className="btn light"
          onClick={() => onNavigate('/app/assistant')}
          type="button"
        >
          Ask the air assistant <ArrowUpRight size={16} />
        </button>
      </section>

      <div className="trust-note">
        <ShieldCheck size={14} />
        <span>Grounded in data. Honest about limitations. Always on your side.</span>
        <button onClick={() => onOpenModal('disclaimer')} type="button">
          Our approach <ArrowUpRight size={12} />
        </button>
      </div>
    </>
  );
}
