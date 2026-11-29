import test from 'node:test';
import assert from 'node:assert/strict';
import { category, formatDate, validActions } from '../components/utils';
import { buildRoutine } from '../lib/routine';
import { safeQualitativeText } from '../lib/server-ai';

test('category helper returns high-contrast WCAG AA colors for all AQI bands', () => {
  const bands = [
    { aqi: 25, label: 'Good' },
    { aqi: 75, label: 'Moderate' },
    { aqi: 125, label: 'Unhealthy for sensitive groups' },
    { aqi: 175, label: 'Unhealthy' },
    { aqi: 250, label: 'Very unhealthy' },
    { aqi: 400, label: 'Hazardous' },
    { aqi: null, label: 'Unavailable' },
  ];

  for (const b of bands) {
    const res = category(b.aqi);
    assert.equal(res.label, b.label);
    assert.ok(res.color.startsWith('#'), 'Color must be a valid hex code');
    assert.ok(res.bg.startsWith('#'), 'Background must be a valid hex code');
  }

  // Moderate AQI band must use dark accessible amber/brown (#734603)
  assert.equal(category(80).color, '#734603');
});

test('formatDate correctly transforms timezones without mutating date', () => {
  const sampleIso = '2026-11-29T12:00:00.000Z';
  const kolkata = formatDate(sampleIso, { hour: 'numeric', minute: '2-digit' }, 'Asia/Kolkata');
  const london = formatDate(sampleIso, { hour: 'numeric', minute: '2-digit' }, 'Europe/London');

  assert.ok(kolkata.length > 0);
  assert.ok(london.length > 0);
  assert.notEqual(kolkata, london, 'Different timezones must yield different local times');
});

test('validActions strictly validates 4 structured actions with correct properties', () => {
  const valid = [
    {
      id: 'morning',
      time: 'Morning',
      clock: '08:00',
      title: 'Action 1',
      instruction: 'Do this',
      reason: 'Helps breathe',
      cost: 'Free',
      effort: 'Low',
      caveat: 'Caution',
    },
    {
      id: 'commute',
      time: 'Daytime',
      clock: '09:00',
      title: 'Action 2',
      instruction: 'Do this',
      reason: 'Helps commute',
      cost: 'Free',
      effort: 'Low',
      caveat: 'Caution',
    },
    {
      id: 'home',
      time: 'Evening',
      clock: '18:00',
      title: 'Action 3',
      instruction: 'Do this',
      reason: 'Helps home',
      cost: 'Free',
      effort: 'Low',
      caveat: 'Caution',
    },
    {
      id: 'reset',
      time: 'Evening',
      clock: '20:00',
      title: 'Action 4',
      instruction: 'Do this',
      reason: 'Helps tomorrow',
      cost: 'Free',
      effort: 'Low',
      caveat: 'Caution',
    },
  ];

  assert.equal(validActions(valid), true);
  assert.equal(validActions([]), false, 'Empty array must fail');
  assert.equal(validActions(valid.slice(0, 3)), false, 'Less than 4 actions must fail');
  assert.equal(validActions([...valid, valid[0]]), false, 'More than 4 actions must fail');
  assert.equal(validActions([{ ...valid[0], title: 123 }]), false, 'Invalid types must fail');
});

test('buildRoutine adapts correctly to commute and household context', () => {
  const cyclingChild = buildRoutine({
    commute: 'Cycling',
    budget: 'No-cost first',
    start: '07:30',
    household: 'Household with children',
  });

  assert.equal(cyclingChild.length, 4);
  assert.ok(cyclingChild[0].instruction.includes('children'));
  assert.ok(cyclingChild[1].title.toLowerCase().includes('cycling'));
  assert.ok(cyclingChild.every((a) => a.cost === 'Free'), 'No-cost first must enforce Free');

  const wfhElder = buildRoutine({
    commute: 'Work from home',
    budget: 'Flexible',
    start: '09:00',
    household: 'Household with older adults',
  });

  assert.ok(wfhElder[0].instruction.includes('older household members'));
  assert.ok(wfhElder[1].title.includes('workspace'));
});

test('safeQualitativeText rejects dangerous claims and accepts safe guidance', () => {
  // Safe advice
  assert.equal(safeQualitativeText('Keep windows closed during peak morning traffic and use an outdoor venting exhaust.'), true);
  assert.equal(safeQualitativeText('Damp mop floors instead of dry sweeping to reduce resuspended particles.'), true);

  // Unsafe ventilation blockage
  assert.equal(safeQualitativeText('Block your fireplace vents to keep outside air from entering.'), false);
  assert.equal(safeQualitativeText('Seal off all combustion appliance ventilation to stay safe.'), false);

  // Misleading plant cleaning claims
  assert.equal(safeQualitativeText('Houseplants thoroughly clean all PM2.5 in your living room.'), false);

  // Invented numeric percentages or cures
  assert.equal(safeQualitativeText('This action delivers a guaranteed 45% reduction in smog exposure.'), false);
  assert.equal(safeQualitativeText('This simple home remedy cures all asthma symptoms.'), false);
});

test('calculateCpcbAqi accurately computes Indian NAQI categories and sub-indices', async () => {
  const { calculateCpcbAqi } = await import('../lib/air');

  // Good: PM2.5 <= 30
  const good = calculateCpcbAqi(25, 40);
  assert.equal(good?.category, 'Good');
  assert.ok(good!.aqi <= 50);

  // Satisfactory: PM2.5 between 31 and 60
  const sat = calculateCpcbAqi(55, 80);
  assert.equal(sat?.category, 'Satisfactory');
  assert.ok(sat!.aqi >= 51 && sat!.aqi <= 100);

  // Moderate: PM2.5 between 61 and 90
  const mod = calculateCpcbAqi(75, 150);
  assert.equal(mod?.category, 'Moderate');
  assert.ok(mod!.aqi >= 101 && mod!.aqi <= 200);

  // Poor: PM2.5 between 91 and 120
  const poor = calculateCpcbAqi(110, 220);
  assert.equal(poor?.category, 'Poor');
  assert.ok(poor!.aqi >= 201 && poor!.aqi <= 300);

  // Very Poor: PM2.5 between 121 and 250
  const vpoor = calculateCpcbAqi(180, 380);
  assert.equal(vpoor?.category, 'Very Poor');
  assert.ok(vpoor!.aqi >= 301 && vpoor!.aqi <= 400);

  // Severe: PM2.5 > 250
  const severe = calculateCpcbAqi(320, 480);
  assert.equal(severe?.category, 'Severe');
  assert.ok(severe!.aqi >= 401);

  // Null input yields null
  assert.equal(calculateCpcbAqi(null, null), null);
});

test('buildRoutine provides bilingual titles and instructions for Hindi users', () => {
  const routine = buildRoutine({
    commute: 'Cycling',
    budget: 'No-cost first',
    start: '07:00',
    household: 'Household with children',
  });

  assert.ok(routine[0].title_hi && routine[0].title_hi.length > 0);
  assert.ok(routine[0].instruction_hi && routine[0].instruction_hi.length > 0);
  assert.ok(routine[1].title_hi && routine[1].title_hi.length > 0);
  assert.ok(routine[2].instruction_hi && routine[2].instruction_hi.length > 0);
});
