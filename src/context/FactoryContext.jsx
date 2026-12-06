import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_WORKERS,
  INITIAL_MACHINES,
  INITIAL_PRODUCTION_ORDERS,
  INITIAL_MAINTENANCE_TASKS,
  INITIAL_SAFETY_INCIDENTS,
  INITIAL_ALERTS,
} from '../data/mockFactoryData';

const STORAGE_KEY = 'factorypulse_v1';
const USER_STORAGE_KEY = 'factorypulse_user';

const cloneInitialState = () => ({
  workers: INITIAL_WORKERS.map((w) => ({
    ...w,
    certifications: [...(w.certifications || [])],
  })),
  machines: INITIAL_MACHINES.map((m) => ({ ...m })),
  productionOrders: INITIAL_PRODUCTION_ORDERS.map((o) => ({
    ...o,
    assignedWorkerIds: [...(o.assignedWorkerIds || [])],
  })),
  maintenanceTasks: INITIAL_MAINTENANCE_TASKS.map((t) => ({ ...t })),
  safetyIncidents: INITIAL_SAFETY_INCIDENTS.map((s) => ({ ...s })),
  alerts: INITIAL_ALERTS.map((a) => ({ ...a })),
});

const loadInitialState = () => {
  const defaults = cloneInitialState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      workers: Array.isArray(parsed.workers) ? parsed.workers : defaults.workers,
      machines: Array.isArray(parsed.machines) ? parsed.machines : defaults.machines,
      productionOrders: Array.isArray(parsed.productionOrders)
        ? parsed.productionOrders
        : defaults.productionOrders,
      maintenanceTasks: Array.isArray(parsed.maintenanceTasks)
        ? parsed.maintenanceTasks
        : defaults.maintenanceTasks,
      safetyIncidents: Array.isArray(parsed.safetyIncidents)
        ? parsed.safetyIncidents
        : defaults.safetyIncidents,
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : defaults.alerts,
    };
  } catch {
    return defaults;
  }
};

function getInitialUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const FactoryContext = createContext(null);

export function FactoryProvider({ children }) {
  const [initial] = useState(() => loadInitialState());
  const [workers, setWorkers] = useState(initial.workers);
  const [machines, setMachines] = useState(initial.machines);
  const [productionOrders, setProductionOrders] = useState(initial.productionOrders);
  const [maintenanceTasks, setMaintenanceTasks] = useState(initial.maintenanceTasks);
  const [safetyIncidents, setSafetyIncidents] = useState(initial.safetyIncidents);
  const [alerts, setAlerts] = useState(initial.alerts);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentUser, setCurrentUser] = useState(getInitialUser);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          workers,
          machines,
          productionOrders,
          maintenanceTasks,
          safetyIncidents,
          alerts,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [workers, machines, productionOrders, maintenanceTasks, safetyIncidents, alerts]);

  const simulateTick = useCallback(() => {
    setMachines((prevMachines) => {
      const updated = prevMachines.map((m) => {
        if (m.status !== 'Operating') return m;
        const tempDelta = Math.floor(Math.random() * 5) - 2;
        const utilDelta = Math.floor(Math.random() * 5) - 2;
        return {
          ...m,
          temperature: Math.max(45, Math.min(92, m.temperature + tempDelta)),
          utilization: Math.max(55, Math.min(99, m.utilization + utilDelta)),
        };
      });

      const hotMachine = updated.find(
        (m) => m.status === 'Operating' && m.temperature >= 83
      );
      if (hotMachine) {
        setAlerts((prevAlerts) => {
          const alreadyOpen = prevAlerts.some(
            (a) => !a.acknowledged && a.title.includes(hotMachine.id)
          );
          if (alreadyOpen) return prevAlerts;
          return [
            {
              id: `AL-${Date.now().toString().slice(-4)}`,
              type: 'Thermal',
              severity: 'Medium',
              title: `Elevated Temp on ${hotMachine.id} (${hotMachine.temperature}°C)`,
              message: `${hotMachine.name} operating near upper thermal threshold.`,
              timestamp: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              acknowledged: false,
            },
            ...prevAlerts,
          ];
        });
      }

      return updated;
    });

    setProductionOrders((prevOrders) =>
      prevOrders.map((order) => {
        if (order.status === 'Completed' || order.completedUnits >= order.targetUnits) {
          return order;
        }
        const added = Math.floor(Math.random() * 5) + 4;
        const nextCompleted = Math.min(order.targetUnits, order.completedUnits + added);
        return {
          ...order,
          completedUnits: nextCompleted,
          status: nextCompleted >= order.targetUnits ? 'Completed' : order.status,
        };
      })
    );
  }, []);

  useEffect(() => {
    if (!isSimulating) return;
    const interval = setInterval(simulateTick, 3000);
    return () => clearInterval(interval);
  }, [isSimulating, simulateTick]);

  const updateMachineStatus = useCallback((machineId, newStatus) => {
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id !== machineId) return m;
        if (newStatus === 'Fault') {
          setAlerts((prevAlerts) => [
            {
              id: `AL-${Date.now().toString().slice(-4)}`,
              type: 'Fault',
              severity: 'Critical',
              title: `Machine ${m.id} Fault (${m.temperature}°C)`,
              message: `${m.name} halted and flagged for immediate inspection.`,
              timestamp: new Date().toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
              acknowledged: false,
            },
            ...prevAlerts,
          ]);
        }
        return {
          ...m,
          status: newStatus,
          utilization: newStatus === 'Operating' ? Math.max(m.utilization, 78) : 0,
        };
      })
    );
  }, []);

  const assignWorkerToMachine = useCallback((workerId, machineId) => {
    setWorkers((prev) =>
      prev.map((w) => (w.id === workerId ? { ...w, assignedMachineId: machineId } : w))
    );
  }, []);

  const addWorker = useCallback((workerObj) => {
    setWorkers((prev) => [
      {
        id: `W-${Date.now().toString().slice(-3)}`,
        assignedMachineId: null,
        status: 'Active',
        certifications: [],
        ...workerObj,
      },
      ...prev,
    ]);
  }, []);

  const logProductionOutput = useCallback((orderId, unitsAdded) => {
    const qty = Number(unitsAdded) || 0;
    if (qty <= 0) return;
    setProductionOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const nextCompleted = Math.min(order.targetUnits, order.completedUnits + qty);
        return {
          ...order,
          completedUnits: nextCompleted,
          status: nextCompleted >= order.targetUnits ? 'Completed' : order.status,
        };
      })
    );
  }, []);

  const addProductionOrder = useCallback((orderObj) => {
    setProductionOrders((prev) => [
      {
        id: `PO-${Date.now().toString().slice(-3)}`,
        completedUnits: 0,
        assignedWorkerIds: [],
        status: 'In Progress',
        ...orderObj,
        targetUnits: Number(orderObj.targetUnits) || 100,
      },
      ...prev,
    ]);
  }, []);

  const addMaintenanceTask = useCallback((taskObj) => {
    setMaintenanceTasks((prev) => [
      {
        id: `MT-${Date.now().toString().slice(-2)}`,
        completed: false,
        ...taskObj,
      },
      ...prev,
    ]);
  }, []);

  const toggleMaintenanceComplete = useCallback((taskId) => {
    setMaintenanceTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const reportSafetyIncident = useCallback((incidentObj) => {
    const newIncident = {
      id: `SI-${Date.now().toString().slice(-2)}`,
      resolved: false,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      ...incidentObj,
    };
    setSafetyIncidents((prev) => [newIncident, ...prev]);
    setAlerts((prev) => [
      {
        id: `AL-${Date.now().toString().slice(-4)}`,
        type: 'Safety',
        severity: newIncident.severity === 'Critical' ? 'Critical' : 'Medium',
        title: `Safety Incident (${newIncident.location || newIncident.machineId})`,
        message: newIncident.description,
        timestamp: newIncident.timestamp,
        acknowledged: false,
      },
      ...prev,
    ]);
  }, []);

  const resolveSafetyIncident = useCallback((incidentId) => {
    setSafetyIncidents((prev) =>
      prev.map((s) => (s.id === incidentId ? { ...s, resolved: true } : s))
    );
  }, []);

  const acknowledgeAlert = useCallback((alertId) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setIsSimulating(false);
    const fresh = cloneInitialState();
    setWorkers(fresh.workers);
    setMachines(fresh.machines);
    setProductionOrders(fresh.productionOrders);
    setMaintenanceTasks(fresh.maintenanceTasks);
    setSafetyIncidents(fresh.safetyIncidents);
    setAlerts(fresh.alerts);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const loginAsAdmin = useCallback((username) => {
    const trimmed = typeof username === 'string' ? username.trim() : '';
    const adminUser = {
      role: 'admin',
      name: trimmed || 'Shift Supervisor',
      id: 'ADMIN-01',
    };
    setCurrentUser(adminUser);
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(adminUser));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const loginAsWorker = useCallback(
    (workerId) => {
      const worker = workers.find((w) => w.id === workerId);
      if (!worker) return;
      const workerUser = {
        role: 'worker',
        ...worker,
      };
      setCurrentUser(workerUser);
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(workerUser));
      } catch {
        // Ignore storage errors
      }
    },
    [workers]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <FactoryContext.Provider
      value={{
        workers,
        machines,
        productionOrders,
        maintenanceTasks,
        safetyIncidents,
        alerts,
        currentUser,
        loginAsAdmin,
        loginAsWorker,
        logout,
        isSimulating,
        setIsSimulating,
        updateMachineStatus,
        assignWorkerToMachine,
        addWorker,
        logProductionOutput,
        addProductionOrder,
        addMaintenanceTask,
        toggleMaintenanceComplete,
        reportSafetyIncident,
        resolveSafetyIncident,
        acknowledgeAlert,
        simulateTick,
        resetDemoData,
      }}
    >
      {children}
    </FactoryContext.Provider>
  );
}

export function useFactory() {
  const ctx = useContext(FactoryContext);
  if (!ctx) {
    throw new Error('useFactory must be used inside a FactoryProvider');
  }
  return ctx;
}