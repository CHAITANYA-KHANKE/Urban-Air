'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Heart, CheckCircle2, X, AlertCircle } from 'lucide-react';

import type {
  City,
  Preferences,
  AirData,
  ApiStatus,
  SavedRoutine,
  GeneratedRoutine,
  ChatMessage,
} from '../components/types';
import {
  cities,
  basePrefs,
  swapItems,
  knowledgeArticles,
} from '../components/constants';
import { formatDate, validActions } from '../components/utils';
import { buildRoutine, type RoutineAction } from '../lib/routine';

import { Sidebar } from '../components/navigation/Sidebar';
import { Topbar } from '../components/navigation/Topbar';
import { AirOverview } from '../components/dashboard/AirOverview';
import { RoutineTimeline } from '../components/routine/RoutineTimeline';
import { AirAssistant } from '../components/assistant/AirAssistant';
import { IndoorCoach, type IndoorState } from '../components/indoor/IndoorCoach';
import { SustainableSwaps } from '../components/swaps/SustainableSwaps';
import { SavedProgress } from '../components/history/SavedProgress';
import { KnowledgeHub } from '../components/knowledge/KnowledgeHub';
import { UserProfile } from '../components/profile/UserProfile';
import { LandingHero } from '../components/landing/LandingHero';
import { AppModals } from '../components/modals/AppModals';

export default function AeriqApp() {
  const router = useRouter();
  const pathname = usePathname();

  const page =
    pathname.split('/')[2] ||
    (['/', '/app'].includes(pathname) ? 'dashboard' : pathname.slice(1));

  const [city, setCity] = useState<City>(cities[0]);
  const [prefs, setPrefs] = useState<Preferences>(basePrefs);
  const [air, setAir] = useState<AirData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const [ready, setReady] = useState(false);

  const [modal, setModal] = useState('');
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<City[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [done, setDone] = useState<string[]>([]);
  const [saved, setSaved] = useState<SavedRoutine[]>([]);
  const [savedSwaps, setSavedSwaps] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [routineTab, setRoutineTab] = useState('All day');
  const [swapTab, setSwapTab] = useState('All swaps');

  const [generated, setGenerated] = useState<GeneratedRoutine | null>(null);
  const [apiStatus, setApiStatus] = useState<ApiStatus | null>(null);
  const [online, setOnline] = useState(true);
  const [day, setDay] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const [indoor, setIndoor] = useState<IndoorState>({
    cooking: 'Exhaust to outdoors',
    smoke: 'No',
    dust: 'Sometimes',
    filter: 'No',
  });
  const [assessed, setAssessed] = useState(false);
  const [guideIndex, setGuideIndex] = useState('0');

  const notify = (s: string) => {
    setToast(s);
    setTimeout(() => setToast(''), 4200);
  };

  const go = (path: string) => {
    router.push(path);
    setMobile(false);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  };

  // Restore guest preferences from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('saans-guest');
      if (stored) {
        const d = JSON.parse(stored);
        let restoredCity = cities[0];

        if (
          d.city &&
          typeof d.city.name === 'string' &&
          typeof d.city.region === 'string' &&
          Number.isFinite(d.city.lat) &&
          Number.isFinite(d.city.lon) &&
          Math.abs(d.city.lat) <= 90 &&
          Math.abs(d.city.lon) <= 180
        ) {
          restoredCity = {
            ...cities.find((c) => c.name === d.city.name),
            ...d.city,
          };
          setCity(restoredCity);
        }

        const restored = { ...basePrefs };
        if (typeof d.prefs?.name === 'string') {
          restored.name = d.prefs.name.slice(0, 40);
        }

        const allowedCommutes = [
          'Public transport',
          'Car',
          'Walking',
          'Cycling',
          'Work from home',
        ] as const;
        if (allowedCommutes.includes(d.prefs?.commute)) {
          restored.commute = d.prefs.commute;
        }

        const allowedBudgets = ['No-cost first', 'Low-cost options', 'Flexible'] as const;
        if (allowedBudgets.includes(d.prefs?.budget)) {
          restored.budget = d.prefs.budget;
        }

        const allowedHouseholds = [
          'General household',
          'Household with children',
          'Household with older adults',
          'Prefer not to say',
        ] as const;
        if (allowedHouseholds.includes(d.prefs?.household)) {
          restored.household = d.prefs.household;
        }

        if (/^([01]\d|2[0-3]):[0-5]\d$/.test(d.prefs?.start || '')) {
          restored.start = d.prefs.start;
        }
        setPrefs(restored);

        const today = formatDate(
          new Date().toISOString(),
          { year: 'numeric', month: '2-digit', day: '2-digit' },
          restoredCity.timezone || 'Asia/Kolkata'
        );

        if (d.doneDay === today) {
          setDone(Array.isArray(d.done) ? d.done.filter((v: unknown) => typeof v === 'string') : []);
        }

        setSaved(
          Array.isArray(d.saved)
            ? d.saved
                .filter(
                  (r: unknown) =>
                    r &&
                    typeof r === 'object' &&
                    typeof (r as SavedRoutine).id === 'number' &&
                    typeof (r as SavedRoutine).city === 'string' &&
                    typeof (r as SavedRoutine).date === 'string' &&
                    validActions((r as SavedRoutine).actions)
                )
                .slice(0, 30)
            : []
        );

        setSavedSwaps(
          Array.isArray(d.savedSwaps)
            ? d.savedSwaps.filter((v: unknown) => typeof v === 'string')
            : []
        );

        if (validActions(d.generated?.actions) && typeof d.generated?.context === 'string') {
          setGenerated(d.generated);
        }
      }
    } catch {
      // Storage unavailable or corrupted
    }
    setReady(true);
  }, []);

  // Update date boundary every minute
  useEffect(() => {
    const updateDay = () => {
      const next = formatDate(
        new Date().toISOString(),
        { year: 'numeric', month: '2-digit', day: '2-digit' },
        city.timezone || 'Asia/Kolkata'
      );
      setDay((previous) => {
        if (previous && previous !== next) setDone([]);
        return next;
      });
    };
    updateDay();
    const timer = setInterval(updateDay, 60000);
    return () => clearInterval(timer);
  }, [city.timezone]);

  // Persist guest data
  useEffect(() => {
    if (ready && day) {
      try {
        localStorage.setItem(
          'saans-guest',
          JSON.stringify({
            city,
            prefs,
            done,
            doneDay: day,
            saved,
            savedSwaps,
            generated,
          })
        );
      } catch {
        notify('Browser storage is unavailable. Changes will not persist.');
      }
    }
  }, [city, prefs, done, day, saved, savedSwaps, generated, ready]);

  // Close modals or drawers on Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setModal('');
        setMobile(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch air quality on location change or refresh tick
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    setLoading(true);
    setAir(null);

    fetch(`/api/air?lat=${city.lat}&lon=${city.lon}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => setAir(d))
      .catch((e) => {
        if (e.name !== 'AbortError') setAir({ status: 'unavailable' });
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [city, tick, ready]);

  // Periodic 10-minute refresh when visible and online
  useEffect(() => {
    if (!ready) return;
    const refresh = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible' && navigator.onLine) {
        setTick((t) => t + 1);
      }
    };
    const interval = setInterval(refresh, 600000);

    const syncOnline = () => {
      setOnline(navigator.onLine);
      if (navigator.onLine) refresh();
    };

    setOnline(navigator.onLine);
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, [ready]);

  // Check server API status
  useEffect(() => {
    fetch('/api/status', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setApiStatus(data))
      .catch(() => setApiStatus({ unavailable: true }));
  }, []);

  // Debounced geocoding search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setSearchError('');
      setSearching(false);
      return;
    }

    const c = new AbortController();
    setSearching(true);

    const timer = setTimeout(() => {
      fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal: c.signal })
        .then((r) => r.json())
        .then((d) => {
          setResults(d.results || []);
          setSearchError(d.error || '');
        })
        .catch((e) => {
          if (e.name !== 'AbortError') {
            setSearchError('Search unavailable. Choose a suggested city.');
          }
        })
        .finally(() => {
          if (!c.signal.aborted) setSearching(false);
        });
    }, 350);

    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [query]);

  const fallbackRoutine: RoutineAction[] = buildRoutine(prefs);
  const signature = `${city.name}|${prefs.commute}|${prefs.budget}|${prefs.start}|${prefs.household}|${day}`;
  const activePlan = generated?.signature === signature ? generated : null;
  const routine: RoutineAction[] = activePlan?.actions || fallbackRoutine;

  const toggleDone = (id: string) => {
    setDone((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));
  };

  const saveRoutine = () => {
    const item: SavedRoutine = {
      id: Date.now(),
      city: city.name,
      date: new Date().toISOString(),
      actions: routine,
      planContext: activePlan?.context,
      planGeneratedAt: activePlan?.generatedAt,
    };
    setSaved((a) => [item, ...a.filter((x) => x.id !== item.id)].slice(0, 30));
    notify('Daily routine saved locally on this browser.');
  };

  const generateRoutine = async () => {
    if (generating) return;
    setGenerating(true);
    const requestedSignature = signature;

    try {
      const r = await fetch('/api/routine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: city.name,
          lat: city.lat,
          lon: city.lon,
          countryCode: city.countryCode,
          preferences: {
            commute: prefs.commute,
            budget: prefs.budget,
            start: prefs.start,
            household: prefs.household,
          },
        }),
      });

      const d = await r.json();
      if (!r.ok || !validActions(d.actions)) {
        throw new Error(d.error || 'Could not validate this routine.');
      }

      setGenerated({ ...d, signature: requestedSignature });
      setDone([]);
      notify(
        d.mode === 'ai'
          ? 'Your AI-generated routine is ready.'
          : 'Educational routine ready. Add a Gemini key to enable AI generation.'
      );
    } catch (e) {
      notify(
        e instanceof Error
          ? e.message
          : 'Routine request failed. You can still use the educational plan.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const send = async (text = message) => {
    if (!text.trim() || sending) return;
    setMessage('');
    setMessages((m) => [...m, { role: 'user', text: text.trim() }]);
    setSending(true);

    try {
      const r = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          city: city.name,
          lat: city.lat,
          lon: city.lon,
          commute: prefs.commute,
          budget: prefs.budget,
          countryCode: city.countryCode,
          history: messages.slice(-6).map(({ role, text: msgText }) => ({ role, text: msgText })),
        }),
      });

      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Could not send your message.');

      setMessages((m) => [...m, { role: 'assistant', text: d.answer, context: d.context }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: e instanceof Error ? e.message : 'Connection error. Please try again.',
          context: 'Response unavailable · Try sending your question again.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const selectCity = (c: City) => {
    setCity(c);
    setModal('');
    setQuery('');
    notify(`Air-quality location set to ${c.name}`);
  };

  const locate = () => {
    if (!navigator.geolocation) {
      notify('Geolocation is unavailable. Search for a city instead.');
      return;
    }
    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        selectCity({
          name: 'Your area',
          region: 'Approximate browser location',
          country: '',
          countryCode: '',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          lat: Math.round(p.coords.latitude * 100) / 100,
          lon: Math.round(p.coords.longitude * 100) / 100,
        });
        setSearching(false);
      },
      () => {
        setSearching(false);
        setSearchError('Location permission was not granted. You can select a city manually.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const pageTitleMap: Record<string, string> = {
    dashboard: 'Overview',
    assistant: 'Air assistant',
    routine: 'My daily routine',
    indoor: 'Indoor air coach',
    swaps: 'Sustainable swaps',
    history: 'Saved & progress',
    knowledge: 'Knowledge hub',
    profile: 'My preferences',
  };
  const pageTitle = pageTitleMap[page] || 'Overview';

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        mobile={mobile}
        prefs={prefs}
        onNavigate={go}
        onOpenModal={setModal}
        onCloseMobile={() => setMobile(false)}
      />

      <div className="main-shell">
        <Topbar
          pageTitle={pageTitle}
          city={city}
          prefs={prefs}
          mobile={mobile}
          onToggleMobile={() => setMobile(!mobile)}
          onOpenModal={setModal}
          onNavigate={go}
        />

        <main className="main-content" id="main-content" tabIndex={-1}>
          {!online && (
            <div className="info-strip offline-notice" role="status">
              <AlertCircle size={16} />
              <span>
                You’re offline. Network features may be unavailable; your saved local routines are
                still accessible.
              </span>
            </div>
          )}

          {page === 'dashboard' && (
            <AirOverview
              city={city}
              prefs={prefs}
              air={air}
              loading={loading}
              ready={ready}
              onRefresh={() => setTick((t) => t + 1)}
              onNavigate={go}
              onOpenModal={setModal}
            />
          )}

          {page === 'routine' && (
            <RoutineTimeline
              city={city}
              prefs={prefs}
              activePlan={activePlan}
              routine={routine}
              generating={generating}
              done={done}
              routineTab={routineTab}
              onTabChange={setRoutineTab}
              onGenerate={generateRoutine}
              onToggleDone={toggleDone}
              onSave={saveRoutine}
              onResetDone={() => setDone([])}
              onOpenModal={setModal}
            />
          )}

          {page === 'assistant' && (
            <AirAssistant
              messages={messages}
              message={message}
              sending={sending}
              city={city}
              prefs={prefs}
              air={air}
              apiStatus={apiStatus}
              onMessageChange={setMessage}
              onSend={send}
              onClearMessages={() => setMessages([])}
              onOpenPreferences={() => setModal('preferences')}
            />
          )}

          {page === 'indoor' && (
            <IndoorCoach
              indoor={indoor}
              assessed={assessed}
              onUpdateField={(key, val) => setIndoor((prev) => ({ ...prev, [key]: val }))}
              onAssess={setAssessed}
            />
          )}

          {page === 'swaps' && (
            <SustainableSwaps
              swapItems={swapItems}
              savedSwaps={savedSwaps}
              swapTab={swapTab}
              onTabChange={setSwapTab}
              onToggleSaveSwap={(id) =>
                setSavedSwaps((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))
              }
            />
          )}

          {page === 'history' && (
            <SavedProgress
              saved={saved}
              done={done}
              savedSwaps={savedSwaps}
              timezone={city.timezone || 'Asia/Kolkata'}
              onClearSaved={() => {
                setSaved([]);
                notify('Saved routines cleared.');
              }}
              onDeleteRoutine={(id) => setSaved((x) => x.filter((i) => i.id !== id))}
              onNavigate={go}
            />
          )}

          {page === 'knowledge' && (
            <KnowledgeHub
              articles={knowledgeArticles}
              onSelectArticle={(idx) => {
                setGuideIndex(String(idx));
                setModal('guide');
              }}
            />
          )}

          {page === 'profile' && (
            <UserProfile
              prefs={prefs}
              onUpdatePrefs={setPrefs}
              onDone={() => {
                setModal('');
                notify('Preferences saved on this browser.');
              }}
              onClearData={() => setModal('clear')}
            />
          )}

          {page === 'welcome' && (
            <LandingHero
              onNavigate={go}
              onOpenAccount={() => setModal('account')}
            />
          )}

          {![
            'dashboard',
            'routine',
            'assistant',
            'indoor',
            'swaps',
            'history',
            'knowledge',
            'profile',
            'welcome',
          ].includes(page) && (
            <AirOverview
              city={city}
              prefs={prefs}
              air={air}
              loading={loading}
              ready={ready}
              onRefresh={() => setTick((t) => t + 1)}
              onNavigate={go}
              onOpenModal={setModal}
            />
          )}

          <footer className="page-footer">
            <span>
              © {new Date().getFullYear()} Aeriq <span className="footer-dot">·</span> A little
              more breathing room.
            </span>
            <div>
              <button onClick={() => setModal('privacy')} type="button">
                Privacy
              </button>
              <button onClick={() => setModal('disclaimer')} type="button">
                Terms & disclaimer
              </button>
              <span>
                Made with care <Heart size={11} />
              </span>
            </div>
          </footer>
        </main>
      </div>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
          <button
            className="icon-btn"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
            type="button"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <AppModals
        modal={modal}
        city={city}
        cities={cities}
        query={query}
        results={results}
        searching={searching}
        searchError={searchError}
        prefs={prefs}
        air={air}
        loading={loading}
        guideIndex={guideIndex}
        knowledgeArticles={knowledgeArticles}
        onClose={() => setModal('')}
        onQueryChange={setQuery}
        onSelectCity={selectCity}
        onLocate={locate}
        onUpdatePrefs={setPrefs}
        onClearAllData={() => {
          setPrefs(basePrefs);
          setCity(cities[0]);
          setGenerated(null);
          setSaved([]);
          setSavedSwaps([]);
          setDone([]);
          setMessages([]);
          setModal('');
          notify('Your guest data has been cleared.');
        }}
        onNavigate={go}
      />
    </div>
  );
}
