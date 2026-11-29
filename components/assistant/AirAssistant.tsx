import React, { useRef, useEffect } from 'react';
import {
  Sparkles,
  Trash2,
  ArrowUpRight,
  Loader2,
  Send,
  MapPin,
  Wind,
  Wallet,
  ShieldCheck,
} from 'lucide-react';
import type { City, Preferences, AirData, ApiStatus, ChatMessage } from '../types';
import { SectionHead, IconBox } from '../ui';

interface AirAssistantProps {
  messages: ChatMessage[];
  message: string;
  sending: boolean;
  city: City;
  prefs: Preferences;
  air: AirData | null;
  apiStatus: ApiStatus | null;
  onMessageChange: (val: string) => void;
  onSend: (text?: string) => void;
  onClearMessages: () => void;
  onOpenPreferences: () => void;
}

export function AirAssistant({
  messages,
  message,
  sending,
  city,
  prefs,
  air,
  apiStatus,
  onMessageChange,
  onSend,
  onClearMessages,
  onOpenPreferences,
}: AirAssistantProps) {
  const chatEnd = useRef<HTMLDivElement>(null);
  const available = air?.status === 'modelled';
  const stale = air?.status === 'stale';

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  const starterPrompts = [
    'How can I improve my indoor air?',
    'Is it a good idea to exercise outside?',
    'Help me plan a cleaner commute',
    'Do houseplants really clean the air?',
  ];

  return (
    <>
      <SectionHead
        eyebrow="A LITTLE CLARITY GOES A LONG WAY"
        title="Let’s talk about your air."
        desc="Practical environmental guidance, without the overwhelm."
      />
      <div className="chat-layout">
        <section className="card chat-card">
          <div className="chat-top">
            <IconBox icon={Sparkles} />
            <div>
              <h3>Air assistant</h3>
              <span>
                {apiStatus?.aiConfigured
                  ? 'Gemini key detected · Responses are validated'
                  : 'Educational mode · Add a server key for Gemini AI'}
              </span>
            </div>
            <button
              className="icon-btn"
              title="Clear this conversation"
              aria-label="Clear this conversation"
              onClick={onClearMessages}
              type="button"
            >
              <Trash2 size={17} />
            </button>
          </div>

          <div className="chat-messages">
            {messages.length === 0 ? (
              <div className="chat-welcome">
                <div className="large-spark">
                  <Sparkles size={31} />
                </div>
                <h2>
                  A little knowledge.
                  <br />
                  A little more breathing room.
                </h2>
                <p>
                  Ask about daily habits, indoor air, or lower-emission choices.
                  <br />
                  What’s on your mind?
                </p>
                <div className="prompt-grid">
                  {starterPrompts.map((t) => (
                    <button key={t} onClick={() => onSend(t)} type="button">
                      {t}
                      <ArrowUpRight size={15} />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className={`message ${m.role}`}>
                  {m.role === 'assistant' && (
                    <div className="message-avatar">
                      <Sparkles size={15} />
                    </div>
                  )}
                  <div>
                    <div className="message-text">{m.text}</div>
                    {m.context && <small>{m.context}</small>}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="message assistant">
                <div className="message-avatar">
                  <Sparkles size={15} />
                </div>
                <div className="message-text">
                  <Loader2 size={17} className="spinning" /> Thinking it through…
                </div>
              </div>
            )}
            <div ref={chatEnd} />
          </div>

          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              onSend();
            }}
          >
            <input
              aria-label="Your air-quality question"
              placeholder="What would you like to know about your air?"
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              maxLength={1500}
            />
            <button
              className="send-button"
              aria-label="Send message"
              disabled={sending || !message.trim()}
              type="submit"
            >
              <Send size={18} />
            </button>
          </form>
          <p className="chat-disclaimer">
            Environmental information, not medical advice. No fabricated live readings.
          </p>
        </section>

        <aside>
          <section className="card context-card">
            <span className="eyebrow">YOUR CONTEXT</span>
            <h3>A little about your day</h3>
            <div>
              <MapPin size={17} />
              <span>
                Location<strong>{city.name}</strong>
              </span>
            </div>
            <div>
              <Wind size={17} />
              <span>
                Data availability
                <strong>
                  {available
                    ? stale
                      ? 'Stale estimate'
                      : 'Model-based estimate'
                    : 'Not available'}
                </strong>
              </span>
            </div>
            <div>
              <Wallet size={17} />
              <span>
                Budget preference<strong>{prefs.budget}</strong>
              </span>
            </div>
            <button
              className="btn outline full"
              onClick={onOpenPreferences}
              type="button"
            >
              Adjust preferences
            </button>
          </section>

          <div className="side-note">
            <ShieldCheck size={25} />
            <h3>Honest by design.</h3>
            <p>
              {apiStatus?.aiConfigured
                ? 'A server-side Gemini key is configured. Actual provider access is confirmed only by a successful AI response. Unsafe or invalid responses fall back to labelled guidance.'
                : 'Without a Gemini API key, the assistant uses a clearly labelled educational guide. Secrets are never entered into the browser; environmental guidance is safely served.'}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
