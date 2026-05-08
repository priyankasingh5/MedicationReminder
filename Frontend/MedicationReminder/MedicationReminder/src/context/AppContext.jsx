import { createContext, useContext, useState } from "react";

const AppContext = createContext(null);

// ✅ Backend Base URL
const API_BASE = "http://localhost:8085/api";

const defaultSettings = {
  notificationsOn: true,
  theme: "dark",
  snoozeMinutes: 10,
  language: "en",
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [medications, setMedications] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [isLoading, setIsLoading] = useState(false);

  /* -------------------- LOADERS -------------------- */

  const loadMedications = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/medications/user/${userId}`);
      const data = await res.json();
      setMedications((data || []).map((m) => ({ snoozes: {}, ...m })));
    } catch {
      setMedications([]);
    }
  };

  const loadVitals = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/vitals/user/${userId}`);
      const data = await res.json();
      setVitals(data || []);
    } catch {
      setVitals([]);
    }
  };

  const loadSettings = async (userId) => {
    try {
      const res = await fetch(`${API_BASE}/settings/user/${userId}`);
      const data = await res.json();
      if (!data) throw new Error();

      setSettings({
        notificationsOn: data.notificationsOn ?? true,
        theme: data.theme || "dark",
        snoozeMinutes: data.snoozeMinutes ?? 10,
        language: data.language || "en",
      });
    } catch {
      setSettings(defaultSettings);
    }
  };

  const loadAllForUser = async (userId) => {
    await Promise.all([
      loadMedications(userId),
      loadVitals(userId),
      loadSettings(userId),
    ]);
  };

  /* -------------------- ✅ LOGIN -------------------- */

  const login = async (email, password = "") => {
    if (!email) return;

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error("Login failed");

      const data = await res.json();
      setUser(data);
      await loadAllForUser(data.id);
    } catch (e) {
      console.error("Login error:", e);
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  /* -------------------- ✅ REGISTER -------------------- */

  const register = async (payload) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Register failed");

      const data = await res.json();
      setUser(data);
      await loadAllForUser(data.id);
    } catch (e) {
      console.error("Register error:", e);
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setMedications([]);
    setVitals([]);
    setSettings(defaultSettings);
  };

  const switchUser = () => {};

  /* -------------------- PROFILE -------------------- */

  const updateProfile = async (profileData) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user, ...profileData }),
      });

      const updated = await res.json();
      setUser(updated);
    } catch (e) {
      console.error("updateProfile error:", e);
    }
  };

  /* -------------------- MEDICATIONS -------------------- */

  const addMedication = async (med) => {
    if (!user) return;

    try {
      const res = await fetch(`${API_BASE}/medications/user/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(med),
      });

      const saved = await res.json();
      setMedications((prev) => [...prev, { snoozes: {}, ...saved }]);
    } catch (e) {
      console.error("addMedication error:", e);
    }
  };

  const deleteMedication = async (id) => {
    try {
      await fetch(`${API_BASE}/medications/${id}`, { method: "DELETE" });
    } finally {
      setMedications((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const toggleDoseStatus = async (medId, timeIndex) => {
    try {
      const res = await fetch(
        `${API_BASE}/medications/${medId}/toggle/${timeIndex}?source=manual-toggle`,
        { method: "POST" }
      );
      const updated = await res.json();

      setMedications((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
    } catch (e) {
      console.error(e);
    }
  };

  const toggleDose = async (medId, time) => {
    const med = medications.find((m) => m.id === medId);
    if (!med) return;

    const index = (med.times || []).indexOf(time);
    if (index === -1) return;

    await toggleDoseStatus(medId, index);
  };

  const snoozeDose = (medId, time, minutes) => {
    const mins = minutes || settings.snoozeMinutes;
    const snoozeUntil = new Date(Date.now() + mins * 60000).toISOString();

    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, snoozes: { ...m.snoozes, [time]: snoozeUntil } }
          : m
      )
    );
  };

  const updateMedicationStock = async (medId, newStock) => {
    try {
      const res = await fetch(
        `${API_BASE}/medications/${medId}/stock?newStock=${newStock}`,
        { method: "POST" }
      );

      const updated = await res.json();

      setMedications((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
    } catch (e) {
      console.error(e);
    }
  };

  /* -------------------- VITALS -------------------- */

  const addVitalEntry = async (entry) => {
    if (!user) return;

    try {
      const res = await fetch(`${API_BASE}/vitals/user/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });

      const saved = await res.json();
      setVitals((prev) => [saved, ...prev]);
    } catch (e) {
      console.error(e);
    }
  };

  /* -------------------- SETTINGS -------------------- */

  const updateSettings = async (patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));

    if (!user) return;

    try {
      const res = await fetch(`${API_BASE}/settings/user/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, ...patch }),
      });

      const saved = await res.json();
      setSettings(saved);
    } catch (e) {
      console.error(e);
    }
  };

  /* -------------------- CONTEXT -------------------- */

  const value = {
    user,
    medications,
    vitals,
    settings,
    isLoading,

    login,
    register,
    logout,
    switchUser,

    updateProfile,

    addMedication,
    deleteMedication,
    toggleDoseStatus,
    toggleDose,
    snoozeDose,
    updateMedicationStock,

    addVitalEntry,

    updateSettings,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
