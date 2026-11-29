import React from 'react';
import {
  X,
  MapPin,
  Search,
  Loader2,
  Navigation,
  Check,
  ArrowUpRight,
  SlidersHorizontal,
  Wind,
  Info,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Trash2,
  Lock,
  Bell,
  Bookmark,
  HelpCircle,
} from 'lucide-react';
import type { City, Preferences, AirData, KnowledgeArticle } from '../types';
import { formatDate } from '../utils';
import { IconBox } from '../ui';
import { PreferencesForm } from '../profile/UserProfile';

interface AppModalsProps {
  modal: string;
  city: City;
  cities: City[];
  query: string;
  results: City[];
  searching: boolean;
  searchError: string;
  prefs: Preferences;
  air: AirData | null;
  loading: boolean;
  guideIndex: string;
  knowledgeArticles: KnowledgeArticle[];
  onClose: () => void;
  onQueryChange: (q: string) => void;
  onSelectCity: (c: City) => void;
  onLocate: () => void;
  onUpdatePrefs: (p: Preferences) => void;
  onClearAllData: () => void;
  onNavigate: (path: string) => void;
}

export function AppModals({
  modal,
  city,
  cities,
  query,
  results,
  searching,
  searchError,
  prefs,
  air,
  loading,
  guideIndex,
  knowledgeArticles,
  onClose,
  onQueryChange,
  onSelectCity,
  onLocate,
  onUpdatePrefs,
  onClearAllData,
  onNavigate,
}: AppModalsProps) {
  if (!modal) return null;

  const dateLabel = (d: string, opts?: Intl.DateTimeFormatOptions) =>
    formatDate(d, opts, city.timezone || 'Asia/Kolkata');

  const available = air?.status === 'modelled';
  const guideItem = knowledgeArticles[Number(guideIndex)] || knowledgeArticles[0];

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <section
        className={`modal ${modal === 'preferences' ? 'wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close icon-btn"
          aria-label="Close dialog"
          onClick={onClose}
          autoFocus
          type="button"
        >
          <X size={20} />
        </button>

        {modal === 'city' && (
          <>
            <IconBox icon={MapPin} />
            <h2 id="modal-title">Where’s your day taking you?</h2>
            <p>
              India by default, worldwide when you choose. Refresh never changes your selected city.
            </p>
            <div className="search-box">
              <Search size={17} />
              <input
                autoFocus
                placeholder="Search for a city…"
                aria-label="Search cities"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
              />
              {searching && <Loader2 size={16} className="spinning" />}
            </div>
            <button className="use-location" onClick={onLocate} type="button">
              <Navigation size={15} />
              Use my approximate location
            </button>
            {searchError && <p className="error-text">{searchError}</p>}
            <span className="eyebrow">
              {query.length >= 2 ? 'SEARCH RESULTS' : 'SUGGESTED CITIES'}
            </span>
            <div className="city-list">
              {(query.length >= 2 ? results : cities).map((c, i) => (
                <button
                  key={`${c.name}-${i}`}
                  onClick={() => onSelectCity(c)}
                  type="button"
                >
                  <MapPin size={17} />
                  <span>
                    <strong>{c.name}</strong>
                    <small>{c.region}</small>
                  </span>
                  {city.name === c.name ? <Check size={17} /> : <ArrowUpRight size={15} />}
                </button>
              ))}
              {query.length >= 2 && !results.length && !searching && (
                <p>No matching cities. Try another spelling or choose a suggested city.</p>
              )}
            </div>
            <small className="form-note">Location search by Open-Meteo Geocoding.</small>
          </>
        )}

        {modal === 'preferences' && (
          <>
            <IconBox icon={SlidersHorizontal} />
            <h2 id="modal-title">A plan that feels like you.</h2>
            <p>A few optional details to shape your everyday steps.</p>
            <PreferencesForm prefs={prefs} onUpdatePrefs={onUpdatePrefs} onDone={onClose} />
          </>
        )}

        {modal === 'data' && (
          <>
            <IconBox icon={Wind} />
            <h2 id="modal-title">Your air, with the context.</h2>
            <p>Clear data. No invented readings.</p>
            <div className="data-details">
              <div>
                <span>Provider</span>
                <strong>Open-Meteo · CAMS</strong>
              </div>
              <div>
                <span>Index standard</span>
                <strong>US AQI (not CPCB AQI)</strong>
              </div>
              <div>
                <span>Data type</span>
                <strong>Regional atmospheric model</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{loading ? 'Loading' : air?.status || 'Unavailable'}</strong>
              </div>
              <div>
                <span>Valid at</span>
                <strong>
                  {air?.observedAt
                    ? dateLabel(air.observedAt, { dateStyle: 'medium', timeStyle: 'short' })
                    : 'Unavailable'}
                </strong>
              </div>
              <div>
                <span>Retrieved at</span>
                <strong>
                  {air?.validAt
                    ? dateLabel(air.validAt, { dateStyle: 'medium', timeStyle: 'short' })
                    : 'Unavailable'}
                </strong>
              </div>
            </div>
            <div className="info-strip">
              <Info size={18} />
              <span>
                Automatic refresh checks data every ten minutes without changing your location.
                Times use the selected city’s timezone; approximate browser location uses the
                device timezone. India is the default. These are model-based regional estimates,
                not local sensor measurements. India is covered by the global model at roughly 45
                km resolution. Readings older than 3 hours are labelled stale.
              </span>
            </div>
            <p>
              US AQI and Indian CPCB AQI are different standards. Local conditions and official
              advisories may differ. Pollutant concentrations are in µg/m³.
            </p>
            <a
              className="text-link"
              href="https://open-meteo.com/en/docs/air-quality-api"
              target="_blank"
              rel="noreferrer"
            >
              Provider documentation & attribution
              <ExternalLink size={14} />
            </a>
          </>
        )}

        {modal === 'account' && (
          <>
            <IconBox icon={ShieldCheck} />
            <h2 id="modal-title">You’re always welcome as a guest.</h2>
            <p>
              Core features work without signing up. Account creation and cloud sync are not
              configured in this deployment.
            </p>
            <div className="info-strip">
              <Info size={18} />
              <span>
                Your preferences and saved routines stay on this browser only. Clearing browser
                data removes them.
              </span>
            </div>
            <button className="btn primary full" onClick={onClose} type="button">
              Keep exploring
              <ArrowRight size={16} />
            </button>
          </>
        )}

        {modal === 'clear' && (
          <>
            <IconBox icon={Trash2} kind="sand" />
            <h2 id="modal-title">Clear your local data?</h2>
            <p>
              This removes your preferences, checkmarks, saved routines, and saved swaps from this
              browser. It can’t be undone.
            </p>
            <button className="btn primary" onClick={onClearAllData} type="button">
              Yes, clear my data
            </button>
            <button className="btn outline" onClick={onClose} type="button">
              Keep my data
            </button>
          </>
        )}

        {modal === 'guide' && (
          <>
            <IconBox icon={guideItem.icon} />
            <span className="eyebrow modal-eyebrow">{guideItem.tag}</span>
            <h2 id="modal-title">{guideItem.title}</h2>
            <div className="guide-text">{guideItem.text}</div>
            <a
              className="text-link"
              target="_blank"
              rel="noreferrer"
              href={guideItem.url}
            >
              Background reading
              <ExternalLink size={14} />
            </a>
          </>
        )}

        {modal === 'privacy' && (
          <>
            <IconBox icon={Lock} />
            <h2 id="modal-title">A little data. A lot of respect.</h2>
            <p>
              Guest preferences, city-level location, routines, checkmarks, and saved swaps are
              stored in this browser’s local storage. They are not synced or backed up.
            </p>
            <p>
              Conversations stay in page memory. If a Gemini key is configured by the operator, your
              question, up to six recent conversation messages, city, commute/budget preferences
              and qualitative air context are sent server-side to Google’s Gemini service. AI
              routine generation also uses optional household preferences. Without a key, a local
              educational response is returned.
            </p>
            <p>
              Air-quality requests share selected coordinates with Open-Meteo. Geolocation is
              optional and coordinates are rounded to two decimals. No account database or
              analytics is configured here.
            </p>
            <button
              className="btn outline"
              onClick={() => {
                onClose();
                onNavigate('/app/profile');
              }}
              type="button"
            >
              Manage local data
              <ArrowRight size={15} />
            </button>
          </>
        )}

        {modal === 'disclaimer' && (
          <>
            <IconBox icon={ShieldCheck} />
            <h2 id="modal-title">Helpful, not all-knowing.</h2>
            <p>
              Aeriq provides general environmental information and practical exposure-reduction
              suggestions. It is not a medical device and does not diagnose or treat health
              conditions.
            </p>
            <p>
              Follow local authority advisories and seek qualified medical care for health
              concerns. For severe breathing difficulty or chest pain, seek emergency care.
            </p>
            <p>
              Regional model estimates may differ from conditions at your location. Routines and
              impact descriptions do not guarantee health outcomes or numerical emissions
              reductions. This hackathon deployment uses the non-commercial Open-Meteo API.
            </p>
            <button
              className="text-link"
              onClick={() => {
                onClose();
                // trigger data modal
                onNavigate('/app');
              }}
              type="button"
            >
              Understand our data
              <ArrowRight size={15} />
            </button>
          </>
        )}

        {modal === 'notices' && (
          <>
            <IconBox icon={Bell} />
            <h2 id="modal-title">A couple of things to know.</h2>
            <div className="notice-item">
              <Wind size={20} />
              <div>
                <h3>
                  {available
                    ? 'Your overview uses model estimates'
                    : 'Local air data is not available yet'}
                </h3>
                <p>
                  {available
                    ? 'Check the source and timestamp before making plans. This is not a local sensor reading.'
                    : 'Use the refresh button to retry. General educational guidance remains available.'}
                </p>
              </div>
            </div>
            <div className="notice-item">
              <Bookmark size={20} />
              <div>
                <h3>Local means local.</h3>
                <p>Saved routines and preferences stay on this browser, not in a cloud account.</p>
              </div>
            </div>
          </>
        )}

        {modal === 'help' && (
          <>
            <IconBox icon={HelpCircle} />
            <h2 id="modal-title">A little help getting started.</h2>
            <p>
              Choose a city to check the air outlook. Build a routine around your commute and
              budget, try the indoor check-in, or bookmark a sustainable swap.
            </p>
            <p>
              There are no required accounts. If data is unavailable, retry from the overview or
              choose another city. The assistant clearly labels general guidance when generative AI
              isn’t configured.
            </p>
            <button
              className="btn primary"
              onClick={() => {
                onClose();
                onNavigate('/app/knowledge');
              }}
              type="button"
            >
              Explore the knowledge hub
              <ArrowUpRight size={16} />
            </button>
            <p className="form-note">
              For this preview, share feedback directly with the project owner. No feedback or
              email submission service is configured.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
