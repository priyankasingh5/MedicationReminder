import { NavLink } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

const links = [
  { to: "/app", label: "Dashboard" },
  { to: "/app/medications", label: "Add & Manage" },
  { to: "/app/reminders", label: "Reminders" },
  { to: "/app/calendar", label: "Calendar" },
  { to: "/app/health", label: "Health Tracking" },
  { to: "/app/history", label: "History & Reports" },
  { to: "/app/refill", label: "Refill Reminder" },
  { to: "/app/profile", label: "Profile" },
  { to: "/app/settings", label: "Settings" },
];

export default function Sidebar() {
  const { user, logout } = useApp();

  return (
    <aside className="hidden md:flex flex-col w-60 h-screen bg-slate-950 border-r border-slate-800">
      {/* Top brand */}
      <div className="px-4 py-4 border-b border-slate-800">
        <div className="text-xl font-bold text-emerald-400">MedTrack</div>
        <p className="text-[11px] text-slate-400">
          Daily dose, on time – every time.
        </p>
      </div>

      {/* Links – scrollable part */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/app"}
            className={({ isActive }) =>
              `block px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/40"
                  : "text-slate-300 hover:bg-slate-900 hover:text-white"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      {/* ✅ Fixed bottom: Logged in as + Logout + version */}
      <div className="mt-auto px-4 py-3 border-t border-slate-800 text-[11px] text-slate-500">
        {user && (
          <>
            <p className="mb-0.5">Logged in as</p>
            <p className="text-emerald-300 text-xs break-all">
              {user.email}
            </p>
            <button
              type="button"
              onClick={logout}
              className="mt-1 text-[11px] text-red-400 hover:text-red-300"
            >
              Logout
            </button>
          </>
        )}

        <p className="mt-2 text-[10px] text-slate-600">
          v1.0 • React + Spring Boot
        </p>
      </div>
    </aside>
  );
}
