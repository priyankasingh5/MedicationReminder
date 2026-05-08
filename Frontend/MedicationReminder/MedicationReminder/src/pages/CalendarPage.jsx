import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext.jsx";

/* ------------ helpers ------------ */

function getMonthMatrix(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const firstWeekday = firstDay.getDay(); // 0 = Sun
  const totalDays = lastDay.getDate();

  const weeks = [];
  let currentWeek = [];

  for (let i = 0; i < firstWeekday; i++) {
    currentWeek.push(null);
  }

  for (let day = 1; day <= totalDays; day++) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  return weeks;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

/* ------------ main ------------ */

export default function CalendarPage() {
  const { medications, user } = useApp();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0–11

  const {
    monthLabel,
    weeks,
    dayStats,
    scheduledPerDay,
  } = useMemo(() => {
    if (!user) {
      return {
        monthLabel: "",
        weeks: [],
        dayStats: {},
        scheduledPerDay: {},
      };
    }

    const monthDate = new Date(viewYear, viewMonth, 1);
    const monthLabel = monthDate.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
    const weeks = getMonthMatrix(viewYear, viewMonth);

    const meds = Array.isArray(medications) ? medications : [];

    // ✅ schedule per day (assume daily same times)
    const scheduledPerDay = {};
    weeks.forEach((week) => {
      week.forEach((day) => {
        if (!day) return;
        const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
        const totalSlots = meds.reduce((sum, m) => {
          const times = Array.isArray(m.times) ? m.times : [];
          return sum + times.length;
        }, 0);
        scheduledPerDay[iso] = totalSlots;
      });
    });

    // ✅ stats from history: taken + missed
    const dayStats = {}; // iso -> { taken, missed, total }
    meds.forEach((m) => {
      (m.history || []).forEach((h) => {
        const iso = h.date;
        if (!iso) return;
        if (!dayStats[iso]) {
          dayStats[iso] = { taken: 0, missed: 0, total: 0 };
        }
        dayStats[iso].total += 1;
        if (h.status === "Taken") dayStats[iso].taken += 1;
        if (h.status === "Missed") dayStats[iso].missed += 1;
      });
    });

    return { monthLabel, weeks, dayStats, scheduledPerDay };
  }, [user, medications, viewYear, viewMonth]);

  const [selectedDay, setSelectedDay] = useState(null); // iso string
  const [showDayModal, setShowDayModal] = useState(false);

  const allHistory = useMemo(() => {
    if (!user) return [];
    const meds = Array.isArray(medications) ? medications : [];
    return meds.flatMap((m) =>
      (m.history || []).map((h) => ({
        ...h,
        medName: m.name,
      }))
    );
  }, [medications, user]);

  const getEntriesForDate = (iso) =>
    allHistory
      .filter((h) => h.date === iso)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  if (!user) {
    return (
      <div className="text-sm text-slate-400">
        Please login/select a user to view calendar.
      </div>
    );
  }

  const handlePrevMonth = () => {
    setViewMonth((m) => {
      if (m === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return m - 1;
    });
  };

  const handleNextMonth = () => {
    setViewMonth((m) => {
      if (m === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return m + 1;
    });
  };

  const todayIso = today.toISOString().slice(0, 10);

  const getCellInfo = (day) => {
    if (!day) return { label: "", color: "bg-transparent/0" };

    const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
    const schedule = scheduledPerDay[iso] || 0;
    const stats = dayStats[iso] || { taken: 0, missed: 0, total: 0 };

    const taken = stats.taken;
    const missed = stats.missed;
    const totalPossible = schedule || stats.total || 0;

    // default color
    let color = "bg-slate-700/40 border-slate-700/80";

    // ✅ pure no-data
    if (schedule === 0 && stats.total === 0) {
      return {
        iso,
        schedule,
        stats,
        color: "bg-slate-800/30 border-slate-800/50",
      };
    }

    // ✅ priority: missed > full-taken > partial
    if (missed > 0 && taken === 0) {
      // fully missed day
      color = "bg-rose-500/25 border-rose-400/70";
    } else if (missed > 0 && taken > 0) {
      // mix of taken + missed
      color = "bg-amber-500/30 border-amber-400/70";
    } else if (totalPossible > 0 && taken >= totalPossible) {
      // sab liya
      color = "bg-emerald-500/30 border-emerald-400/70";
    } else if (taken > 0) {
      color = "bg-amber-500/25 border-amber-400/70";
    }

    return { iso, schedule, stats, color };
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            Calendar
          </h2>
          <p className="text-xs text-slate-400">
            Month-wise overview of taken / missed doses
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={handlePrevMonth}
            className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-1 hover:bg-slate-800"
          >
            ◀
          </button>
          <span className="text-slate-100 font-semibold">
            {monthLabel}
          </span>
          <button
            onClick={handleNextMonth}
            className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-1 hover:bg-slate-800"
          >
            ▶
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 space-y-2">
        <div className="grid grid-cols-7 text-[11px] text-center text-slate-400 mb-1">
          <span>Sun</span>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
        </div>

        <div className="space-y-1">
          {weeks.map((week, i) => (
            <div key={i} className="grid grid-cols-7 gap-1">
              {week.map((day, j) => {
                if (!day) {
                  return (
                    <div
                      key={j}
                      className="h-12 rounded-xl bg-transparent"
                    />
                  );
                }

                const info = getCellInfo(day);
                const isToday =
                  info.iso === todayIso &&
                  viewMonth === today.getMonth() &&
                  viewYear === today.getFullYear();

                const hasMissed =
                  info.stats && info.stats.missed > 0;

                return (
                  <button
                    key={j}
                    type="button"
                    onClick={() => {
                      setSelectedDay(info.iso);
                      setShowDayModal(true);
                    }}
                    className={`h-12 rounded-xl border flex flex-col items-center justify-center gap-0.5 ${info.color} ${
                      isToday ? "ring-1 ring-emerald-400" : ""
                    } hover:brightness-110 transition`}
                  >
                    <span className="text-xs font-semibold text-slate-50">
                      {day}
                    </span>

                    {/* Taken/Missed count */}
                    <span className="text-[9px] text-slate-200">
                      {info.stats && (info.stats.taken || info.stats.missed)
                        ? `T:${info.stats.taken || 0} M:${info.stats.missed || 0}`
                        : info.schedule
                        ? `0/${info.schedule}`
                        : ""}
                    </span>

                    {/* small red dot if missed */}
                    {hasMissed && (
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-slate-400">
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-emerald-500/60 border border-emerald-400/70" />
            <span>All doses taken</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-amber-500/60 border border-amber-400/70" />
            <span>Partial / mix</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-rose-500/60 border border-rose-400/70" />
            <span>Missed (no taken)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-slate-700/70 border border-slate-700" />
            <span>History only / schedule unknown</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-full bg-slate-800/70 border border-slate-800/70" />
            <span>No data</span>
          </div>
        </div>
      </div>

      {/* Day detail modal */}
      {showDayModal && selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-800 p-4 text-xs text-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">
                  Details for {selectedDay}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  Taken / Missed / other status on this day
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDayModal(false);
                  setSelectedDay(null);
                }}
                className="px-2 py-1 rounded-lg bg-rose-500 text-[11px] text-white"
              >
                Close
              </button>
            </div>

            <div className="mt-3 max-h-64 overflow-y-auto">
              {getEntriesForDate(selectedDay).length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No history records for this day.
                </p>
              ) : (
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="text-slate-400 text-[11px]">
                      <th className="py-1 pr-2">Time</th>
                      <th className="py-1 pr-2">Medication</th>
                      <th className="py-1 pr-2">Status</th>
                      <th className="py-1 pr-2">Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getEntriesForDate(selectedDay).map((e) => (
                      <tr
                        key={e.id}
                        className="border-b border-slate-800/60"
                      >
                        <td className="py-1 pr-2 text-slate-200">
                          {e.time || "--"}
                        </td>
                        <td className="py-1 pr-2 text-slate-200">
                          {e.medName}
                        </td>
                        <td className="py-1 pr-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] border ${
                              e.status === "Taken"
                                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/60"
                                : e.status === "Missed"
                                ? "bg-rose-500/20 text-rose-300 border-rose-500/60"
                                : "bg-slate-700/40 text-slate-200 border-slate-600"
                            }`}
                          >
                            {e.status}
                          </span>
                        </td>
                        <td className="py-1 pr-2 text-slate-400">
                          {e.source || "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="text-[10px] text-slate-500 text-center italic">
        Calendar uses medication history (Taken / Missed) + schedule to
        estimate adherence per day.
      </p>
    </div>
  );
}
