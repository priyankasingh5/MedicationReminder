import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import PaletteIcon from "@mui/icons-material/Palette";
import TranslateIcon from "@mui/icons-material/Translate";
import AccessAlarmIcon from "@mui/icons-material/AccessAlarm";
import { useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { settings, updateSettings } = useApp();

  const notificationsOn = settings?.notificationsOn ?? true;
  const theme = settings?.theme ?? "dark";
  const snooze = settings?.snoozeMinutes ?? 10;
  const language = settings?.language ?? "en";

  const handleToggleNotifications = () => {
    updateSettings({ notificationsOn: !notificationsOn });
    toast.success(
      !notificationsOn
        ? "Notifications enabled ✅"
        : "Notifications disabled"
    );
  };

  const handleSnoozeChange = (m) => {
    updateSettings({ snoozeMinutes: m });
    toast.success(`Default snooze set to ${m} min ⏰`);
  };

  const handleThemeChange = (value) => {
    updateSettings({ theme: value });
    toast.success(`Theme set to ${value === "dark" ? "Dark" : value === "light" ? "Light" : "System"} mode`);
    // Optional: yaha body par class apply kar sakte ho
    // document.documentElement.dataset.theme = value;
  };

  const handleLanguageChange = (value) => {
    updateSettings({ language: value });
    toast.success(
      value === "hi" ? "Language set to Hindi 🇮🇳" : "Language set to English"
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-emerald-400">Settings</h2>

      {/* Notifications */}
      <SettingCard
        icon={<NotificationsActiveIcon className="text-amber-400" />}
        title="Notifications"
        description="Medicine reminders, refill alerts, daily health tracking updates"
      >
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={notificationsOn}
            onChange={handleToggleNotifications}
            className="accent-emerald-500"
          />
          Enable notifications
        </label>
        <p className="text-[10px] text-slate-500 mt-1">
          (App internally use karega: reminder popups & sounds on/off)
        </p>
      </SettingCard>

      {/* Snooze Setting */}
      <SettingCard
        icon={<AccessAlarmIcon className="text-sky-400" />}
        title="Reminder Snooze"
        description="Reminder will notify again after selected minutes"
      >
        <div className="flex gap-2">
          {[5, 10, 15].map((m) => (
            <button
              key={m}
              onClick={() => handleSnoozeChange(m)}
              className={`px-2 py-1 rounded-md text-[11px] border ${
                snooze === m
                  ? "bg-emerald-500 text-slate-900 border-emerald-500"
                  : "bg-slate-800 text-slate-300 border-slate-700 hover:border-emerald-500"
              }`}
            >
              {m} min
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 mt-1">
          Current default snooze:{" "}
          <span className="font-semibold text-emerald-400">
            {snooze} min
          </span>
        </p>
      </SettingCard>

      {/* Theme Toggle */}
      <SettingCard
        icon={<PaletteIcon className="text-purple-400" />}
        title="App Theme"
        description="Appearance preferences"
      >
        <select
          value={theme}
          onChange={(e) => handleThemeChange(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-md p-1 text-xs text-slate-300"
        >
          <option value="dark">Dark Mode</option>
          <option value="light">Light Mode</option>
          <option value="system">System Default</option>
        </select>
        <p className="text-[10px] text-slate-500 mt-1">
          (Abhi UI mostly dark hai – future me full theme switch add kar sakte
          ho.)
        </p>
      </SettingCard>

      {/* Language */}
      <SettingCard
        icon={<TranslateIcon className="text-green-400" />}
        title="Language"
        description="Select your preferred language"
      >
        <select
          value={language}
          onChange={(e) => handleLanguageChange(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-md p-1 text-xs text-slate-300"
        >
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </select>
        <p className="text-[10px] text-slate-500 mt-1">
          (Future: multi-language strings ke saath full translation.)
        </p>
      </SettingCard>

      <p className="text-[10px] text-slate-500 text-center italic mt-4">
        Future: Account security + Data backup + Sync to cloud ☁️
      </p>
    </div>
  );
}


function SettingCard({ icon, title, description, children }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs space-y-3">
      <div className="flex items-center gap-2">
        {icon}
        <div>
          <p className="text-sm font-semibold text-slate-200">{title}</p>
          <p className="text-[10px] text-slate-400">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
