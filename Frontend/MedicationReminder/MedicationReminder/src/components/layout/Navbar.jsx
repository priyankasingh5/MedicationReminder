import { useApp } from "../../context/AppContext.jsx";

export default function Navbar() {
  const { activeUser, users, switchUser, logout } = useApp();

  return (
    <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-950/80 backdrop-blur">
      <div>
        <h1 className="text-lg font-semibold text-slate-100">
          Medication Reminder
        </h1>
        <p className="text-xs text-slate-400">
          Smart scheduling • Health tracking • Refill alerts
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* multi-user switch */}
        <select
          className="bg-slate-900 border border-slate-700 text-xs text-slate-100 rounded-lg px-2 py-1"
          value={activeUser?.id || ""}
          onChange={(e) => switchUser(Number(e.target.value))}
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name || u.email}
            </option>
          ))}
        </select>

        <button
          onClick={logout}
          className="px-3 py-1.5 text-xs rounded-lg bg-red-500 text-white hover:bg-red-600"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
