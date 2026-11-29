import React from 'react';
import {
  Wind,
  Bookmark,
  BookOpen,
  ArrowUpRight,
  Leaf,
  ArrowRight,
  Settings,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import type { Preferences } from '../types';
import { nav } from '../constants';

interface SidebarProps {
  page: string;
  mobile: boolean;
  prefs: Preferences;
  onNavigate: (path: string) => void;
  onOpenModal: (modal: string) => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  page,
  mobile,
  prefs,
  onNavigate,
  onOpenModal,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {mobile && <div className="mobile-overlay" onClick={onCloseMobile} />}
      <aside className={`sidebar ${mobile ? 'open' : ''}`}>
        <button
          className="brand"
          onClick={() => onNavigate('/welcome')}
          aria-label="Aeriq home"
          type="button"
        >
          <span className="brand-symbol">
            <Wind size={27} />
          </span>
          <span>
            aeriq<span className="brand-ai">.ai</span>
            <small>A LITTLE MORE BREATHING ROOM</small>
          </span>
        </button>

        <div className="workspace-label">
          <span className="workspace-dot" />
          Your personal air companion
        </div>

        <span className="nav-label">YOUR EVERYDAY</span>
        <nav aria-label="Main Navigation">
          {nav.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? 'active' : ''}`}
              onClick={() => onNavigate(n.path)}
              type="button"
            >
              <n.icon size={18} strokeWidth={1.7} />
              <span>{n.title}</span>
              {n.id === 'assistant' && <span className="tiny-ai">AI</span>}
              {page === n.id && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>

        <div className="nav-separator" />
        <span className="nav-label">A LITTLE MORE</span>
        <nav aria-label="Secondary Navigation">
          <button
            className={`nav-item ${page === 'history' ? 'active' : ''}`}
            onClick={() => onNavigate('/app/history')}
            type="button"
          >
            <Bookmark size={18} strokeWidth={1.7} />
            Saved & progress
          </button>
          <button
            className={`nav-item ${page === 'knowledge' ? 'active' : ''}`}
            onClick={() => onNavigate('/app/knowledge')}
            type="button"
          >
            <BookOpen size={18} strokeWidth={1.7} />
            Knowledge hub
            <ArrowUpRight size={13} className="nav-arrow" />
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="small-leaf">
              <Leaf size={20} />
            </div>
            <h4>Better air is a shared story.</h4>
            <p>
              Yours starts with one
              <br />
              small, thoughtful step.
            </p>
            <button onClick={() => onNavigate('/app/swaps')} type="button">
              Find your next step <ArrowRight size={13} />
            </button>
            <Leaf className="note-leaf" size={86} strokeWidth={0.6} />
          </div>

          <button
            className={`nav-item ${page === 'profile' ? 'active' : ''}`}
            onClick={() => onNavigate('/app/profile')}
            type="button"
          >
            <Settings size={18} strokeWidth={1.7} />
            Preferences
          </button>
          <button
            className="nav-item"
            onClick={() => onOpenModal('help')}
            type="button"
          >
            <HelpCircle size={18} strokeWidth={1.7} />
            Help & feedback
            <ArrowUpRight size={13} className="nav-arrow" />
          </button>

          <button
            className="guest-profile"
            onClick={() => onOpenModal('account')}
            type="button"
          >
            <span className="avatar">
              {prefs.name ? prefs.name[0].toUpperCase() : 'G'}
            </span>
            <span>
              <strong>{prefs.name || 'Guest explorer'}</strong>
              <small>Just looking. Always welcome.</small>
            </span>
            <ChevronDown size={13} />
          </button>
        </div>
      </aside>
    </>
  );
}
