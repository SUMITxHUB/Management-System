import { useState, type FormEvent } from 'react';
import {
  ACCLIMATIZATION_STATUSES,
  GPS_STATUSES,
  HEALTH_STATUSES,
  RADIO_STATUSES,
  WEATHER_CONDITIONS,
  type Personnel,
} from '../types';
import { Field, Modal, Section, inputClass } from './ui';

interface PersonnelFormModalProps {
  initial?: Personnel; // undefined = add mode
  onSave: (personnel: Personnel) => void;
  onClose: () => void;
}

const today = () => new Date().toISOString().slice(0, 10);

function emptyPersonnel(): Personnel {
  return {
    id: '',
    name: '',
    rank: '',
    unit: '',
    location: '',
    altitude: 0,
    healthStatus: 'Good',
    vitalSigns: { heartRate: 75, bloodOxygen: 95, bodyTemperature: 36.6, bloodPressure: '120/80' },
    lastCheckIn: '',
    specialization: '',
    deploymentDuration: 0,
    equipment: { oxygenLevel: 100, radioStatus: 'Operational', gpsStatus: 'Connected', batteryLevel: 100 },
    medicalHistory: { conditions: [], medications: [], lastCheckup: today() },
    environmentalData: { temperature: -10, windSpeed: 10, visibility: 1000, weatherCondition: 'Clear' },
    acclimatizationStatus: 'Not Started',
    emergencyContact: { name: '', relation: '', phone: '' },
  };
}

const splitList = (text: string) =>
  text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export function PersonnelFormModal({ initial, onSave, onClose }: PersonnelFormModalProps) {
  const isEdit = Boolean(initial);
  const [form, setForm] = useState<Personnel>(() => structuredClone(initial ?? emptyPersonnel()));
  const [conditions, setConditions] = useState(form.medicalHistory.conditions.join(', '));
  const [medications, setMedications] = useState(form.medicalHistory.medications.join(', '));

  // Small helpers so each input is one line instead of a nested spread.
  const set = <K extends keyof Personnel>(key: K, value: Personnel[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setNested = <K extends 'vitalSigns' | 'equipment' | 'environmentalData' | 'medicalHistory' | 'emergencyContact'>(
    key: K,
    patch: Partial<Personnel[K]>,
  ) => setForm((f) => ({ ...f, [key]: { ...f[key], ...patch } }));
  const num = (v: string) => (v === '' ? 0 : Number(v));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      id: form.id || crypto.randomUUID(),
      lastCheckIn: new Date().toISOString(), // saving a record counts as a check-in
      medicalHistory: {
        ...form.medicalHistory,
        conditions: splitList(conditions),
        medications: splitList(medications),
      },
    });
  };

  return (
    <Modal title={isEdit ? `Edit ${initial!.name}` : 'Add Personnel'} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="p-5 space-y-6">
        <Section title="Basic Details">
          <Field label="Name">
            <input required className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Rank">
            <input required className={inputClass} value={form.rank} onChange={(e) => set('rank', e.target.value)} />
          </Field>
          <Field label="Unit">
            <input required className={inputClass} value={form.unit} onChange={(e) => set('unit', e.target.value)} />
          </Field>
          <Field label="Specialization">
            <input
              required
              className={inputClass}
              value={form.specialization}
              onChange={(e) => set('specialization', e.target.value)}
            />
          </Field>
          <Field label="Location">
            <input
              required
              className={inputClass}
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
            />
          </Field>
          <Field label="Altitude (m)">
            <input
              type="number"
              required
              min={0}
              max={9000}
              className={inputClass}
              value={form.altitude}
              onChange={(e) => set('altitude', num(e.target.value))}
            />
          </Field>
          <Field label="Days Deployed">
            <input
              type="number"
              required
              min={0}
              className={inputClass}
              value={form.deploymentDuration}
              onChange={(e) => set('deploymentDuration', num(e.target.value))}
            />
          </Field>
          <Field label="Acclimatization Status">
            <select
              className={inputClass}
              value={form.acclimatizationStatus}
              onChange={(e) => set('acclimatizationStatus', e.target.value as Personnel['acclimatizationStatus'])}
            >
              {ACCLIMATIZATION_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Health Status">
            <select
              className={inputClass}
              value={form.healthStatus}
              onChange={(e) => set('healthStatus', e.target.value as Personnel['healthStatus'])}
            >
              {HEALTH_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </Section>

        <Section title="Vital Signs">
          <Field label="Heart Rate (bpm)">
            <input
              type="number"
              required
              min={20}
              max={250}
              className={inputClass}
              value={form.vitalSigns.heartRate}
              onChange={(e) => setNested('vitalSigns', { heartRate: num(e.target.value) })}
            />
          </Field>
          <Field label="Blood Oxygen (%)">
            <input
              type="number"
              required
              min={50}
              max={100}
              className={inputClass}
              value={form.vitalSigns.bloodOxygen}
              onChange={(e) => setNested('vitalSigns', { bloodOxygen: num(e.target.value) })}
            />
          </Field>
          <Field label="Body Temperature (°C)">
            <input
              type="number"
              required
              step={0.1}
              min={30}
              max={43}
              className={inputClass}
              value={form.vitalSigns.bodyTemperature}
              onChange={(e) => setNested('vitalSigns', { bodyTemperature: num(e.target.value) })}
            />
          </Field>
          <Field label="Blood Pressure (e.g. 120/80)">
            <input
              required
              pattern="\d{2,3}/\d{2,3}"
              title="Use the format 120/80"
              className={inputClass}
              value={form.vitalSigns.bloodPressure}
              onChange={(e) => setNested('vitalSigns', { bloodPressure: e.target.value })}
            />
          </Field>
        </Section>

        <Section title="Equipment">
          <Field label="Oxygen Supply (%)">
            <input
              type="number"
              required
              min={0}
              max={100}
              className={inputClass}
              value={form.equipment.oxygenLevel}
              onChange={(e) => setNested('equipment', { oxygenLevel: num(e.target.value) })}
            />
          </Field>
          <Field label="Battery (%)">
            <input
              type="number"
              required
              min={0}
              max={100}
              className={inputClass}
              value={form.equipment.batteryLevel}
              onChange={(e) => setNested('equipment', { batteryLevel: num(e.target.value) })}
            />
          </Field>
          <Field label="Radio">
            <select
              className={inputClass}
              value={form.equipment.radioStatus}
              onChange={(e) => setNested('equipment', { radioStatus: e.target.value as Personnel['equipment']['radioStatus'] })}
            >
              {RADIO_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="GPS">
            <select
              className={inputClass}
              value={form.equipment.gpsStatus}
              onChange={(e) => setNested('equipment', { gpsStatus: e.target.value as Personnel['equipment']['gpsStatus'] })}
            >
              {GPS_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </Section>

        <Section title="Environment">
          <Field label="Temperature (°C)">
            <input
              type="number"
              required
              min={-70}
              max={50}
              className={inputClass}
              value={form.environmentalData.temperature}
              onChange={(e) => setNested('environmentalData', { temperature: num(e.target.value) })}
            />
          </Field>
          <Field label="Wind Speed (km/h)">
            <input
              type="number"
              required
              min={0}
              max={300}
              className={inputClass}
              value={form.environmentalData.windSpeed}
              onChange={(e) => setNested('environmentalData', { windSpeed: num(e.target.value) })}
            />
          </Field>
          <Field label="Visibility (m)">
            <input
              type="number"
              required
              min={0}
              max={20000}
              className={inputClass}
              value={form.environmentalData.visibility}
              onChange={(e) => setNested('environmentalData', { visibility: num(e.target.value) })}
            />
          </Field>
          <Field label="Weather">
            <select
              className={inputClass}
              value={form.environmentalData.weatherCondition}
              onChange={(e) => setNested('environmentalData', { weatherCondition: e.target.value })}
            >
              {WEATHER_CONDITIONS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </Section>

        <Section title="Medical History">
          <Field label="Conditions (comma separated)">
            <input className={inputClass} value={conditions} onChange={(e) => setConditions(e.target.value)} />
          </Field>
          <Field label="Medications (comma separated)">
            <input className={inputClass} value={medications} onChange={(e) => setMedications(e.target.value)} />
          </Field>
          <Field label="Last Checkup">
            <input
              type="date"
              required
              max={today()}
              className={inputClass}
              value={form.medicalHistory.lastCheckup.slice(0, 10)}
              onChange={(e) => setNested('medicalHistory', { lastCheckup: e.target.value })}
            />
          </Field>
        </Section>

        <Section title="Emergency Contact">
          <Field label="Name">
            <input
              required
              className={inputClass}
              value={form.emergencyContact.name}
              onChange={(e) => setNested('emergencyContact', { name: e.target.value })}
            />
          </Field>
          <Field label="Relation">
            <input
              required
              className={inputClass}
              value={form.emergencyContact.relation}
              onChange={(e) => setNested('emergencyContact', { relation: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <input
              type="tel"
              required
              pattern="[+0-9\- ]{7,20}"
              title="Digits, spaces, + and - only"
              className={inputClass}
              value={form.emergencyContact.phone}
              onChange={(e) => setNested('emergencyContact', { phone: e.target.value })}
            />
          </Field>
        </Section>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-gray-300 hover:text-white">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            {isEdit ? 'Save Changes' : 'Add Personnel'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
