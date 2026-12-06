import { useState, type FormEvent } from 'react';
import type { AlertThresholds } from '../types';
import { DEFAULT_THRESHOLDS } from '../lib/storage';
import { Field, Modal, inputClass } from './ui';

interface ThresholdsModalProps {
  thresholds: AlertThresholds;
  onSave: (t: AlertThresholds) => void;
  onResetData: () => void;
  onClose: () => void;
}

const FIELDS: { key: keyof AlertThresholds; label: string; hint: string }[] = [
  { key: 'minOxygen', label: 'Min blood oxygen (%)', hint: 'Warning below this, critical 5% lower' },
  { key: 'maxHeartRate', label: 'Max heart rate (bpm)', hint: 'Warning above this, critical 20 bpm higher' },
  { key: 'minTemperature', label: 'Min outside temperature (°C)', hint: 'Critical below this' },
  { key: 'maxAltitude', label: 'Max altitude (m)', hint: 'Warning above this' },
  { key: 'minBattery', label: 'Min equipment battery (%)', hint: 'Warning below this' },
  { key: 'minVisibility', label: 'Min visibility (m)', hint: 'Critical below this' },
  { key: 'maxWindSpeed', label: 'Max wind speed (km/h)', hint: 'Warning above this' },
  { key: 'maxDeploymentDays', label: 'Max days deployed', hint: 'Warning above this' },
  { key: 'maxHoursSinceCheckIn', label: 'Max hours without check-in', hint: 'Warning after this' },
];

export function ThresholdsModal({ thresholds, onSave, onResetData, onClose }: ThresholdsModalProps) {
  const [form, setForm] = useState(thresholds);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <Modal title="Alert Thresholds" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FIELDS.map(({ key, label, hint }) => (
            <Field key={key} label={label}>
              <input
                type="number"
                required
                className={inputClass}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
              />
              <span className="block text-xs text-gray-500 mt-1">{hint}</span>
            </Field>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-gray-700 pt-4">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setForm(DEFAULT_THRESHOLDS)}
              className="px-3 py-2 text-sm text-gray-300 hover:text-white"
            >
              Restore defaults
            </button>
            <button
              type="button"
              onClick={onResetData}
              className="px-3 py-2 text-sm text-red-400 hover:text-red-300"
            >
              Reset demo data
            </button>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-gray-300 hover:text-white">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
