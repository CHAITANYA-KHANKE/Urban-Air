/**
 * Educational fallback knowledge and medical safety routing.
 */

export function generalGuide(message: string): string {
  const m = message.toLowerCase();

  // 1. Acute Medical Emergency Interceptor
  if (/chest pain|can't breathe|cannot breathe|severe.*breath|blue lips|unconscious/.test(m)) {
    return 'Severe breathing difficulty or chest pain needs urgent medical attention. Contact your local emergency number (112 if you are in India) or seek emergency care now. This assistant cannot assess symptoms or provide treatment.';
  }

  // 2. Clinical Symptom & Prescription Guardrail
  if (/medicin|diagnos|inhaler|asthma|cough|treat|dosage|prescription/.test(m)) {
    return 'I can provide environmental advice to help reduce exposure, but I cannot diagnose medical conditions or recommend medications. Always consult a qualified healthcare provider and continue using any prescribed inhalers or treatments as directed. Seek urgent medical care if you experience acute distress.\n\nKey exposure reduction: eliminate indoor smoke sources, damp-dust surfaces, and check official air quality advisories before stepping outdoors.';
  }

  // 3. Indoor Air Hacks, Plants, Fragrances, & Purification
  if (/plant|candle|incense|fragrance|dhoop|purifier|hepa|filter/.test(m)) {
    return 'Scientific consensus indicates that common indoor potted plants do not meaningfully remove PM2.5 in living spaces. Scented candles, dhoop, and incense are direct sources of fine particulate matter and volatile organic compounds.\n\n1. Source Control: Extinguish open combustion and use exhaust hoods while cooking.\n2. Certified Filtration: If purchasing an air cleaner, choose a certified true mechanical HEPA unit sized to your room CADR. Avoid ionizing or ozone-generating machines.\n3. Kitchen Ventilation: Vent cooking fumes directly outdoors. Never block appliance safety flues.\n\nWhy: Controlling or removing pollutants at their source is proven to be far more effective than trying to filter heavily contaminated air.';
  }

  // 4. Outdoor Exercise, Schools, & Sensitive Groups
  if (/walk|run|exercise|school|outside|outdoor|jogging|cycling/.test(m)) {
    return 'When planning outdoor activities during high smog periods:\n\n1. Check current hourly AQI trends: Early mornings during winter inversions often trap the heaviest surface smog; mid-afternoons may occasionally see better atmospheric mixing.\n2. Sensitive Groups: Children, pregnant women, elderly individuals, and asthmatic patients should shift strenuous workouts indoors when AQI exceeds 150 (US AQI) or 200 (CPCB AQI).\n3. Corridor Selection: Walk or commute on tree-lined neighborhood lanes rather than walking immediately adjacent to congested vehicle corridors.\n\nWhy: Heavy physical exertion increases your respiration volume by 3–5x, multiplying the total dose of particulates deposited deep in your lungs.';
  }

  // 5. Daily Commute Optimization
  if (/commut|bus|car|bike|route|travel|traffic|metro/.test(m)) {
    return 'Practical lower-exposure commuting tips:\n\n1. Public / Rail Transit: Electric metro and commuter trains generally have significantly lower cabin exposure compared to walking along traffic-choked roads.\n2. Motorists: Keep car windows rolled up and switch HVAC to internal air recirculation when stuck in bumper-to-bumper traffic.\n3. Two-Wheelers / Pedestrians: Avoid waiting directly in vehicle exhaust plumes at traffic signals.\n\nWhy: Traffic congestion concentrates toxic black carbon and nitrogen oxides within 10 meters of tailpipes.';
  }

  // 6. Impact Calculations & Realistic Expectations
  if (/saving|percent|co2|reduction|impact|guarantee/.test(m)) {
    return 'Defensible air-quality improvements require honest baselines:\n\n• Personal Exposure: Route changes and indoor source control can realistically cut personal PM2.5 inhalation by 25–50%.\n• Community Emissions: Opting for public transit or skipping personal vehicle trips lowers local emissions, though ambient city-wide AQI depends on broader regional meteorological factors.\n• Realistic Claims: No single indoor hack or device guarantees zero risk without addressing outdoor infiltration.';
  }

  // 7. General Balanced Smog Defense
  return 'Here are four practical, science-backed steps for managing urban smog:\n\n1. Eliminate Indoor Sources: Stop burning incense, dhoop, or candles indoors. Always run exhaust fans while frying or roasting.\n2. Wet Dusting: Wipe floors and surfaces with a damp mop instead of dry brooms to prevent settled dust from becoming airborne again.\n3. Window Discipline: Keep windows sealed during peak smog spikes (often late evening to early morning) and ventilate briefly during sunny, breezy afternoons if air clears.\n4. Protect Vulnerable Household Members: Keep physical play for young children indoors when advisories warn of severe smog.\n\nWhy: Proactive exposure avoidance and source elimination provide reliable protection without requiring expensive equipment.';
}
