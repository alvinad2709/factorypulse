# FactoryPulse — Agent Context & Handoff Spec

## 1. Project Overview
**FactoryPulse** is a unified factory operations management SaaS MVP built for the **NavUtkarsh x Leo Hackathon 2026 (Problem Statement 04)**. It connects people, machines, and production workflows across planning, assigning, producing, monitoring, maintaining, and improving—answering six live floor questions in real time using simulated telemetry persisted in `localStorage`.

- **Goal:** Working, polished MVP deployed on **Vercel** within a 15–16 hour solo sprint.
- **Architecture Rule:** 100% frontend-driven with simulated sensor telemetry and `localStorage` persistence (`factorypulse_v1`). Do not add backend servers, databases, or external API dependencies.

---

## 2. Tech Stack & Coding Rules
- **Framework:** React + Vite (**JavaScript `.jsx` / `.js` ONLY — do NOT use TypeScript or `.tsx` files**)
- **Styling:** Tailwind CSS v4 (`@import "tailwindcss";` in `src/index.css`, `@tailwindcss/vite` in `vite.config.js`)
- **Charts:** Recharts (always wrap in `<ResponsiveContainer>` with dark-mode tooltips)
- **Icons:** Lucide React (`lucide-react`)
- **Code Style:** Functional React components, clean modular files, zero console errors, and verified builds (`npm run build`).

---

## 3. Dark Industrial Design Tokens
Maintain strict visual consistency across every page and modal:
- **App Background:** `#0b0d10` (near-black charcoal)
- **Card / Panel Surface:** `#14171d`
- **Elevated / Hover Surface:** `#1a1e26`
- **Borders & Dividers:** `#1f242d` (`border-[#1f242d]`)
- **Primary Brand Accent:** `#f97316` (Industrial Orange) / Hover: `#ea580c`
- **Primary Text:** `#f3f4f6`
- **Muted / Secondary Text:** `#9ca3af`
- **Semantic Status Badges:**
  - `Operating` / `Active` / `Completed` / `Low`: Emerald (`text-emerald-400 bg-emerald-500/10 border-emerald-500/20`)
  - `Idle` / `On Break` / `Medium`: Amber (`text-amber-400 bg-amber-500/10 border-amber-500/20`)
  - `Fault` / `Delayed` / `Critical`: Rose (`text-rose-400 bg-rose-500/10 border-rose-500/20`)

---

## 4. Directory Structure
```text
src/
├── context/
│   └── FactoryContext.jsx      # Global state, actions, live simulation tick, localStorage sync
├── data/
│   └── mockFactoryData.js      # Realistic seed dataset (workers, machines, orders, logs, alerts)
├── components/
│   ├── Sidebar.jsx             # Collapsible left nav (Overview, Workforce, Machines, Production, Maintenance & Safety, Settings)
│   ├── TopBar.jsx              # Page title, "Simulate Live Pulse" toggle, "Reset Demo" button, alert bell
│   └── ui/                     # Reusable StatCard, StatusBadge, Modal components
├── pages/
│   ├── Overview.jsx            # Operations dashboard + 6 live operational status tiles + Recharts
│   ├── Workforce.jsx           # Shift roster, skill certifications, qualified machine assignment
│   ├── Machines.jsx            # Fleet telemetry cards, Operating/Idle/Fault toggles, detail drawer
│   ├── Production.jsx          # Batch targets, worker-to-order assignment, output logging
│   └── MaintenanceSafety.jsx   # Preventive maintenance schedules, fault diagnostics, safety incident log
├── App.jsx                     # Router/tab state wrapped in FactoryProvider
└── main.jsx                    # Entry point
```

---

## 5. Shared State Contract (`src/context/FactoryContext.jsx`)
All pages must read from and mutate state exclusively through `useFactory()` so cross-module updates (e.g., triggering a machine fault or logging a safety incident) immediately reflect on the Operations Dashboard.

- **State Collections:** `workers`, `machines`, `productionOrders`, `maintenanceTasks`, `safetyIncidents`, `alerts`, `isSimulating`
- **Exposed Actions:**
  - `updateMachineStatus(machineId, newStatus)` — sets `'Operating' | 'Idle' | 'Fault'`; auto-creates a critical alert on `'Fault'`
  - `assignWorkerToMachine(workerId, machineId)` — links operator to machine
  - `addWorker(workerObj)` — adds new operator to roster
  - `logProductionOutput(orderId, unitsAdded)` — increments `completedUnits` and auto-marks `'Completed'` when `completedUnits >= targetUnits`
  - `addProductionOrder(orderObj)` — creates a new batch production order
  - `addMaintenanceTask(taskObj)` & `toggleMaintenanceComplete(taskId)` — manages scheduled & predictive maintenance
  - `reportSafetyIncident(incidentObj)` — logs incident (`'Low' | 'Medium' | 'Critical'`) and pushes high-priority alert
  - `resolveSafetyIncident(incidentId)` — marks incident resolved
  - `acknowledgeAlert(alertId)` — dismisses/acknowledges active alert
  - `simulateTick()` — fluctuates machine temperatures/utilization, increments active production output, and occasionally triggers realistic sensor warnings
  - `resetDemoData()` — resets `localStorage` key `factorypulse_v1` back to `mockFactoryData.js`

---

## 6. Build Progress & Remaining Modules
- [x] **Phase 1: Project Setup & App Shell** (`Sidebar`, `TopBar`, Tailwind v4 config, dark industrial theme)
- [x] **Phase 2: Centralized State & Seed Data** (`FactoryContext.jsx` + `mockFactoryData.js` + Live Pulse toggle)
- [x] **Phase 3: Module 1 — Operations Dashboard (`Overview.jsx`)** (4 KPI cards, 6 live floor-question tiles, Recharts production & fleet status charts, live alert feed)
- [ ] **Phase 4: Module 2 — Workforce Management (`Workforce.jsx`)** (Shift/status filters, skill badges, qualified machine assignment dropdown, Add Operator modal)
- [ ] **Phase 5: Module 3 — Machine Monitoring (`Machines.jsx`)** (Fleet status grid, `Operating`/`Idle`/`Fault` quick controls, thermal alerts, slide-over Recharts telemetry drawer)
- [ ] **Phase 6: Module 4 — Production Management (`Production.jsx`)** (Batch order cards/table showing Product, Line, Target vs. Completed units, Progress bar, Deadline, Assigned Workers, `+ Log Output`, and `+ New Production Order`)
- [ ] **Phase 7: Module 5 — Maintenance & Safety (`MaintenanceSafety.jsx`)** (Preventive/predictive maintenance task manager + Safety Incident reporting form updating live dashboard alerts)
- [ ] **Phase 8: Final QA & Vercel Deployment** (`npm run build` clean check, responsive verification, Vercel deploy)

---

## 7. Instructions for Incoming AI Agent
1. Read `HANDOFF.md` and inspect `src/context/FactoryContext.jsx` before modifying files so you reuse existing state keys and action signatures.
2. Focus strictly on the next unchecked phase in Section 6 without rewriting already-completed modules unless fixing an integration bug.
3. Run `npm run build` after completing your changes to verify there are zero syntax or import errors, then mark the completed phase as `[x]` in Section 6.