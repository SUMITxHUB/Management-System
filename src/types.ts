export interface Personnel {
  id: string;
  name: string;
  rank: string;
  unit: string;
  location: string;
  altitude: number;
  healthStatus: string;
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
    radioStatus: string;
    gpsStatus: string;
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
  acclimatizationStatus: string;
  emergencyContact: {
    name: string;
    relation: string;
    phone: string;
  };
}

export interface AdminCredentials {
  username: string;
  password: string;
}

export interface AlertThresholds {
  minOxygen: number;
  maxHeartRate: number;
  minTemperature: number;
  maxAltitude: number;
}