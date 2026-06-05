# 🪖 Offline Acclimatization Management System

A web application to monitor and manage personnel deployed in extreme high-altitude environments. Tracks real-time health vitals, equipment status, environmental conditions, and acclimatization progress — with an admin dashboard and role-based login.

Built as a minor project during B.Tech CSE at KIIT University (2024–2025).

---

## Overview

Designed for scenarios where personnel operate in remote, high-altitude deployments with limited connectivity. Admins can monitor every individual's health and safety status from a single dashboard, receive real-time alerts when thresholds are breached, and manage full personnel records.

---

## Features

- **Secure admin login** — authentication gate before any data is accessible
- **Live dashboard** — overview of all deployed personnel with alert indicators and quick stats
- **Real-time alerts** — triggered when vitals or equipment breach configured thresholds (e.g. low blood oxygen, high heart rate, max altitude)
- **Full CRUD** — add, edit, and delete personnel records
- **Per-personnel tracking:**
  - Health vitals: heart rate, blood oxygen, body temperature, blood pressure
  - Equipment: oxygen level, radio status, GPS status, battery level
  - Environmental data: temperature, wind speed, visibility, weather condition
  - Medical history: conditions, medications, last checkup date
  - Acclimatization status and deployment duration
  - Emergency contact details

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Build Tool | Vite |

---

## Data Model

Each personnel record tracks:

```ts
Personnel {
  // Identity
  id, name, rank, unit, location, altitude, specialization, deploymentDuration

  // Health
  healthStatus
  vitalSigns: { heartRate, bloodOxygen, bodyTemperature, bloodPressure }

  // Equipment
  equipment: { oxygenLevel, radioStatus, gpsStatus, batteryLevel }

  // Environment
  environmentalData: { temperature, windSpeed, visibility, weatherCondition }

  // Medical
  medicalHistory: { conditions, medications, lastCheckup }
  acclimatizationStatus, lastCheckIn

  // Emergency
  emergencyContact: { name, relation, phone }
}
```

Alert thresholds are configurable: `minOxygen`, `maxHeartRate`, `minTemperature`, `maxAltitude`.

---

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm

### Installation

```bash
git clone https://github.com/SUMITxHUB/Management-System.git
cd Management-System
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

```bash
npm run build      # production build
npm run preview    # preview production build
```

---

## Project Structure

```
src/
├── components/
│   ├── Login.tsx        # Admin authentication
│   └── Dashboard.tsx    # Main personnel monitoring dashboard
├── App.tsx              # Root component — login/dashboard routing
├── types.ts             # TypeScript interfaces (Personnel, Alerts, Credentials)
├── index.css            # Tailwind CSS styles
└── main.tsx             # App entry point
```

---

## Author

**Sumit Kumar** — [GitHub](https://github.com/SUMITxHUB) · [LinkedIn](https://linkedin.com/in/sumit16)
B.Tech CSE, KIIT University (2022–2026)
