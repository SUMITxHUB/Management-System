import React, { useState } from 'react';
import { Users, Mountain, Thermometer, MapPin, Plus, Edit2, Trash2, Heart, Wind, Radio, Battery, AlertTriangle, Clock, Shield, Activity, ThermometerSnowflake as ThermometerSnow, Eye, Signal, Wifi, CloudSnow, Compass } from 'lucide-react';
import type { Personnel } from '../types';
import { AddPersonnelModal } from './AddPersonnelModal';
import { EditPersonnelModal } from './EditPersonnelModal';

const mockData: Personnel[] = [
  {
    id: '1',
    name: 'Maj. Rajesh Kumar',
    rank: 'Major',
    unit: 'Mountain Division',
    location: 'Siachen Glacier',
    altitude: 5400,
    healthStatus: 'Good',
    vitalSigns: {
      heartRate: 82,
      bloodOxygen: 92,
      bodyTemperature: 36.8,
      bloodPressure: '120/80'
    },
    lastCheckIn: '2024-03-15T10:30:00',
    specialization: 'High Altitude Warfare',
    deploymentDuration: 45,
    equipment: {
      oxygenLevel: 75,
      radioStatus: 'Operational',
      gpsStatus: 'Connected',
      batteryLevel: 85
    },
    medicalHistory: {
      conditions: ['None'],
      medications: ['Acetazolamide'],
      lastCheckup: '2024-02-28'
    },
    environmentalData: {
      temperature: -25,
      windSpeed: 30,
      visibility: 800,
      weatherCondition: 'Snow'
    },
    acclimatizationStatus: 'Fully Acclimatized',
    emergencyContact: {
      name: 'Priya Kumar',
      relation: 'Spouse',
      phone: '+91-555-0123'
    }
  },
  {
    id: '2',
    name: 'Capt. Arjun Singh',
    rank: 'Captain',
    unit: 'Special Forces',
    location: 'Ladakh Region',
    altitude: 4800,
    healthStatus: 'Good',
    vitalSigns: {
      heartRate: 75,
      bloodOxygen: 94,
      bodyTemperature: 36.6,
      bloodPressure: '118/78'
    },
    lastCheckIn: '2024-03-15T11:15:00',
    specialization: 'Mountain Warfare',
    deploymentDuration: 30,
    equipment: {
      oxygenLevel: 85,
      radioStatus: 'Operational',
      gpsStatus: 'Connected',
      batteryLevel: 90
    },
    medicalHistory: {
      conditions: ['None'],
      medications: ['None'],
      lastCheckup: '2024-03-01'
    },
    environmentalData: {
      temperature: -20,
      windSpeed: 25,
      visibility: 1000,
      weatherCondition: 'Clear'
    },
    acclimatizationStatus: 'Fully Acclimatized',
    emergencyContact: {
      name: 'Ravi Singh',
      relation: 'Father',
      phone: '+91-555-0124'
    }
  },
  {
    id: '3',
    name: 'Lt. Aisha Patel',
    rank: 'Lieutenant',
    unit: 'Medical Corps',
    location: 'Kargil Sector',
    altitude: 4200,
    healthStatus: 'Good',
    vitalSigns: {
      heartRate: 78,
      bloodOxygen: 93,
      bodyTemperature: 36.7,
      bloodPressure: '115/75'
    },
    lastCheckIn: '2024-03-15T10:45:00',
    specialization: 'High Altitude Medicine',
    deploymentDuration: 15,
    equipment: {
      oxygenLevel: 90,
      radioStatus: 'Operational',
      gpsStatus: 'Connected',
      batteryLevel: 95
    },
    medicalHistory: {
      conditions: ['None'],
      medications: ['None'],
      lastCheckup: '2024-03-05'
    },
    environmentalData: {
      temperature: -18,
      windSpeed: 20,
      visibility: 1200,
      weatherCondition: 'Partly Cloudy'
    },
    acclimatizationStatus: 'Acclimatizing',
    emergencyContact: {
      name: 'Kabir Patel',
      relation: 'Brother',
      phone: '+91-555-0125'
    }
  }
];

export function Dashboard() {
  const [personnel, setPersonnel] = useState<Personnel[]>(mockData);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel | null>(null);
  const [selectedView, setSelectedView] = useState<'overview' | 'health' | 'equipment' | 'environment'>('overview');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');

  const handleAddPersonnel = (newPersonnel: Personnel) => {
    setPersonnel([...personnel, newPersonnel]);
  };

  const handleEditPersonnel = (updatedPersonnel: Personnel) => {
    setPersonnel(personnel.map(p => p.id === updatedPersonnel.id ? updatedPersonnel : p));
  };

  const handleDeletePersonnel = (id: string) => {
    if (window.confirm('Are you sure you want to delete this personnel record?')) {
      setPersonnel(personnel.filter(p => p.id !== id));
    }
  };

  const getStatusColor = (value: number, type: 'oxygen' | 'battery' | 'altitude' | 'temperature' | 'visibility'): string => {
    const thresholds = {
      oxygen: { warning: 90, danger: 85 },
      battery: { warning: 30, danger: 15 },
      altitude: { warning: 4500, danger: 5500 },
      temperature: { warning: -20, danger: -30 },
      visibility: { warning: 1000, danger: 500 }
    };

    const threshold = thresholds[type];
    if (type === 'oxygen' || type === 'battery' || type === 'visibility') {
      return value > threshold.warning ? 'text-green-500' :
             value > threshold.danger ? 'text-yellow-500' : 'text-red-500';
    } else if (type === 'temperature') {
      return value > threshold.warning ? 'text-green-500' :
             value > threshold.danger ? 'text-yellow-500' : 'text-red-500';
    } else {
      return value < threshold.warning ? 'text-green-500' :
             value < threshold.danger ? 'text-yellow-500' : 'text-red-500';
    }
  };

  const renderAlerts = () => {
    const alerts = personnel.flatMap(person => {
      const personAlerts = [];
      // Health Alerts
      if (person.vitalSigns.bloodOxygen < 85) {
        personAlerts.push({
          type: 'critical',
          message: `Critical: Low oxygen levels for ${person.name} (${person.vitalSigns.bloodOxygen}%)`
        });
      } else if (person.vitalSigns.bloodOxygen < 90) {
        personAlerts.push({
          type: 'warning',
          message: `Warning: Decreasing oxygen levels for ${person.name} (${person.vitalSigns.bloodOxygen}%)`
        });
      }

      // Equipment Alerts
      if (person.equipment.batteryLevel < 20) {
        personAlerts.push({
          type: 'warning',
          message: `Low battery for ${person.name}'s equipment (${person.equipment.batteryLevel}%)`
        });
      }
      if (person.equipment.radioStatus !== 'Operational') {
        personAlerts.push({
          type: 'critical',
          message: `Communication issue: ${person.name}'s radio is ${person.equipment.radioStatus}`
        });
      }

      // Environmental Alerts
      if (person.environmentalData.temperature < -30) {
        personAlerts.push({
          type: 'critical',
          message: `Extreme cold alert for ${person.name}'s location (${person.environmentalData.temperature}°C)`
        });
      }
      if (person.environmentalData.visibility < 500) {
        personAlerts.push({
          type: 'critical',
          message: `Dangerous visibility conditions for ${person.name} (${person.environmentalData.visibility}m)`
        });
      }
      if (person.environmentalData.windSpeed > 50) {
        personAlerts.push({
          type: 'warning',
          message: `High wind speeds at ${person.name}'s location (${person.environmentalData.windSpeed}km/h)`
        });
      }

      // Deployment Duration Alert
      if (person.deploymentDuration > 60) {
        personAlerts.push({
          type: 'warning',
          message: `Extended deployment: ${person.name} has been deployed for ${person.deploymentDuration} days`
        });
      }

      return personAlerts;
    });

    return alerts.length > 0 ? (
      <div className="space-y-4 mb-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <h3 className="text-lg font-semibold text-white">Active Alerts ({alerts.length})</h3>
          </div>
          <div className="space-y-2">
            {alerts.map((alert, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg ${
                  alert.type === 'critical'
                    ? 'bg-red-900/20 border border-red-700'
                    : 'bg-yellow-900/20 border border-yellow-700'
                }`}
              >
                <p className={`text-sm ${
                  alert.type === 'critical' ? 'text-red-400' : 'text-yellow-400'
                }`}>
                  {alert.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    ) : null;
  };

  const renderQuickStats = () => {
    const criticalHealth = personnel.filter(p => p.healthStatus === 'Critical').length;
    const avgAltitude = Math.round(personnel.reduce((acc, p) => acc + p.altitude, 0) / personnel.length);
    const avgTemp = Math.round(personnel.reduce((acc, p) => acc + p.environmentalData.temperature, 0) / personnel.length);
    const avgOxygen = Math.round(personnel.reduce((acc, p) => acc + p.vitalSigns.bloodOxygen, 0) / personnel.length);

    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-lg">
          <div className="flex items-center gap-4">
            <Activity className="h-8 w-8 text-red-500" />
            <div>
              <h3 className="text-white text-lg">Critical Status</h3>
              <p className="text-2xl font-bold text-red-500">{criticalHealth}</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg">
          <div className="flex items-center gap-4">
            <Mountain className="h-8 w-8 text-blue-500" />
            <div>
              <h3 className="text-white text-lg">Avg. Altitude</h3>
              <p className="text-2xl font-bold text-white">{avgAltitude}m</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg">
          <div className="flex items-center gap-4">
            <ThermometerSnow className="h-8 w-8 text-cyan-500" />
            <div>
              <h3 className="text-white text-lg">Avg. Temperature</h3>
              <p className="text-2xl font-bold text-white">{avgTemp}°C</p>
            </div>
          </div>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg">
          <div className="flex items-center gap-4">
            <Heart className="h-8 w-8 text-green-500" />
            <div>
              <h3 className="text-white text-lg">Avg. Blood Oxygen</h3>
              <p className="text-2xl font-bold text-white">{avgOxygen}%</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderDetailedStats = () => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-500" />
            Equipment Status
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>Radio Connectivity</span>
                <span className="text-green-500">92%</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full">
                <div className="h-2 bg-green-500 rounded-full" style={{ width: '92%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>GPS Signal</span>
                <span className="text-yellow-500">78%</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full">
                <div className="h-2 bg-yellow-500 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>Battery Status</span>
                <span className="text-red-500">15%</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full">
                <div className="h-2 bg-red-500 rounded-full" style={{ width: '15%' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-500" />
            Health Overview
          </h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700 p-3 rounded-lg">
                <div className="text-sm text-gray-400">Avg Heart Rate</div>
                <div className="text-xl font-bold text-white">82 BPM</div>
              </div>
              <div className="bg-gray-700 p-3 rounded-lg">
                <div className="text-sm text-gray-400">Avg Blood Oxygen</div>
                <div className="text-xl font-bold text-green-500">95%</div>
              </div>
              <div className="bg-gray-700 p-3 rounded-lg">
                <div className="text-sm text-gray-400">Body Temperature</div>
                <div className="text-xl font-bold text-white">36.6°C</div>
              </div>
              <div className="bg-gray-700 p-3 rounded-lg">
                <div className="text-sm text-gray-400">Blood Pressure</div>
                <div className="text-xl font-bold text-white">120/80</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <CloudSnow className="h-5 w-5 text-purple-500" />
            Environmental Conditions
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <ThermometerSnow className="h-5 w-5 text-cyan-500" />
                <span className="text-gray-300">Temperature</span>
              </div>
              <span className="text-lg font-semibold text-white">-25°C</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <Wind className="h-5 w-5 text-blue-500" />
                <span className="text-gray-300">Wind Speed</span>
              </div>
              <span className="text-lg font-semibold text-white">30 km/h</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <Eye className="h-5 w-5 text-green-500" />
                <span className="text-gray-300">Visibility</span>
              </div>
              <span className="text-lg font-semibold text-white">800m</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Mountain className="h-8 w-8 text-green-500" />
            <h1 className="text-xl font-bold text-white">High-Altitude Personnel Management</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <button
                onClick={() => setTimeRange('24h')}
                className={`px-3 py-1 rounded ${
                  timeRange === '24h' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                24h
              </button>
              <button
                onClick={() => setTimeRange('7d')}
                className={`px-3 py-1 rounded ${
                  timeRange === '7d' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                7d
              </button>
              <button
                onClick={() => setTimeRange('30d')}
                className={`px-3 py-1 rounded ${
                  timeRange === '30d' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                30d
              </button>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700"
            >
              <Plus className="h-5 w-5" />
              Add Personnel
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        {renderAlerts()}
        {renderQuickStats()}
        {renderDetailedStats()}
        
        <div className="bg-gray-800 rounded-lg overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-700">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Personnel Overview</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedView('overview')}
                  className={`px-4 py-2 rounded ${selectedView === 'overview' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setSelectedView('health')}
                  className={`px-4 py-2 rounded ${selectedView === 'health' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Health
                </button>
                <button
                  onClick={() => setSelectedView('equipment')}
                  className={`px-4 py-2 rounded ${selectedView === 'equipment' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Equipment
                </button>
                <button
                  onClick={() => setSelectedView('environment')}
                  className={`px-4 py-2 rounded ${selectedView === 'environment' ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Environment
                </button>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                  {selectedView === 'overview' && (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Rank</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Location</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Altitude</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                    </>
                  )}
                  {selectedView === 'health' && (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Blood Oxygen</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Heart Rate</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Temperature</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Blood Pressure</th>
                    </>
                  )}
                  {selectedView === 'equipment' && (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Oxygen Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Radio Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">GPS Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Battery Level</th>
                    </>
                  )}
                  {selectedView === 'environment' && (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Temperature</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Wind Speed</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Visibility</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Weather</th>
                    </>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {personnel.map((person) => (
                  <tr key={person.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-white">{person.name}</td>
                    {selectedView === 'overview' && (
                      <>
                        <td className="px-6 py-4 whitespace-nowrap text-white">{person.rank}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">{person.location}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">{person.altitude}m</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            person.healthStatus === 'Good' ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'
                          }`}>
                            {person.healthStatus}
                          </span>
                        </td>
                      </>
                    )}
                    {selectedView === 'health' && (
                      <>
                        <td className={`px-6 py-4 whitespace-nowrap ${getStatusColor(person.vitalSigns.bloodOxygen, 'oxygen')}`}>
                          {person.vitalSigns.bloodOxygen}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.vitalSigns.heartRate} bpm
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.vitalSigns.bodyTemperature}°C
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.vitalSigns.bloodPressure}
                        </td>
                      </>
                    )}
                    {selectedView === 'equipment' && (
                      <>
                        <td className={`px-6 py-4 whitespace-nowrap ${getStatusColor(person.equipment.oxygenLevel, 'oxygen')}`}>
                          {person.equipment.oxygenLevel}%
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.equipment.radioStatus}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.equipment.gpsStatus}
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap ${getStatusColor(person.equipment.batteryLevel, 'battery')}`}>
                          {person.equipment.batteryLevel}%
                        </td>
                      </>
                    )}
                    {selectedView === 'environment' && (
                      <>
                        <td className={`px-6 py-4 whitespace-nowrap ${getStatusColor(person.environmentalData.temperature, 'temperature')}`}>
                          {person.environmentalData.temperature}°C
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.environmentalData.windSpeed} km/h
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap ${getStatusColor(person.environmentalData.visibility, 'visibility')}`}>
                          {person.environmentalData.visibility}m
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-white">
                          {person.environmentalData.weatherCondition}
                        </td>
                      </>
                    )}
                    <td className="px-6 py-4 whitespace-nowrap text-white">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedPersonnel(person);
                            setShowEditModal(true);
                          }}
                          className="text-blue-500 hover:text-blue-400"
                        >
                          <Edit2 className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeletePersonnel(person.id)}
                          className="text-red-500 hover:text-red-400"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <AddPersonnelModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddPersonnel}
      />

      {selectedPersonnel && (
        <EditPersonnelModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedPersonnel(null);
          }}
          onSave={handleEditPersonnel}
          personnel={selectedPersonnel}
        />
      )}
    </div>
  );
}