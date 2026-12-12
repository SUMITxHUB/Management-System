import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle, Edit2, UserCheck } from 'lucide-react';
import type { Alert, Personnel } from '../types';
import { formatRelative, statusFromAlerts } from '../lib/alerts';
import { Modal, StatusBadge } from './ui';

interface PersonnelDetailModalProps {
  person: Personnel;
  alerts: Alert[];
  canEdit: boolean;
  onEdit: () => void;
  onCheckIn: () => void;
  onClose: () => void;
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-gray-700/50 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">{title}</h3>
      <dl className="space-y-2">{children}</dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <dt className="text-gray-400">{label}</dt>
      <dd className="text-white text-right">{value}</dd>
    </div>
  );
}

const listOrNone = (items: string[]) => (items.length ? items.join(', ') : 'None');

export function PersonnelDetailModal({ person: p, alerts, canEdit, onEdit, onCheckIn, onClose }: PersonnelDetailModalProps) {
  return (
    <Modal title={p.name} onClose={onClose} size="lg">
      <div className="p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-gray-300">
            {p.rank} · {p.unit} · {p.specialization}
            <div className="text-sm text-gray-400 mt-1">
              Last check-in {formatRelative(p.lastCheckIn)} ({new Date(p.lastCheckIn).toLocaleString()})
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={statusFromAlerts(alerts)} />
            {canEdit && (
              <>
                <button
                  onClick={onCheckIn}
                  className="px-3 py-2 text-sm bg-gray-700 text-white rounded-lg hover:bg-gray-600 flex items-center gap-2"
                >
                  <UserCheck className="h-4 w-4" /> Log Check-in
                </button>
                <button
                  onClick={onEdit}
                  className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Edit2 className="h-4 w-4" /> Edit
                </button>
              </>
            )}
          </div>
        </div>

        {alerts.length > 0 ? (
          <ul className="space-y-2">
            {alerts.map((a) => (
              <li
                key={a.message}
                className={`flex items-center gap-2 text-sm p-2 rounded border ${
                  a.level === 'critical'
                    ? 'bg-red-900/20 border-red-700 text-red-300'
                    : 'bg-yellow-900/20 border-yellow-700 text-yellow-300'
                }`}
              >
                <AlertTriangle className="h-4 w-4 shrink-0" /> {a.message}
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 text-sm text-green-400">
            <CheckCircle className="h-4 w-4" /> No active alerts
          </p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card title="Deployment">
            <Row label="Location" value={p.location} />
            <Row label="Altitude" value={`${p.altitude} m`} />
            <Row label="Days deployed" value={p.deploymentDuration} />
            <Row label="Acclimatization" value={p.acclimatizationStatus} />
            <Row label="Health status" value={p.healthStatus} />
          </Card>
          <Card title="Vital Signs">
            <Row label="Heart rate" value={`${p.vitalSigns.heartRate} bpm`} />
            <Row label="Blood oxygen" value={`${p.vitalSigns.bloodOxygen}%`} />
            <Row label="Body temperature" value={`${p.vitalSigns.bodyTemperature}°C`} />
            <Row label="Blood pressure" value={p.vitalSigns.bloodPressure} />
          </Card>
          <Card title="Equipment">
            <Row label="Oxygen supply" value={`${p.equipment.oxygenLevel}%`} />
            <Row label="Battery" value={`${p.equipment.batteryLevel}%`} />
            <Row label="Radio" value={p.equipment.radioStatus} />
            <Row label="GPS" value={p.equipment.gpsStatus} />
          </Card>
          <Card title="Environment">
            <Row label="Temperature" value={`${p.environmentalData.temperature}°C`} />
            <Row label="Wind" value={`${p.environmentalData.windSpeed} km/h`} />
            <Row label="Visibility" value={`${p.environmentalData.visibility} m`} />
            <Row label="Weather" value={p.environmentalData.weatherCondition} />
          </Card>
          <Card title="Medical History">
            <Row label="Conditions" value={listOrNone(p.medicalHistory.conditions)} />
            <Row label="Medications" value={listOrNone(p.medicalHistory.medications)} />
            <Row label="Last checkup" value={p.medicalHistory.lastCheckup.slice(0, 10)} />
          </Card>
          <Card title="Emergency Contact">
            <Row label="Name" value={p.emergencyContact.name} />
            <Row label="Relation" value={p.emergencyContact.relation} />
            <Row label="Phone" value={<a className="text-blue-400 hover:underline" href={`tel:${p.emergencyContact.phone}`}>{p.emergencyContact.phone}</a>} />
          </Card>
        </div>
      </div>
    </Modal>
  );
}
