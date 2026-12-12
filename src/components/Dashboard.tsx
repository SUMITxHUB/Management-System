import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import {
  Activity,
  AlertTriangle,
  CloudSnow,
  Download,
  Edit2,
  Eye,
  Heart,
  LogOut,
  Mountain,
  Plus,
  Search,
  Settings,
  Shield,
  ThermometerSnowflake,
  Trash2,
  Upload,
  Users,
  Wind,
} from 'lucide-react';
import type { Alert, AlertThresholds, Personnel, Session } from '../types';
import { getAllAlerts, statusFromAlerts, formatRelative } from '../lib/alerts';
import { isPersonnelList, loadPersonnel, loadThresholds, savePersonnel, saveThresholds } from '../lib/storage';
import { createSeedData } from '../data/seed';
import { PersonnelFormModal } from './PersonnelFormModal';
import { PersonnelDetailModal } from './PersonnelDetailModal';
import { ThresholdsModal } from './ThresholdsModal';
import { ConfirmDialog, StatusBadge } from './ui';

type View = 'overview' | 'health' | 'equipment' | 'environment';

type Confirm = { title: string; message: string; confirmLabel: string; onConfirm: () => void };

interface DashboardProps {
  session: Session;
  onLogout: () => void;
}

const avg = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
const pct = (count: number, total: number) => (total ? Math.round((count / total) * 100) : 0);
const fmt = (n: number | null, digits = 0, unit = '') => (n === null ? '—' : `${n.toFixed(digits)}${unit}`);

export function Dashboard({ session, onLogout }: DashboardProps) {
  const isAdmin = session.role === 'admin';

  const [personnel, setPersonnel] = useState<Personnel[]>(loadPersonnel);
  const [thresholds, setThresholds] = useState<AlertThresholds>(loadThresholds);
  const [view, setView] = useState<View>('overview');
  const [search, setSearch] = useState('');
  const [formTarget, setFormTarget] = useState<{ person?: Personnel } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [notice, setNotice] = useState('');
  const [tick, setTick] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);

  // Save on every change so data survives a refresh and works offline.
  useEffect(() => savePersonnel(personnel), [personnel]);
  useEffect(() => saveThresholds(thresholds), [thresholds]);

  // Re-check alerts every minute so "no check-in" alerts appear without a reload.
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(id);
  }, [notice]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const alerts = useMemo(() => getAllAlerts(personnel, thresholds), [personnel, thresholds, tick]);
  const alertsById = useMemo(() => {
    const map = new Map<string, Alert[]>();
    for (const a of alerts) map.set(a.personId, [...(map.get(a.personId) ?? []), a]);
    return map;
  }, [alerts]);
  const alertsOf = (id: string) => alertsById.get(id) ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return personnel;
    return personnel.filter((p) =>
      [p.name, p.rank, p.unit, p.location, p.specialization].some((v) => v.toLowerCase().includes(q)),
    );
  }, [personnel, search]);

  const detailPerson = personnel.find((p) => p.id === detailId) ?? null;

  // ---- actions ----
  const savePerson = (person: Personnel) => {
    setPersonnel((list) =>
      list.some((p) => p.id === person.id) ? list.map((p) => (p.id === person.id ? person : p)) : [...list, person],
    );
    setNotice(formTarget?.person ? `Updated ${person.name}` : `Added ${person.name}`);
    setFormTarget(null);
  };

  const askDelete = (person: Personnel) =>
    setConfirm({
      title: 'Delete record',
      message: `Delete ${person.name}? This removes their record from this device.`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        setPersonnel((list) => list.filter((p) => p.id !== person.id));
        if (detailId === person.id) setDetailId(null);
        setNotice(`Deleted ${person.name}`);
      },
    });

  const checkIn = (id: string) => {
    setPersonnel((list) => list.map((p) => (p.id === id ? { ...p, lastCheckIn: new Date().toISOString() } : p)));
    setNotice('Check-in logged');
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(personnel, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `personnel-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!isPersonnelList(data)) throw new Error('bad shape');
      setConfirm({
        title: 'Import records',
        message: `Replace the current ${personnel.length} records with ${data.length} records from ${file.name}?`,
        confirmLabel: 'Replace',
        onConfirm: () => {
          setPersonnel(data);
          setNotice(`Imported ${data.length} records`);
        },
      });
    } catch {
      setNotice('That file is not a valid personnel export');
    }
  };

  const resetDemo = () =>
    setConfirm({
      title: 'Reset demo data',
      message: 'Replace all records with the original sample data?',
      confirmLabel: 'Reset',
      onConfirm: () => {
        setPersonnel(createSeedData());
        setShowSettings(false);
        setNotice('Demo data restored');
      },
    });

  // ---- stats (all computed from the records) ----
  const total = personnel.length;
  const criticalCount = personnel.filter((p) => statusFromAlerts(alertsOf(p.id)) === 'critical').length;
  const radioOk = personnel.filter((p) => p.equipment.radioStatus === 'Operational').length;
  const gpsOk = personnel.filter((p) => p.equipment.gpsStatus === 'Connected').length;
  const avgBattery = avg(personnel.map((p) => p.equipment.batteryLevel));
  const coldest = personnel.reduce<Personnel | null>(
    (m, p) => (!m || p.environmentalData.temperature < m.environmentalData.temperature ? p : m),
    null,
  );
  const windiest = personnel.reduce<Personnel | null>(
    (m, p) => (!m || p.environmentalData.windSpeed > m.environmentalData.windSpeed ? p : m),
    null,
  );
  const lowestVis = personnel.reduce<Personnel | null>(
    (m, p) => (!m || p.environmentalData.visibility < m.environmentalData.visibility ? p : m),
    null,
  );

  const tabClass = (active: boolean) =>
    `px-3 py-1.5 rounded text-sm ${active ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-white'}`;
  const th = 'px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider';
  const td = 'px-4 py-3 whitespace-nowrap text-white';

  return (
    <div className="min-h-screen bg-gray-900">
      <nav className="bg-gray-800 border-b border-gray-700 px-4 py-3">
        <div className="container mx-auto flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <Mountain className="h-8 w-8 text-green-500" />
            <h1 className="text-xl font-bold text-white">Acclimatization Management</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-400 mr-2">
              {session.username}{' '}
              <span
                className={`ml-1 px-2 py-0.5 rounded text-xs ${
                  isAdmin ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'
                }`}
              >
                {isAdmin ? 'Admin' : 'Viewer'}
              </span>
            </span>
            <IconButton onClick={exportData} title="Export records as JSON">
              <Download className="h-4 w-4" /> Export
            </IconButton>
            {isAdmin && (
              <>
                <IconButton onClick={() => fileInput.current?.click()} title="Import records from JSON">
                  <Upload className="h-4 w-4" /> Import
                </IconButton>
                <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={importData} />
                <IconButton onClick={() => setShowSettings(true)} title="Alert thresholds">
                  <Settings className="h-4 w-4" /> Thresholds
                </IconButton>
                <button
                  onClick={() => setFormTarget({})}
                  className="bg-green-600 text-white px-3 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 text-sm"
                >
                  <Plus className="h-4 w-4" /> Add Personnel
                </button>
              </>
            )}
            <IconButton onClick={onLogout} title="Log out">
              <LogOut className="h-4 w-4" /> Logout
            </IconButton>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Alerts */}
        <section className="bg-gray-800 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className={`h-5 w-5 ${alerts.length ? 'text-red-500' : 'text-green-500'}`} />
            <h2 className="text-lg font-semibold text-white">Active Alerts ({alerts.length})</h2>
            <span className="text-xs text-gray-500 ml-auto">
              {alerts.filter((a) => a.level === 'critical').length} critical ·{' '}
              {alerts.filter((a) => a.level === 'warning').length} warning
            </span>
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-gray-400">All personnel are within thresholds.</p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {alerts.map((a) => (
                <li key={`${a.personId}-${a.message}`}>
                  <button
                    onClick={() => setDetailId(a.personId)}
                    className={`w-full text-left text-sm p-2.5 rounded-lg border ${
                      a.level === 'critical'
                        ? 'bg-red-900/20 border-red-700 text-red-300 hover:bg-red-900/40'
                        : 'bg-yellow-900/20 border-yellow-700 text-yellow-300 hover:bg-yellow-900/40'
                    }`}
                  >
                    <span className="font-semibold">{a.personName}:</span> {a.message}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quick stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<Users className="h-7 w-7 text-green-500" />} label="Personnel" value={String(total)} />
          <StatCard
            icon={<Activity className="h-7 w-7 text-red-500" />}
            label="In Critical State"
            value={String(criticalCount)}
            valueClass={criticalCount ? 'text-red-500' : 'text-white'}
          />
          <StatCard
            icon={<Mountain className="h-7 w-7 text-blue-500" />}
            label="Avg. Altitude"
            value={fmt(avg(personnel.map((p) => p.altitude)), 0, ' m')}
          />
          <StatCard
            icon={<Heart className="h-7 w-7 text-pink-500" />}
            label="Avg. Blood Oxygen"
            value={fmt(avg(personnel.map((p) => p.vitalSigns.bloodOxygen)), 1, '%')}
          />
        </section>

        {/* Detailed stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Panel icon={<Shield className="h-5 w-5 text-green-500" />} title="Equipment Status">
            <Bar label="Radios operational" value={pct(radioOk, total)} detail={`${radioOk}/${total}`} />
            <Bar label="GPS connected" value={pct(gpsOk, total)} detail={`${gpsOk}/${total}`} />
            <Bar label="Avg. battery" value={avgBattery === null ? 0 : Math.round(avgBattery)} />
          </Panel>

          <Panel icon={<Activity className="h-5 w-5 text-blue-500" />} title="Health Overview">
            <div className="grid grid-cols-2 gap-3">
              <MiniStat label="Avg Heart Rate" value={fmt(avg(personnel.map((p) => p.vitalSigns.heartRate)), 0, ' bpm')} />
              <MiniStat
                label="Avg Body Temp"
                value={fmt(avg(personnel.map((p) => p.vitalSigns.bodyTemperature)), 1, '°C')}
              />
              <MiniStat
                label="Acclimatized"
                value={`${personnel.filter((p) => p.acclimatizationStatus === 'Fully Acclimatized').length}/${total}`}
              />
              <MiniStat
                label="At Risk"
                value={String(personnel.filter((p) => p.acclimatizationStatus === 'At Risk').length)}
              />
            </div>
          </Panel>

          <Panel icon={<CloudSnow className="h-5 w-5 text-purple-500" />} title="Worst Conditions">
            <EnvRow
              icon={<ThermometerSnowflake className="h-5 w-5 text-cyan-500" />}
              label="Coldest"
              value={coldest ? `${coldest.environmentalData.temperature}°C` : '—'}
              where={coldest?.location}
            />
            <EnvRow
              icon={<Wind className="h-5 w-5 text-blue-500" />}
              label="Windiest"
              value={windiest ? `${windiest.environmentalData.windSpeed} km/h` : '—'}
              where={windiest?.location}
            />
            <EnvRow
              icon={<Eye className="h-5 w-5 text-green-500" />}
              label="Lowest visibility"
              value={lowestVis ? `${lowestVis.environmentalData.visibility} m` : '—'}
              where={lowestVis?.location}
            />
          </Panel>
        </section>

        {/* Personnel table */}
        <section className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-700 flex flex-wrap justify-between items-center gap-3">
            <h2 className="text-xl font-bold text-white">Personnel</h2>
            <div className="relative">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, unit, location…"
                className="pl-9 pr-3 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm w-64 focus:outline-none focus:border-green-500"
              />
            </div>
            <div className="flex gap-1">
              {(['overview', 'health', 'equipment', 'environment'] as View[]).map((v) => (
                <button key={v} onClick={() => setView(v)} className={tabClass(view === v)}>
                  {v[0].toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="p-10 text-center text-gray-400">
              {personnel.length === 0 ? (
                <>
                  No personnel yet.
                  {isAdmin && (
                    <button onClick={() => setFormTarget({})} className="ml-2 text-green-400 hover:underline">
                      Add the first record
                    </button>
                  )}
                </>
              ) : (
                `No one matches "${search}".`
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700">
                  <tr>
                    <th className={th}>Name</th>
                    <th className={th}>Status</th>
                    {view === 'overview' && (
                      <>
                        <th className={th}>Rank</th>
                        <th className={th}>Location</th>
                        <th className={th}>Altitude</th>
                        <th className={th}>Acclimatization</th>
                        <th className={th}>Last Check-in</th>
                      </>
                    )}
                    {view === 'health' && (
                      <>
                        <th className={th}>Blood Oxygen</th>
                        <th className={th}>Heart Rate</th>
                        <th className={th}>Body Temp</th>
                        <th className={th}>Blood Pressure</th>
                      </>
                    )}
                    {view === 'equipment' && (
                      <>
                        <th className={th}>Oxygen Supply</th>
                        <th className={th}>Radio</th>
                        <th className={th}>GPS</th>
                        <th className={th}>Battery</th>
                      </>
                    )}
                    {view === 'environment' && (
                      <>
                        <th className={th}>Temperature</th>
                        <th className={th}>Wind</th>
                        <th className={th}>Visibility</th>
                        <th className={th}>Weather</th>
                      </>
                    )}
                    <th className={th}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filtered.map((p) => {
                    const t = thresholds;
                    const warnIf = (bad: boolean) => (bad ? 'text-yellow-400' : '');
                    return (
                      <tr key={p.id} className="hover:bg-gray-700/40">
                        <td className={td}>
                          <button onClick={() => setDetailId(p.id)} className="hover:text-green-400 font-medium">
                            {p.name}
                          </button>
                        </td>
                        <td className={td}>
                          <StatusBadge status={statusFromAlerts(alertsOf(p.id))} />
                        </td>
                        {view === 'overview' && (
                          <>
                            <td className={td}>{p.rank}</td>
                            <td className={td}>{p.location}</td>
                            <td className={`${td} ${warnIf(p.altitude > t.maxAltitude)}`}>{p.altitude} m</td>
                            <td className={`${td} ${warnIf(p.acclimatizationStatus === 'At Risk')}`}>
                              {p.acclimatizationStatus}
                            </td>
                            <td className={td}>{formatRelative(p.lastCheckIn)}</td>
                          </>
                        )}
                        {view === 'health' && (
                          <>
                            <td className={`${td} ${warnIf(p.vitalSigns.bloodOxygen < t.minOxygen)}`}>
                              {p.vitalSigns.bloodOxygen}%
                            </td>
                            <td className={`${td} ${warnIf(p.vitalSigns.heartRate > t.maxHeartRate)}`}>
                              {p.vitalSigns.heartRate} bpm
                            </td>
                            <td className={td}>{p.vitalSigns.bodyTemperature}°C</td>
                            <td className={td}>{p.vitalSigns.bloodPressure}</td>
                          </>
                        )}
                        {view === 'equipment' && (
                          <>
                            <td className={`${td} ${warnIf(p.equipment.oxygenLevel < 25)}`}>{p.equipment.oxygenLevel}%</td>
                            <td className={`${td} ${warnIf(p.equipment.radioStatus !== 'Operational')}`}>
                              {p.equipment.radioStatus}
                            </td>
                            <td className={`${td} ${warnIf(p.equipment.gpsStatus !== 'Connected')}`}>
                              {p.equipment.gpsStatus}
                            </td>
                            <td className={`${td} ${warnIf(p.equipment.batteryLevel < t.minBattery)}`}>
                              {p.equipment.batteryLevel}%
                            </td>
                          </>
                        )}
                        {view === 'environment' && (
                          <>
                            <td className={`${td} ${warnIf(p.environmentalData.temperature < t.minTemperature)}`}>
                              {p.environmentalData.temperature}°C
                            </td>
                            <td className={`${td} ${warnIf(p.environmentalData.windSpeed > t.maxWindSpeed)}`}>
                              {p.environmentalData.windSpeed} km/h
                            </td>
                            <td className={`${td} ${warnIf(p.environmentalData.visibility < t.minVisibility)}`}>
                              {p.environmentalData.visibility} m
                            </td>
                            <td className={td}>{p.environmentalData.weatherCondition}</td>
                          </>
                        )}
                        <td className={td}>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setDetailId(p.id)}
                              className="text-gray-400 hover:text-white"
                              title="View details"
                              aria-label={`View ${p.name}`}
                            >
                              <Eye className="h-5 w-5" />
                            </button>
                            {isAdmin && (
                              <>
                                <button
                                  onClick={() => setFormTarget({ person: p })}
                                  className="text-blue-500 hover:text-blue-400"
                                  title="Edit"
                                  aria-label={`Edit ${p.name}`}
                                >
                                  <Edit2 className="h-5 w-5" />
                                </button>
                                <button
                                  onClick={() => askDelete(p)}
                                  className="text-red-500 hover:text-red-400"
                                  title="Delete"
                                  aria-label={`Delete ${p.name}`}
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {notice && (
        <div className="fixed bottom-4 right-4 bg-gray-700 text-white px-4 py-2 rounded-lg shadow-lg text-sm z-50">
          {notice}
        </div>
      )}

      {formTarget && (
        <PersonnelFormModal initial={formTarget.person} onSave={savePerson} onClose={() => setFormTarget(null)} />
      )}

      {detailPerson && !formTarget && (
        <PersonnelDetailModal
          person={detailPerson}
          alerts={alertsOf(detailPerson.id)}
          canEdit={isAdmin}
          onEdit={() => setFormTarget({ person: detailPerson })}
          onCheckIn={() => checkIn(detailPerson.id)}
          onClose={() => setDetailId(null)}
        />
      )}

      {showSettings && (
        <ThresholdsModal
          thresholds={thresholds}
          onSave={(t) => {
            setThresholds(t);
            setShowSettings(false);
            setNotice('Thresholds saved');
          }}
          onResetData={resetDemo}
          onClose={() => setShowSettings(false)}
        />
      )}

      {confirm && (
        <ConfirmDialog
          {...confirm}
          onConfirm={() => {
            confirm.onConfirm();
            setConfirm(null);
          }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}

function IconButton({ onClick, title, children }: { onClick: () => void; title: string; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-gray-700 flex items-center gap-2"
    >
      {children}
    </button>
  );
}

function StatCard({
  icon,
  label,
  value,
  valueClass = 'text-white',
}: {
  icon: ReactNode;
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="bg-gray-800 p-5 rounded-lg flex items-center gap-4">
      {icon}
      <div>
        <h3 className="text-gray-300 text-sm">{label}</h3>
        <p className={`text-2xl font-bold ${valueClass}`}>{value}</p>
      </div>
    </div>
  );
}

function Panel({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="bg-gray-800 p-5 rounded-lg">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        {icon}
        {title}
      </h3>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Bar({ label, value, detail }: { label: string; value: number; detail?: string }) {
  const color = value >= 80 ? 'bg-green-500' : value >= 50 ? 'bg-yellow-500' : 'bg-red-500';
  const text = value >= 80 ? 'text-green-500' : value >= 50 ? 'text-yellow-500' : 'text-red-500';
  return (
    <div>
      <div className="flex justify-between text-sm text-gray-400 mb-1">
        <span>{label}</span>
        <span className={text}>
          {value}%{detail && <span className="text-gray-500 ml-1">({detail})</span>}
        </span>
      </div>
      <div className="h-2 bg-gray-700 rounded-full">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-700 p-3 rounded-lg">
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-lg font-bold text-white">{value}</div>
    </div>
  );
}

function EnvRow({ icon, label, value, where }: { icon: ReactNode; label: string; value: string; where?: string }) {
  return (
    <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <div className="text-gray-300 text-sm">{label}</div>
          {where && <div className="text-xs text-gray-500">{where}</div>}
        </div>
      </div>
      <span className="text-lg font-semibold text-white">{value}</span>
    </div>
  );
}
