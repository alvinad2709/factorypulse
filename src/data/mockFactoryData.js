export const INITIAL_WORKERS = [
  { id: 'W-101', name: 'Aarav Kulkarni', role: 'Senior CNC Operator', skillLevel: 'Senior', certifications: ['CNC-L2', 'Safety-ISO'], assignedMachineId: 'M-01', shift: 'Morning', status: 'Active' },
  { id: 'W-102', name: 'Priya Nair', role: 'Robotics Technician', skillLevel: 'Lead', certifications: ['Weld-Auto', 'High-Voltage', 'Safety-ISO'], assignedMachineId: 'M-02', shift: 'Morning', status: 'Active' },
  { id: 'W-103', name: 'Rohan Deshmukh', role: 'Assembly Specialist', skillLevel: 'Mid', certifications: ['Assembly-L1'], assignedMachineId: 'M-03', shift: 'Morning', status: 'On Break' },
  { id: 'W-104', name: 'Sneha Patil', role: 'Quality & Packaging Tech', skillLevel: 'Mid', certifications: ['Pack-Auto', 'Safety-ISO'], assignedMachineId: 'M-05', shift: 'Morning', status: 'Active' },
  { id: 'W-105', name: 'Vikram Joshi', role: 'CNC Machinist', skillLevel: 'Junior', certifications: ['CNC-L1'], assignedMachineId: null, shift: 'Morning', status: 'Active' },
  { id: 'W-106', name: 'Meera Iyer', role: 'Line Supervisor', skillLevel: 'Lead', certifications: ['CNC-L2', 'Weld-Auto', 'Safety-ISO'], assignedMachineId: 'M-04', shift: 'Evening', status: 'Off Duty' },
  { id: 'W-107', name: 'Kabir Sharma', role: 'Maintenance Engineer', skillLevel: 'Senior', certifications: ['High-Voltage', 'Hydraulics', 'Safety-ISO'], assignedMachineId: null, shift: 'Morning', status: 'Active' },
  { id: 'W-108', name: 'Ananya Verma', role: 'Packaging Operator', skillLevel: 'Junior', certifications: ['Pack-Auto'], assignedMachineId: 'M-06', shift: 'Night', status: 'Off Duty' },
];

export const INITIAL_MACHINES = [
  { id: 'M-01', name: 'Haas VF-4 CNC Mill', line: 'Line A — Precision', requiredCert: 'CNC-L2', status: 'Operating', utilization: 88, temperature: 64, operatingHours: 1420, downtimeMinutes: 35, lastServiced: '2026-11-18', healthScore: 94 },
  { id: 'M-02', name: 'KUKA KR-210 Welder', line: 'Line A — Precision', requiredCert: 'Weld-Auto', status: 'Operating', utilization: 92, temperature: 76, operatingHours: 1890, downtimeMinutes: 20, lastServiced: '2026-11-22', healthScore: 89 },
  { id: 'M-03', name: 'Bosch Rexroth Assembler', line: 'Line B — Sub-Assembly', requiredCert: 'Assembly-L1', status: 'Idle', utilization: 41, temperature: 45, operatingHours: 980, downtimeMinutes: 110, lastServiced: '2026-11-10', healthScore: 82 },
  { id: 'M-04', name: 'DMG Mori Lathe X2', line: 'Line B — Sub-Assembly', requiredCert: 'CNC-L2', status: 'Fault', utilization: 0, temperature: 89, operatingHours: 2310, downtimeMinutes: 185, lastServiced: '2026-10-29', healthScore: 54 },
  { id: 'M-05', name: 'TetraPak High-Speed Sealer', line: 'Line C — Packaging', requiredCert: 'Pack-Auto', status: 'Operating', utilization: 79, temperature: 58, operatingHours: 1120, downtimeMinutes: 45, lastServiced: '2026-11-28', healthScore: 96 },
  { id: 'M-06', name: 'ABB Palletizer P4', line: 'Line C — Packaging', requiredCert: 'Pack-Auto', status: 'Operating', utilization: 74, temperature: 52, operatingHours: 870, downtimeMinutes: 15, lastServiced: '2026-12-01', healthScore: 98 },
];

export const INITIAL_PRODUCTION_ORDERS = [
  { id: 'PO-401', productName: 'EV Motor Housing Castings', line: 'Line A — Precision', targetUnits: 500, completedUnits: 410, deadline: '2026-12-06 18:00', assignedWorkerIds: ['W-101', 'W-102'], status: 'In Progress' },
  { id: 'PO-402', productName: 'Hydraulic Valve Manifolds', line: 'Line B — Sub-Assembly', targetUnits: 300, completedUnits: 145, deadline: '2026-12-06 16:00', assignedWorkerIds: ['W-103'], status: 'Delayed' },
  { id: 'PO-403', productName: 'Battery Enclosure Seals', line: 'Line C — Packaging', targetUnits: 1200, completedUnits: 980, deadline: '2026-12-06 20:00', assignedWorkerIds: ['W-104'], status: 'In Progress' },
  { id: 'PO-404', productName: 'Rotor Shaft Assemblies', line: 'Line A — Precision', targetUnits: 250, completedUnits: 250, deadline: '2026-12-06 10:00', assignedWorkerIds: ['W-101'], status: 'Completed' },
];

export const INITIAL_MAINTENANCE_TASKS = [
  { id: 'MT-01', machineId: 'M-04', title: 'Spindle Bearing Replacement & Thermal Reset', priority: 'Critical', dueDate: '2026-12-06', type: 'Corrective', completed: false },
  { id: 'MT-02', machineId: 'M-02', title: 'Servo Coolant Flush & Calibration', priority: 'Medium', dueDate: '2026-12-07', type: 'Predictive', completed: false },
  { id: 'MT-03', machineId: 'M-01', title: '500-Hour Lubrication Inspection', priority: 'Low', dueDate: '2026-12-08', type: 'Preventive', completed: true },
];

export const INITIAL_SAFETY_INCIDENTS = [
  { id: 'SI-01', machineId: 'M-04', location: 'Line B — Bay 2', severity: 'Critical', description: 'Thermal overload alarm triggered on DMG Mori Lathe X2; area cordoned off.', resolved: false, timestamp: '06:15 AM' },
  { id: 'SI-02', machineId: 'M-03', location: 'Line B — Conveyor', severity: 'Low', description: 'Minor hydraulic fluid drip detected near feeder belt; spill pad placed.', resolved: true, timestamp: '04:40 AM' },
];

export const INITIAL_ALERTS = [
  { id: 'AL-01', type: 'Fault', severity: 'Critical', title: 'Machine M-04 Fault (89°C)', message: 'DMG Mori Lathe X2 halted due to spindle thermal threshold breach.', timestamp: '06:15 AM', acknowledged: false },
  { id: 'AL-02', type: 'Production', severity: 'Medium', title: 'PO-402 Behind Schedule', message: 'Line B output lagging target by 18% due to M-04 downtime.', timestamp: '06:25 AM', acknowledged: false },
  { id: 'AL-03', type: 'Thermal', severity: 'Medium', title: 'Elevated Temp on M-02 (76°C)', message: 'KUKA KR-210 Welder operating near upper thermal band.', timestamp: '06:40 AM', acknowledged: false },
];