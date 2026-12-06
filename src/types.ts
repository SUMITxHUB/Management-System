export interface Personnel {
  id: string;
  name: string;
  rank: string;
  unit: string;
  location: string;
  altitude: number;
  healthStatus: HealthStatus;
  vitalSigns: {
    heartRate: number;
    bloodOxygen: number;
    bodyTemperature: number;
    bloodPressure: string;
  };
  lastCheckIn: string;
  specialization: string;
  deploymentDuration: number;
  equipment: {
    oxygenLevel: number;
    radioStatus: RadioStatus;
    gpsStatus: GpsStatus;
    batteryLevel: number;
  };
  medicalHistory: {
    conditions: string[];
    medications: string[];
    lastCheckup: string;
  };
  environmentalData: {
    temperature: number;
    windSpeed: number;
    visibility: number;
    weatherCondition: string;
  };
  acclimatizationStatus: AcclimatizationStatus;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
}

export const HEALTH_STATUSES = ['Good', 'Fair', 'Critical'] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];

export const RADIO_STATUSES = ['Operational', 'Intermittent', 'Offline'] as const;
export type RadioStatus = (typeof RADIO_STATUSES)[number];

export const GPS_STATUSES = ['Connected', 'Weak Signal', 'Disconnected'] as const;
export type GpsStatus = (typeof GPS_STATUSES)[number];

export const ACCLIMATIZATION_STATUSES = [
  'Not Started',
  'Acclimatizing',
  'Fully Acclimatized',
  'At Risk',
] as const;
export type AcclimatizationStatus = (typeof ACCLIMATIZATION_STATUSES)[number];

export const WEATHER_CONDITIONS = [
  'Clear',
  'Partly Cloudy',
  'Cloudy',
  'Snow',
  'Blizzard',
  'Fog',
] as const;

export type Role = 'admin' | 'viewer';

export interface Session {
  username: string;
  role: Role;
}

export interface AlertThresholds {
  minOxygen: number;
  maxHeartRate: number;
  minTemperature: number;
  maxAltitude: number;
  minBattery: number;
  minVisibility: number;
  maxWindSpeed: number;
  maxDeploymentDays: number;
  maxHoursSinceCheckIn: number;
}

export type AlertLevel = 'critical' | 'warning';

export interface Alert {
  personId: string;
  personName: string;
  level: AlertLevel;
  message: string;
}

export type PersonStatus = 'ok' | 'warning' | 'critical';
