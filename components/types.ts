import type { LucideIcon } from 'lucide-react';
import type { RoutineAction } from '../lib/routine';

export type City = {
  name: string;
  region: string;
  lat: number;
  lon: number;
  country?: string;
  countryCode?: string;
  timezone?: string;
};

export type Preferences = {
  name: string;
  commute: 'Public transport' | 'Car' | 'Walking' | 'Cycling' | 'Work from home';
  budget: 'No-cost first' | 'Low-cost options' | 'Flexible';
  start: string;
  household: 'General household' | 'Household with children' | 'Household with older adults' | 'Prefer not to say';
  lang?: 'en' | 'hi';
};

export type Pollutants = {
  pm25?: number | null;
  pm10?: number | null;
  no2?: number | null;
  o3?: number | null;
};

export type HourlyForecast = {
  time: string;
  aqi: number;
  pm25?: number;
  pm10?: number;
};

export type HourlyPoint = {
  time: string;
  value: number | null;
};

export type AirData = {
  status: 'modelled' | 'stale' | 'unavailable';
  value?: number | null;
  cpcb?: {
    aqi: number;
    category: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe';
    color: string;
    bg: string;
  } | null;
  source?: string;
  standard?: string;
  observedAt?: string;
  fetchedAt?: string;
  validAt?: string;
  timezone?: string;
  pollutants?: Pollutants;
  hours?: HourlyPoint[];
  hourly?: HourlyForecast[];
  attribution?: string;
  dailySummary?: string;
};

export type SwapItem = {
  id: string;
  category: 'Commute' | 'Home' | 'Energy' | 'Waste';
  icon: LucideIcon;
  title: string;
  desc: string;
  why: string;
  cost: string;
  step: string;
};

export type KnowledgeArticle = {
  title: string;
  tag: string;
  icon: LucideIcon;
  text: string;
  url: string;
};

export type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
  context?: string;
};

export type ApiStatus = {
  aiConfigured?: boolean;
  unavailable?: boolean;
  airProvider?: string;
  airKeyRequired?: boolean;
  defaultLocation?: string;
  autoLocation?: boolean;
};

export type SavedRoutine = {
  id: number;
  city: string;
  date: string;
  actions: RoutineAction[];
  planContext?: string;
  planGeneratedAt?: string;
};

export type GeneratedRoutine = {
  mode: 'ai' | 'guide';
  actions: RoutineAction[];
  context: string;
  generatedAt?: string;
  dataContext?: {
    source?: string;
    validAt?: string;
  };
  signature?: string;
};
