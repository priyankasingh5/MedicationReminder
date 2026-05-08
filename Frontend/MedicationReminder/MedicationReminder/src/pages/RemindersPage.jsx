import { useMemo } from "react";
import { useApp } from "../context/AppContext.jsx";

export default function RemindersPage() {
  const { medications, user, toggleDose, snoozeDose } = useApp();

  const { reminders } = useMemo(() => {
    if (!user) return { reminders: [] };

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    // ✅ backend se already current user ke meds aa rahe hain
    const meds = Array.isArray(medications) ? medications : [];

    const list = meds.flatMap((m) => {
      const times = Array.isArray(m.times) ? m.times : [];
      const dailyStatus = Array.isArray(m.dailyStatus)
        ? m.dailyStatus
        : [];
      const snoozes = m.snoozes || {};

      return times.map((time, index) => {
        const status = dailyStatus[index] || "Pending";

        // time string -> minutes
        let doseMinutes = null;
        if (typeof time === "string" && time.includes(":")) {
          const [th, tm] = time.split(":").map(Number);
          if (!Number.isNaN(th) && !Number.isNaN(tm)) {
            doseMinutes = th * 60 + tm;
          }
        }

        const snoozeUntil = snoozes[time]
          ? new Date(snoozes[time])
          : null;
        const isSnoozed =
          snoozeUntil && snoozeUntil.getTime() > now.getTime();

        // ✅ Due (same minute, not taken + not snoozed)
        const isDue =
          !isSnoozed &&
          status !== "Taken" &&
          doseMinutes !== null &&
          doseMinutes === currentMinutes;

        // ✅ Missed (time chala gaya, abhi bhi not taken / not skipped, aur snooze bhi nahi)
        const isMissed =
          !isSnoozed &&
          status !== "Taken" &&
          status !== "Skipped" &&
          doseMinutes !== null &&
          doseMinutes < currentMinutes;

        return {
          medId: m.id,
          name: m.name,
          dosage: m.dosage,
          time,
          index,
          status,
          isDue,
          isMissed,
          isSnoozed,
          snoozeLabel: isSnoozed
            ? `Snoozed till ${snoozeUntil.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}`
            : null,
        };
      });
    });

    list.sort((a, b) => a.time.localeCompare(b.time));

    return { reminders: list };
  }, [medications, user]);

  if (!user) {
    return (
      <div className="text-sm text-slate-400">
        Please login to see reminders.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">
          Daily Reminders
        </h2>
        <p className="text-xs text-slate-400">
          Aaj ke medicine timings, due, snoozed aur missed doses
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 text-xs space-y-2">
        {reminders.length === 0 && (
          <p className="text-slate-500 text-center py-6">
            No reminders yet. Add medications with timings to see them here.
          </p>
        )}

        {reminders.map((r) => {
          // ✅ label & color decide yahan
          let label = "Pending";
          let badgeClass =
            "bg-slate-800 text-slate-300 border border-slate-700";

          if (r.status === "Taken") {
            label = "Taken";
            badgeClass =
              "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
          } else if (r.isMissed) {
            label = "Missed";
            badgeClass =
              "bg-rose-500/20 text-rose-300 border border-rose-500/60";
          } else if (r.isDue) {
            label = "Due now";
            badgeClass =
              "bg-amber-500/20 text-amber-300 border border-amber-500/60";
          }

          return (
            <div
              key={`${r.medId}-${r.time}`}
              className="flex items-center justify-between gap-3 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2"
            >
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-100">
                  {r.name}{" "}
                  {r.dosage && (
                    <span className="text-[11px] text-slate-300">
                      ({r.dosage})
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] text-slate-200">
                    {r.time}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] ${badgeClass}`}
                  >
                    {label}
                  </span>

                  {r.isSnoozed && r.snoozeLabel && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-[10px] text-indigo-300 border border-indigo-500/40">
                      {r.snoozeLabel}
                    </span>
                  )}

                  {r.isMissed && (
                    <span className="text-[10px] text-rose-300">
                      Not taken at scheduled time
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <button
                  onClick={() => toggleDose(r.medId, r.time)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-semibold ${
                    r.status === "Taken"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/60"
                      : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  }`}
                >
                  {r.status === "Taken" ? "Taken 👍" : "Take now"}
                </button>

                {r.status !== "Taken" && (
                  <button
                    type="button"
                    onClick={() => snoozeDose(r.medId, r.time, 10)}
                    className="px-3 py-1 rounded-lg text-[10px] bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700"
                  >
                    Snooze 10 min
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-slate-500 text-center italic">
        Auto notifications + sound + Snooze enabled 🔔💊 – Missed doses red
        me highlight hongi.
      </p>
    </div>
  );
}
