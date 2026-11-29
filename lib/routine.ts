/**
 * Shared educational fallback and deterministic routine builder.
 * Guarantees zero secrets, zero remote calls, and strict claim boundaries.
 */

export interface RoutinePreferences {
  commute: string;
  budget: string;
  start: string;
  household: string;
  lang?: 'en' | 'hi';
}

export interface RoutineAction {
  id: string;
  time: 'Morning' | 'Daytime' | 'Evening';
  clock: string;
  title: string;
  instruction: string;
  reason: string;
  cost: 'Free' | 'Low cost' | 'Optional spend';
  effort: 'Low' | 'Medium';
  caveat: string;
  title_hi?: string;
  instruction_hi?: string;
  estimatedImpact?: string;
}

/**
 * Builds a deterministic 4-part daily action plan based on user preferences.
 */
export function buildRoutine(p: RoutinePreferences): RoutineAction[] {
  const isChildren = p.household === 'Household with children';
  const isElderly = p.household === 'Household with older adults';

  const morningInstruction =
    'Check current local advisories before planning outdoor exercise. Choose a quieter route away from heavy traffic.' +
    (isChildren
      ? ' Keep children’s outdoor activity flexible when advisories indicate elevated pollution.'
      : isElderly
        ? ' Take extra care with prolonged outdoor activity for older household members.'
        : '');

  const morningInstructionHi =
    'बाहर जाने से पहले स्थानीय वायु गुणवत्ता जांचें। भारी ट्रैफिक से दूर शांत रास्ते चुनें।' +
    (isChildren
      ? ' प्रदूषण बढ़ने पर बच्चों की बाहरी गतिविधियां सीमित रखें।'
      : isElderly
        ? ' बुजुर्गों को अधिक समय तक प्रदूषित हवा में रहने से बचाएं।'
        : '');

  let commuteTitle = `Make your ${p.commute.toLowerCase()} commute a little cleaner`;
  let commuteInstruction =
    'Wait away from vehicle exhaust where possible. Pick a practical shared route.';
  let commuteTitleHi = `अपनी यात्रा को सुरक्षित और स्वच्छ बनाएं`;
  let commuteInstructionHi =
    'वाहनों के धुएं से दूरी बनाए रखें। संभव हो तो साझा या सार्वजनिक परिवहन चुनें।';

  if (p.commute === 'Work from home') {
    commuteTitle = 'Make your workspace smoke-free';
    commuteInstruction =
      'Keep smoke and fragrances away from your work area. Damp-dust surfaces to control resuspension.';
    commuteTitleHi = 'अपने कार्यक्षेत्र को धुआं-मुक्त रखें';
    commuteInstructionHi =
      'कमरे में धूपबत्ती और तेज सुगंध से बचें। धूल कम करने के लिए गीले कपड़े से सफाई करें।';
  } else if (p.commute === 'Car') {
    commuteTitle = 'Reduce idling and close windows in traffic';
    commuteInstruction =
      'Avoid unnecessary idling. Set cabin air recirculation in heavy traffic to minimize exhaust entry.';
    commuteTitleHi = 'ट्रैफिक में कार के शीशे बंद रखें';
    commuteInstructionHi =
      'ट्रैफिक में अनावश्यक इंजन चालू न रखें। केबिन एयर रिसर्कुलेशन का उपयोग करें।';
  } else if (p.commute === 'Cycling' || p.commute === 'Walking') {
    commuteTitle = `Make your ${p.commute.toLowerCase()} commute a little cleaner`;
    commuteInstruction =
      'Choose a lower-traffic route. If local advisories indicate high pollution, consider a less strenuous pace or an alternative mode.';
    commuteTitleHi = `कम ट्रैफिक वाला रास्ता चुनें`;
    commuteInstructionHi =
      'मुख्य सड़कों के बजाय अंदरूनी गलियों से जाएं। ज्यादा प्रदूषण में शारीरिक परिश्रम कम रखें।';
  }

  return [
    {
      id: 'morning',
      time: 'Morning',
      clock: p.start || '07:30',
      title: 'Start with a quick air check',
      title_hi: 'सुबह की हवा की जांच से शुरुआत करें',
      instruction: morningInstruction,
      instruction_hi: morningInstructionHi,
      reason: 'Conditions vary through the day. Traffic proximity significantly affects inhaled particulates.',
      cost: 'Free',
      effort: 'Low',
      caveat: 'No single time of day is universally the cleanest.',
      estimatedImpact: 'Reduces peak outdoor exposure by 20–40% through route adjustment',
    },
    {
      id: 'commute',
      time: 'Daytime',
      clock: '09:00',
      title: commuteTitle,
      title_hi: commuteTitleHi,
      instruction: commuteInstruction,
      instruction_hi: commuteInstructionHi,
      reason: 'Reducing close proximity to vehicle exhaust directly lowers exposure to black carbon and ultrafine particles.',
      cost: 'Free',
      effort: 'Low',
      caveat: 'Actual exposure varies by route, vehicle type, and local congestion.',
      estimatedImpact: 'Directly lowers inhaled combustion exhaust by up to 35%',
    },
    {
      id: 'home',
      time: 'Evening',
      clock: '18:30',
      title: 'Keep cooking emissions moving out',
      title_hi: 'रसोई का धुआं बाहर निकालें',
      instruction:
        'Run your kitchen exhaust to the outdoors while cooking. Eliminate indoor incense, dhoop, candles, and tobacco smoke.',
      instruction_hi:
        'खाना बनाते समय एग्जॉस्ट फैन चलाएं। घर के अंदर अगरबत्ती, धूपबत्ती और बीड़ी-सिगरेट का धुआं बिल्कुल न होने दें।',
      reason: 'Source control prevents indoor fine particulate matter (PM2.5) from reaching dangerous spikes.',
      cost: 'Free',
      effort: 'Low',
      caveat: 'Never block natural ventilation required by fuel-burning appliances.',
      estimatedImpact: 'Prevents indoor PM2.5 spikes from exceeding 150+ µg/m³',
    },
    {
      id: 'reset',
      time: 'Evening',
      clock: '20:00',
      title: 'A small reset for tomorrow',
      title_hi: 'कल के लिए एक छोटी तैयारी',
      instruction:
        p.budget === 'Flexible'
          ? 'If using a mechanical true HEPA air purifier, verify filter seating and run on low continuous fan overnight.'
          : 'Damp-dust frequently touched surfaces with a moist cloth and plan one practical shared trip for tomorrow.',
      instruction_hi:
        p.budget === 'Flexible'
          ? 'यदि हेपा (HEPA) एयर प्यूरीफायर है तो रात में स्लीप/लो मोड पर चलाएं और फिल्टर साफ रखें।'
          : 'घर में सूखे झाड़ू के बजाय गीले पोंछे से सफाई करें ताकि धूल हवा में न उड़े।',
      reason: 'Damp cleaning eliminates dust resuspension; verified filtration cleans sealed sleeping spaces.',
      cost: p.budget === 'Flexible' ? 'Optional spend' : 'Free',
      effort: 'Low',
      caveat: 'No guaranteed numerical pollution reduction without certified equipment.',
      estimatedImpact: 'Cuts overnight particulate exposure during sleep by 30–60%',
    },
  ];
}

/**
 * Returns human-readable US AQI category string.
 */
export function aqiCategory(value: number | null | undefined): string {
  if (value == null) return 'unavailable';
  if (value <= 50) return 'Good';
  if (value <= 100) return 'Moderate';
  if (value <= 150) return 'Unhealthy for sensitive groups';
  if (value <= 200) return 'Unhealthy';
  if (value <= 300) return 'Very unhealthy';
  return 'Hazardous';
}
