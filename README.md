# BurnoutIQ

Enterprise AI workforce burnout prediction platform. Predicts employee burnout risk 30 days earlier than traditional methods using 50+ behavioral signals.

## Quick Start (any computer)

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- [pnpm](https://pnpm.io/) v8 or later (`npm install -g pnpm`)

### Install & Run

```bash
# 1. Clone or unzip the project
cd burnoutiq

# 2. Install all dependencies
pnpm install

# 3. Start the frontend
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/burnoutiq run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Login

The app uses a demo authentication system — **any email + any password** grants access.

Example:
- **Email:** `admin@company.com`
- **Password:** `password123`

Or click **View Demo** on the landing page to skip login entirely.

## Features

| Feature | Description |
|---|---|
| **Landing Page** | Cinematic 3D particle sphere — 1,247 employee nodes color-coded by risk level, EKG waveform, radar sweep |
| **Login** | 3D rotating globe background, show/hide password, remember me |
| **Intelligence Center** | 8 live KPI cards with animated counters, burnout trend chart (12 months), risk distribution donut, department risk bar chart |
| **Department Heatmap** | 8 dept × 4 risk level color-coded grid with tooltips |
| **Employee Drill-Down** | Click any employee row → modal with behavioral signals, AI recommendations |
| **Notification Center** | Real-time alert panel — Critical / High / System severity levels |
| **File Upload Center** | Drag-and-drop CSV/XLSX/PDF upload with processing animation and history |
| **Export PDF** | 3-page jsPDF report — KPI summary, employee table, trend charts |
| **Export Excel** | 4-sheet XLSX — Executive KPIs, High-Risk Employees, Department Analytics, 12-Month Trend |
| **Settings** | Risk threshold sliders, GDPR toggles, data retention, email alerts config |

## Tech Stack

- **Frontend:** React 18 + Vite + TypeScript
- **3D:** Three.js (landing page sphere + login globe)
- **Animation:** GSAP
- **Charts:** Chart.js + react-chartjs-2
- **PDF Export:** jsPDF + html2canvas
- **Excel Export:** xlsx (SheetJS)
- **Routing:** wouter
- **Styling:** Tailwind CSS v4

## Project Structure

```
artifacts/burnoutiq/
├── src/
│   ├── pages/
│   │   ├── Landing.tsx          # Cinematic 3D landing page
│   │   ├── Login.tsx            # Executive Access login
│   │   ├── Dashboard.tsx        # Main intelligence center
│   │   └── not-found.tsx        # 404 page
│   ├── components/dashboard/
│   │   ├── EmployeeModal.tsx     # Employee drill-down modal
│   │   ├── NotificationCenter.tsx # Alert panel
│   │   ├── HeatmapCard.tsx      # Dept × risk heatmap
│   │   └── SettingsPanel.tsx    # Platform settings
│   └── utils/
│       ├── auth.ts              # Session management
│       ├── exportReport.ts      # PDF export
│       └── exportExcel.ts       # Excel export
```

## Running in Production (static build)

```bash
# Build static files
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/burnoutiq run build

# Preview the build
PORT=3000 BASE_PATH=/ pnpm --filter @workspace/burnoutiq run preview
```

The `dist/` folder contains a fully static site that can be hosted on Netlify, Vercel, GitHub Pages, or any static host.

## Color System

| Token | Value | Use |
|---|---|---|
| Deep Graphite | `#060609` | Page background |
| Champagne Gold | `#D4AF37` | Primary accent, CTAs |
| Platinum Ivory | `#FDFBF7` | Primary text |
| Danger Red | `#EF4444` | Critical / High risk |
| Amber | `#F59E0B` | High / warning states |
| Emerald | `#10B981` | Low risk / success |
| Blue | `#3B82F6` | Medium risk / info |

## Notes

- Three.js scenes require WebGL. The app gracefully falls back (no crash) in environments without GPU.
- Auth is a frontend-only simulation — suitable for demos. Replace `utils/auth.ts` with a real API call for production.
- All employee data is anonymized and randomly generated for demonstration purposes.
