import {
  LayoutDashboard,
  Sparkles,
  CalendarDays,
  House,
  Repeat2,
  Bus,
  Car,
  Flame,
  Sun,
  Trash2,
  Utensils,
  Wind,
} from 'lucide-react';
import type { City, Preferences, SwapItem, KnowledgeArticle } from './types';

export const nav = [
  { id: 'dashboard', title: 'Overview', icon: LayoutDashboard, path: '/app' },
  { id: 'assistant', title: 'Air assistant', icon: Sparkles, path: '/app/assistant' },
  { id: 'routine', title: 'My daily routine', icon: CalendarDays, path: '/app/routine' },
  { id: 'indoor', title: 'Indoor air coach', icon: House, path: '/app/indoor' },
  { id: 'swaps', title: 'Sustainable swaps', icon: Repeat2, path: '/app/swaps' },
];

export const cities: City[] = [
  {
    name: 'Pune',
    region: 'Maharashtra, India',
    country: 'India',
    countryCode: 'IN',
    timezone: 'Asia/Kolkata',
    lat: 18.5204,
    lon: 73.8567,
  },
  {
    name: 'New Delhi',
    region: 'Delhi, India',
    country: 'India',
    countryCode: 'IN',
    timezone: 'Asia/Kolkata',
    lat: 28.6139,
    lon: 77.209,
  },
  {
    name: 'Mumbai',
    region: 'Maharashtra, India',
    country: 'India',
    countryCode: 'IN',
    timezone: 'Asia/Kolkata',
    lat: 19.076,
    lon: 72.8777,
  },
  {
    name: 'Bengaluru',
    region: 'Karnataka, India',
    country: 'India',
    countryCode: 'IN',
    timezone: 'Asia/Kolkata',
    lat: 12.9716,
    lon: 77.5946,
  },
];

export const basePrefs: Preferences = {
  name: '',
  commute: 'Public transport',
  budget: 'No-cost first',
  start: '08:00',
  household: 'General household',
};

export const swapItems: SwapItem[] = [
  {
    id: 'bus',
    category: 'Commute',
    icon: Bus,
    title: 'One less solo car trip',
    desc: 'Try public transport or share a ride on a route that works for you.',
    why: 'Sharing a trip can lower per-person transport emissions. Benefits depend on occupancy and vehicle type.',
    cost: 'May save money',
    step: 'Find one practical bus or shared route for this week.',
  },
  {
    id: 'idle',
    category: 'Commute',
    icon: Car,
    title: 'Make waiting idle-free',
    desc: 'Turn off your engine when safely parked, rather than leaving it running.',
    why: 'Avoiding unnecessary idling reduces exhaust emitted at the source.',
    cost: 'No cost',
    step: 'Switch off when safely parked; follow traffic and vehicle safety guidance.',
  },
  {
    id: 'smoke',
    category: 'Home',
    icon: Flame,
    title: 'Skip the indoor incense',
    desc: 'Choose a smoke-free ritual instead of burning incense or candles.',
    why: 'Combustion releases particles indoors. Removing the source avoids adding that pollution.',
    cost: 'No cost',
    step: 'Try a non-burning ritual. Fragrances are not an air-cleaning substitute.',
  },
  {
    id: 'energy',
    category: 'Energy',
    icon: Sun,
    title: 'Let daylight do the work',
    desc: 'Use natural light when it is comfortable and practical.',
    why: 'Lower electricity use can reduce generation-related emissions, depending on your local energy mix.',
    cost: 'May save money',
    step: 'Switch off one unnecessary light during daytime.',
  },
  {
    id: 'waste',
    category: 'Waste',
    icon: Trash2,
    title: 'Never burn household waste',
    desc: 'Use municipal collection or appropriate recycling instead of burning.',
    why: 'Open burning releases particulate matter and potentially toxic gases into nearby air.',
    cost: 'No cost',
    step: 'Check local waste collection and sorting options.',
  },
  {
    id: 'cook',
    category: 'Home',
    icon: Utensils,
    title: 'Cook with lids when practical',
    desc: 'Use a lid and the right-sized pan while keeping necessary ventilation.',
    why: 'Efficient cooking can reduce fuel use. Exhaust ventilation is still important for cooking emissions.',
    cost: 'No cost',
    step: 'Match your next pan to the burner and use a lid where safe.',
  },
];

export const knowledgeArticles: KnowledgeArticle[] = [
  {
    title: 'AQI is a starting point, not the whole story.',
    tag: 'UNDERSTAND YOUR AIR',
    icon: Wind,
    text: `Air quality indices summarize pollution on a scale. US AQI and India’s CPCB AQI use different calculation methods and categories, so their numbers are not directly interchangeable.

Aeriq labels its index as US AQI. Our current provider supplies regional atmospheric model estimates, not a measurement outside your home. Local sources, traffic, terrain, and buildings can cause real conditions to differ.

Use official local advisories to guide important decisions, particularly for sensitive groups.`,
    url: 'https://www.airnow.gov/aqi/aqi-basics/',
  },
  {
    title: 'The most useful indoor air hack? Source control.',
    tag: 'A HEALTHIER HOME',
    icon: House,
    text: `Reduce indoor smoke from tobacco, incense, and candles. Use kitchen exhaust that vents outdoors while cooking, and maintain safe ventilation for fuel-burning appliances. Never block required combustion ventilation.

Damp cleaning can reduce the resuspension of settled dust. If considering an air cleaner, choose a properly sized mechanical filter such as HEPA and follow maintenance instructions. Avoid ozone-generating devices. Plants do not meaningfully clean particulate pollution in typical rooms.

Ventilation choices depend on indoor sources, outdoor conditions, and safety. There is no universal window-opening schedule.`,
    url: 'https://www.epa.gov/indoor-air-quality-iaq/improving-indoor-air-quality',
  },
  {
    title: 'Lower-emission doesn’t have to mean harder.',
    tag: 'SMALL, SUSTAINABLE CHOICES',
    icon: Repeat2,
    text: `A shared ride, an idle-free stop, or avoiding waste burning can reduce emissions at the source. The benefit depends on the baseline, vehicle, fuel, occupancy, and local conditions.

An individual habit cannot be promised to change city-wide AQI. We use qualitative impact descriptions instead of inventing carbon or particle savings.

Start with one feasible change and keep what works. Avoid increasing personal exposure through strenuous exercise along heavily trafficked roads during pollution episodes.`,
    url: 'https://www.epa.gov/transportation-air-pollution-and-climate-change',
  },
];
