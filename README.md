# Offline Acclimatization Management System

A web app for keeping track of people posted in high-altitude areas. An admin logs in and sees everyone on one dashboard: their vitals, equipment, weather conditions and how well they are adjusting to the altitude. The app raises alerts when someone crosses a safety limit.

It runs entirely in the browser with no server, so it keeps working without an internet connection. Records are saved in the browser's local storage.

Built as a minor project during B.Tech CSE at KIIT University (2024–2025).

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **Login with two roles**
  - `admin` can add, edit and delete records, change alert limits, and import data
  - `viewer` can only look at records and export them
- **Dashboard** with active alerts, headcount, the number of people in a critical state, average altitude and blood oxygen, equipment health, and the worst weather across all locations. Every number is calculated from the records.
- **Alerts** that update as soon as a record changes, and re-check every minute for missed check-ins. Each alert is marked critical or warning, and clicking it opens that person's details.
- **Adjustable alert limits**: min blood oxygen, max heart rate, min outside temperature, max altitude, min battery, min visibility, max wind speed, max days deployed, and max hours without a check-in
- **Add, edit and delete** with a full form covering every field below, plus input checks (for example, blood pressure must look like `120/80`)
- **Per-person details**
  - Vitals: heart rate, blood oxygen, body temperature, blood pressure
  - Equipment: oxygen supply, battery, radio status, GPS status
  - Environment: temperature, wind speed, visibility, weather
  - Medical history: conditions, medications, last checkup
  - Acclimatization status, days deployed, last check-in
  - Emergency contact
- **Log check-in** button that marks someone as checked in now
- **Search and table views** (Overview / Health / Equipment / Environment), with out-of-range values highlighted
- **Saved locally**: data stays after a refresh and works offline
- **Export / import** all records as a JSON file, for backup or for moving data between devices

| Login | Person details | Edit form |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Details](docs/screenshots/details.png) | ![Edit form](docs/screenshots/edit-form.png) |

## How alerts work

| Check | Warning | Critical |
|---|---|---|
| Blood oxygen | below min (default 90%) | 5% below min |
| Heart rate | above max (default 110 bpm) | 20 bpm above max |
| Body temperature | above 38.5°C | below 35°C |
| Altitude | above max (default 5500 m) | |
| Radio | Intermittent | Offline |
| GPS | Weak Signal | Disconnected |
| Battery | below min (default 20%) | |
| Oxygen supply | | below 25% |
| Outside temperature | | below min (default -30°C) |
| Visibility | | below min (default 500 m) |
| Wind speed | above max (default 50 km/h) | |
| Days deployed | above max (default 60) | |
| Last check-in | older than max (default 24 h) | |
| Health status set to Critical | | yes |

A person's status is **Critical** if they have any critical alert, **Warning** if they have only warnings, and **OK** otherwise.

## Tech stack

React 18, TypeScript, Tailwind CSS, Vite, Lucide icons. No backend.

Originally scaffolded with bolt.new.

## Getting started

Requires Node.js 18 or newer.

```bash
git clone https://github.com/SUMITxHUB/Management-System.git
cd Management-System
npm install
npm run dev
```

Open http://localhost:5173 and log in with one of the demo accounts:

| Username | Password | Access |
|---|---|---|
| admin | admin123 | Full |
| viewer | viewer123 | Read-only |

The first launch loads five sample records. To get them back, go to **Thresholds → Reset demo data**.

Other commands:

```bash
npm run build     # type-check and build for production
npm run preview   # serve the production build
npm run lint
```

## Project structure

```
src/
├── App.tsx                         # login / dashboard switch, session
├── types.ts                        # Personnel, thresholds, alerts, roles
├── data/seed.ts                    # sample records
├── lib/
│   ├── alerts.ts                   # alert rules and status
│   ├── auth.ts                     # demo accounts and roles
│   └── storage.ts                  # localStorage save/load, import check
└── components/
    ├── Login.tsx
    ├── Dashboard.tsx               # alerts, stats, table, import/export
    ├── PersonnelFormModal.tsx      # add / edit form
    ├── PersonnelDetailModal.tsx    # full record view
    ├── ThresholdsModal.tsx         # alert limits
    └── ui.tsx                      # modal, form fields, status badge
```

## Limitations

- **Not real security.** The demo accounts are stored in the frontend code, so anyone can read them. A real deployment would need a backend with proper authentication.
- **Data stays on one device.** Records live in that browser's local storage. Use Export/Import to move them between devices.
- **Vitals are entered by hand.** No sensors or wearables are connected; "real-time" means alerts update immediately when data changes.

## What I'd add next

- A backend (Node/Express + a database) with proper login and data shared across devices
- Sync that queues changes while offline and uploads them when the connection comes back
- History charts of each person's vitals over time

## Author

**Sumit Kumar**, [GitHub](https://github.com/SUMITxHUB) · [LinkedIn](https://linkedin.com/in/sumit16)
B.Tech CSE, KIIT University (2022–2026)
