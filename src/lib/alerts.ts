import type { Alert, AlertThresholds, Personnel, PersonStatus } from '../types';

export function hoursSince(iso: string, now = Date.now()): number {
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? Infinity : (now - t) / 3600_000;
}

// Builds the alert list for one person from the current thresholds.
export function getAlertsFor(p: Personnel, t: AlertThresholds, now = Date.now()): Alert[] {
  const alerts: Alert[] = [];
  const add = (level: Alert['level'], message: string) =>
    alerts.push({ personId: p.id, personName: p.name, level, message });

  // Health
  if (p.healthStatus === 'Critical') add('critical', 'Health status marked Critical');
  const spo2 = p.vitalSigns.bloodOxygen;
  if (spo2 < t.minOxygen - 5) add('critical', `Blood oxygen very low (${spo2}%)`);
  else if (spo2 < t.minOxygen) add('warning', `Blood oxygen below ${t.minOxygen}% (${spo2}%)`);
  const hr = p.vitalSigns.heartRate;
  if (hr > t.maxHeartRate + 20) add('critical', `Heart rate very high (${hr} bpm)`);
  else if (hr > t.maxHeartRate) add('warning', `Heart rate above ${t.maxHeartRate} bpm (${hr} bpm)`);
  if (p.vitalSigns.bodyTemperature < 35) add('critical', `Possible hypothermia (${p.vitalSigns.bodyTemperature}°C)`);
  else if (p.vitalSigns.bodyTemperature > 38.5) add('warning', `Fever (${p.vitalSigns.bodyTemperature}°C)`);
  if (p.altitude > t.maxAltitude) add('warning', `Above max altitude of ${t.maxAltitude} m (${p.altitude} m)`);

  // Equipment
  if (p.equipment.radioStatus === 'Offline') add('critical', 'Radio offline');
  else if (p.equipment.radioStatus === 'Intermittent') add('warning', 'Radio connection intermittent');
  if (p.equipment.gpsStatus === 'Disconnected') add('critical', 'GPS disconnected');
  else if (p.equipment.gpsStatus === 'Weak Signal') add('warning', 'GPS signal weak');
  if (p.equipment.batteryLevel < t.minBattery) add('warning', `Battery low (${p.equipment.batteryLevel}%)`);
  if (p.equipment.oxygenLevel < 25) add('critical', `Oxygen supply low (${p.equipment.oxygenLevel}%)`);

  // Environment
  if (p.environmentalData.temperature < t.minTemperature)
    add('critical', `Extreme cold (${p.environmentalData.temperature}°C)`);
  if (p.environmentalData.visibility < t.minVisibility)
    add('critical', `Dangerous visibility (${p.environmentalData.visibility} m)`);
  if (p.environmentalData.windSpeed > t.maxWindSpeed)
    add('warning', `High wind (${p.environmentalData.windSpeed} km/h)`);

  // Deployment
  if (p.deploymentDuration > t.maxDeploymentDays)
    add('warning', `Deployed ${p.deploymentDuration} days (limit ${t.maxDeploymentDays})`);
  const hrs = hoursSince(p.lastCheckIn, now);
  if (hrs > t.maxHoursSinceCheckIn) add('warning', `No check-in for ${Math.floor(hrs)} h`);

  return alerts;
}

export function getAllAlerts(personnel: Personnel[], t: AlertThresholds): Alert[] {
  const now = Date.now();
  const all = personnel.flatMap((p) => getAlertsFor(p, t, now));
  // Critical first
  return all.sort((a, b) => (a.level === b.level ? 0 : a.level === 'critical' ? -1 : 1));
}

export function statusFromAlerts(alerts: Alert[]): PersonStatus {
  if (alerts.some((a) => a.level === 'critical')) return 'critical';
  if (alerts.length > 0) return 'warning';
  return 'ok';
}

export function formatRelative(iso: string): string {
  const hrs = hoursSince(iso);
  if (!Number.isFinite(hrs)) return 'unknown';
  if (hrs < 1 / 60) return 'just now';
  if (hrs < 1) return `${Math.floor(hrs * 60)} min ago`;
  if (hrs < 48) return `${Math.floor(hrs)} h ago`;
  return `${Math.floor(hrs / 24)} days ago`;
}
