import type { AlertThresholds, Personnel, Session } from '../types';
import { createSeedData } from '../data/seed';

// Everything is kept in the browser so the app works with no server and no network.
const KEYS = {
  personnel: 'ams.personnel',
  thresholds: 'ams.thresholds',
  session: 'ams.session',
};

export const DEFAULT_THRESHOLDS: AlertThresholds = {
  minOxygen: 90,
  maxHeartRate: 110,
  minTemperature: -30,
  maxAltitude: 5500,
  minBattery: 20,
  minVisibility: 500,
  maxWindSpeed: 50,
  maxDeploymentDays: 60,
  maxHoursSinceCheckIn: 24,
};

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function loadPersonnel(): Personnel[] {
  const saved = readJson<Personnel[]>(localStorage, KEYS.personnel);
  return Array.isArray(saved) ? saved : createSeedData();
}

export function savePersonnel(personnel: Personnel[]) {
  localStorage.setItem(KEYS.personnel, JSON.stringify(personnel));
}

export function loadThresholds(): AlertThresholds {
  const saved = readJson<Partial<AlertThresholds>>(localStorage, KEYS.thresholds);
  return { ...DEFAULT_THRESHOLDS, ...saved };
}

export function saveThresholds(thresholds: AlertThresholds) {
  localStorage.setItem(KEYS.thresholds, JSON.stringify(thresholds));
}

// The login session lives in sessionStorage, so closing the tab logs you out.
export function loadSession(): Session | null {
  return readJson<Session>(sessionStorage, KEYS.session);
}

export function saveSession(session: Session | null) {
  if (session) sessionStorage.setItem(KEYS.session, JSON.stringify(session));
  else sessionStorage.removeItem(KEYS.session);
}

// Basic shape check for files brought in with "Import".
export function isPersonnelList(value: unknown): value is Personnel[] {
  return (
    Array.isArray(value) &&
    value.every(
      (p) =>
        p &&
        typeof p === 'object' &&
        typeof p.id === 'string' &&
        typeof p.name === 'string' &&
        typeof p.vitalSigns === 'object' &&
        typeof p.equipment === 'object' &&
        typeof p.environmentalData === 'object' &&
        typeof p.medicalHistory === 'object' &&
        typeof p.emergencyContact === 'object',
    )
  );
}
