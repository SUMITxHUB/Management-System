import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Personnel } from '../types';

interface AddPersonnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (personnel: Personnel) => void;
}

export function AddPersonnelModal({ isOpen, onClose, onAdd }: AddPersonnelModalProps) {
  const [formData, setFormData] = useState<Partial<Personnel>>({
    name: '',
    rank: '',
    unit: '',
    location: '',
    altitude: 0,
    healthStatus: 'Good',
    specialization: '',
    vitalSigns: {
      heartRate: 75,
      bloodOxygen: 95,
      bodyTemperature: 36.6,
      bloodPressure: '120/80'
    },
    equipment: {
      oxygenLevel: 100,
      radioStatus: 'Operational',
      gpsStatus: 'Connected',
      batteryLevel: 100
    },
    environmentalData: {
      temperature: -20,
      windSpeed: 20,
      visibility: 1000,
      weatherCondition: 'Clear'
    },
    acclimatizationStatus: 'Not Started',
    emergencyContact: {
      name: '',
      relation: '',
      phone: ''
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPersonnel: Personnel = {
      ...formData,
      id: crypto.randomUUID(),
      lastCheckIn: new Date().toISOString(),
      deploymentDuration: 0,
      medicalHistory: {
        conditions: [],
        medications: [],
        lastCheckup: new Date().toISOString()
      }
    } as Personnel;
    
    onAdd(newPersonnel);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-700">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-white">Add New Personnel</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Rank</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                value={formData.rank}
                onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Unit</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Altitude (meters)</label>
              <input
                type="number"
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                value={formData.altitude}
                onChange={(e) => setFormData({ ...formData, altitude: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Specialization</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              />
            </div>
          </div>

          <div className="border-t border-gray-700 pt-6">
            <h3 className="text-lg font-medium text-white mb-4">Emergency Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  value={formData.emergencyContact?.name}
                  onChange={(e) => setFormData({
                    ...formData,
                    emergencyContact: { ...formData.emergencyContact!, name: e.target.value }
                  })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Relation</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  value={formData.emergencyContact?.relation}
                  onChange={(e) => setFormData({
                    ...formData,
                    emergencyContact: { ...formData.emergencyContact!, relation: e.target.value }
                  })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
                <input
                  type="tel"
                  required
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  value={formData.emergencyContact?.phone}
                  onChange={(e) => setFormData({
                    ...formData,
                    emergencyContact: { ...formData.emergencyContact!, phone: e.target.value }
                  })}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Add Personnel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}