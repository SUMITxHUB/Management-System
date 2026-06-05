# 🪖 Offline Acclimatization Management System

A web application to track and manage health, equipment, and environmental conditions for personnel deployed in extreme environments. Built as a minor project during B.Tech (2024–2025).

---

## Overview

The system provides real-time alerts, quick stats, and detailed personnel insights through a secure admin dashboard. Designed for offline use in high-altitude or remote deployments where connectivity is limited.

---

## Features

- **Secure login** — role-based authentication for administrators
- **Admin dashboard** — real-time alerts, quick stats, and personnel overview
- **Personnel management** — full CRUD (add, edit, delete) for personnel records
- **Health & equipment monitoring** — track vital signs, gear status, and environmental conditions
- **Responsive UI** — clean, mobile-friendly interface built with Tailwind CSS

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Build Tool | Vite |
| Language | TypeScript (97%) |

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

### Other commands

```bash
npm run build      # production build
npm run preview    # preview production build
```

---

## Project Structure

```
src/
├── components/     # React components (Login, Dashboard, Modals)
├── index.css       # Tailwind CSS styles
├── main.tsx        # App entry point
├── App.tsx         # Root component
├── types.ts        # TypeScript interfaces
```

---

## Author

**Sumit Kumar** — [GitHub](https://github.com/SUMITxHUB) · [LinkedIn](https://linkedin.com/in/sumit16)
B.Tech CSE, KIIT University (2022–2026)
