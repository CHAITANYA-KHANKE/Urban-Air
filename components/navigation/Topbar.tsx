import React from 'react';
import { Menu, ChevronRight, MapPin, ChevronDown, Bell } from 'lucide-react';
import type { City, Preferences } from '../types';
import { Pill } from '../ui';

interface TopbarProps {
  pageTitle: string;
  city: City;
  prefs: Preferences;
  mobile: boolean;
  onToggleMobile: () => void;
  onOpenModal: (modal: string) => void;
  onNavigate: (path: string) => void;
}

export function Topbar({
  pageTitle,
  city,
  prefs,
  mobile,
  onToggleMobile,
  onOpenModal,
  onNavigate,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="breadcrumb">
        <button
          className="mobile-menu icon-btn"
          aria-label="Open navigation"
          aria-expanded={mobile}
          onClick={onToggleMobile}
          type="button"
        >
          <Menu size={22} />
        </button>
        <span>My workspace</span>
        <ChevronRight size={13} />
        <strong>{pageTitle}</strong>
      </div>

      <div className="topbar-actions">
        <button
          className="location-button"
          onClick={() => onOpenModal('city')}
          type="button"
          aria-label={`Current location: ${city.name}. Click to change city.`}
        >
          <MapPin size={15} />
          <span>
            {city.name}
            {city.country
              ? `, ${city.country}`
              : city.region.includes('India')
              ? ', India'
              : ''}
          </span>
          <ChevronDown size={12} />
        </button>

        <span className="topbar-divider" />

        <button
          className="icon-btn notification-button"
          aria-label="Data and privacy notices"
          onClick={() => onOpenModal('notices')}
          type="button"
        >
          <Bell size={18} />
          <i />
        </button>

        <button
          className="top-avatar"
          onClick={() => onNavigate('/app/profile')}
          aria-label="Your preferences"
          type="button"
        >
          {prefs.name ? prefs.name[0].toUpperCase() : 'G'}
        </button>

        <Pill kind="neutral">Guest mode</Pill>
      </div>
    </header>
  );
}
