export const K_FINDING_PREFIX = 'citewatch-finding:';
export const K_QUEUE_PREFIX = 'citewatch-queue:';
export const K_BP = 'citewatch-blueprint';
export const K_ALERTS = 'citewatch-alerts';
export const K_SETTINGS = 'citewatch-settings';
export const K_SESSION = 'citewatch-session';

export function userFindingPrefix(userId) {
  return `citewatch-${userId}-finding:`;
}

export function userQueuePrefix(userId) {
  return `citewatch-${userId}-queue:`;
}

export function userBlueprintKey(userId) {
  return `citewatch-${userId}-blueprint`;
}

export function userAlertsKey(userId) {
  return `citewatch-${userId}-alerts`;
}

export function userSettingsKey(userId) {
  return `citewatch-${userId}-settings`;
}

export function userActiveTabKey(userId) {
  return `citewatch-${userId}-activetab`;
}

export const DEMO_ACCOUNTS = [
  {
    user: 'super',
    passHash: 'd3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791',
    role: 'Superintendent',
    name: 'Alex Rivera',
  },
  {
    user: 'safety',
    passHash: 'd3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791',
    role: 'Safety Officer',
    name: 'Jordan Lee',
  },
  {
    user: 'crew',
    passHash: 'd3ad9315b7be5dd53b31a273b3b3aba5defe700808305aa16a3062b76658a791',
    role: 'Field Crew',
    name: 'Sam Ortiz',
  },
];

export const ROLE_TABS = {
  Superintendent: ['dashboard', 'capture', 'feed', 'blueprint', 'alerts'],
  'Safety Officer': ['dashboard', 'capture', 'feed', 'blueprint', 'alerts'],
  'Field Crew': ['dashboard', 'capture', 'feed'],
};

export const HAZARDS = [
  {
    id: 'fall',
    standard: '1926.501',
    title: 'Fall protection — missing guardrail or arrest system',
    severity: 'critical',
    citations: 5914,
    keys: ['guardrail', 'edge', 'opening', 'hole', 'unprotected', 'fall arrest', 'harness', 'tie off', 'roof edge', 'skylight', '6 feet'],
  },
  {
    id: 'ladder',
    standard: '1926.1053',
    title: 'Ladder hazard — improper extension or damage',
    severity: 'high',
    citations: 2405,
    keys: ['ladder', 'rung', 'side rail', 'broken step', 'extension'],
  },
  {
    id: 'scaffold',
    standard: '1926.451',
    title: 'Scaffold hazard — missing guardrail or unsafe access',
    severity: 'high',
    citations: 1905,
    keys: ['scaffold', 'cross brace', 'mud sill', 'plank', 'platform'],
  },
  {
    id: 'ppe',
    standard: '1926.102',
    title: 'PPE gap — missing eye or face protection',
    severity: 'medium',
    citations: 1665,
    keys: ['goggles', 'eye protection', 'face shield', 'grinding', 'cutting', 'flying particle', 'no ppe'],
  },
  {
    id: 'hazcom',
    standard: '1910.1200',
    title: 'Hazard communication — unlabeled container',
    severity: 'medium',
    citations: 2546,
    keys: ['unlabeled', 'no label', 'chemical', 'drum', 'sds', 'safety data sheet', 'container'],
  },
];

export const SEV_LABEL = { critical: 'Critical', high: 'High', medium: 'Medium' };
export const SEV_ORDER = { critical: 0, high: 1, medium: 2 };

export const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'capture', label: 'Capture' },
  { id: 'feed', label: 'Findings feed' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'alerts', label: 'Alerts' },
];
