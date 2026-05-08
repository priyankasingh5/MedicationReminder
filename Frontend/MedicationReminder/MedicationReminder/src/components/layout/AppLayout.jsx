import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import ReminderNotifier from "../ReminderNotifier.jsx";

export default function AppLayout() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const titlesMap = {
    "/app": "Dashboard",
    "/app/medications": "Medications",
    "/app/reminders": "Reminders",
    "/app/calendar": "Calendar",
    "/app/health": "Health Tracking",
    "/app/history": "History",
    "/app/refill": "Refill Reminder",
    "/app/profile": "Profile",
    "/app/settings": "Settings",
  };

  const pageTitle = titlesMap[location.pathname] || "MedTrack";

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* 🔔 Notification engine (hidden component) */}
      <ReminderNotifier />

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="px-4 py-5 border-b border-slate-800">
          <h1 className="text-xl font-bold text-emerald-400">MedTrack</h1>
          <p className="text-xs text-slate-400">Smart Medication Tracker</p>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-1 text-sm">
          {[
            { name: "Dashboard", path: "/app" },
            { name: "Medications", path: "/app/medications" },
            { name: "Reminders", path: "/app/reminders" },
            { name: "Calendar", path: "/app/calendar" },
            { name: "Health Tracking", path: "/app/health" },
            { name: "History", path: "/app/history" },
            { name: "Refill Reminder", path: "/app/refill" },
            { name: "Profile", path: "/app/profile" },
            { name: "Settings", path: "/app/settings" },
          ].map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg transition ${
                  isActive
                    ? "bg-emerald-500/20 text-emerald-300 border-l-4 border-emerald-400"
                    : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {user && (
          <div className="px-4 py-4 border-t border-slate-800 text-xs">
            <p className="text-slate-400 mb-1">Logged in as</p>
            <p className="font-semibold text-emerald-300 truncate">{user.email}</p>
            <button
              onClick={handleLogout}
              className="mt-3 text-red-400 hover:text-red-300 font-semibold"
            >
              Logout
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        <header className="h-14 border-b border-slate-800 flex items-center px-6">
          <h2 className="text-sm font-semibold text-slate-200">
            {pageTitle}
          </h2>
        </header>

        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
