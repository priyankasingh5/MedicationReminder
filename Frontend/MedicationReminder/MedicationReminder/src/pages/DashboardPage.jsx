import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import RefillSummaryCard from "../components/RefillSummaryCard.jsx";

/* ---------------- HELPERS ---------------- */

function getLast7Dates() {
  const result = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    result.push({ iso, dateObj: d });
  }
  return result;
}

function formatShortDate(d) {
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

/* ---------------- MAIN COMPONENT ---------------- */

export default function DashboardPage() {
  const { medications, user } = useApp();

  const {
    totalDosesToday,
    takenDosesToday,
    pendingDosesToday,
    missedDosesToday,
    adherenceToday,
    todayMeds,
    last7ChartData,
  } = useMemo(() => {
    if (!user) {
      return {
        totalDosesToday: 0,
        takenDosesToday: 0,
        pendingDosesToday: 0,
        missedDosesToday: 0,
        adherenceToday: 0,
        todayMeds: [],
        last7ChartData: [],
      };
    }

    const userMeds = medications || [];

    let totalDosesToday = 0;
    let takenDosesToday = 0;
    let missedDosesToday = 0;

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const todayMeds = userMeds.map((m) => {
      const times = Array.isArray(m.times) ? m.times : [];
      const dailyStatus = Array.isArray(m.dailyStatus) ? m.dailyStatus : [];

      totalDosesToday += times.length;
      takenDosesToday += dailyStatus.filter((s) => s === "Taken").length;

      // MISSED detection (Pending + time beet chuka)
      times.forEach((time, i) => {
        const status = dailyStatus[i] || "Pending";
        const [hh, mm] = time.split(":").map(Number);
        const doseMinutes = hh * 60 + mm;
        if (status === "Pending" && doseMinutes < currentMinutes) {
          missedDosesToday++;
        }
      });

      const taken = dailyStatus.filter((s) => s === "Taken").length;
      const pending = Math.max(0, times.length - taken);

      return {
        id: m.id,
        name: m.name,
        dosage: m.dosage,
        times,
        taken,
        pending,
      };
    });

    const pendingDosesToday = Math.max(0, totalDosesToday - takenDosesToday);

    const adherenceToday =
      totalDosesToday === 0
        ? 0
        : Math.round((takenDosesToday / totalDosesToday) * 100);

    // LAST 7 DAYS CHART
    const last7Dates = getLast7Dates();
    const allHistory = userMeds.flatMap((m) => m.history || []);

    const last7ChartData = last7Dates.map(({ iso, dateObj }) => {
      const takenCount = allHistory.filter(
        (h) => h.date === iso && h.status === "Taken"
      ).length;

      const missedCount = allHistory.filter(
        (h) => h.date === iso && h.status === "Missed"
      ).length;

      return {
        date: iso,
        label: formatShortDate(dateObj),
        taken: takenCount,
        missed: missedCount,
      };
    });

    return {
      totalDosesToday,
      takenDosesToday,
      pendingDosesToday,
      missedDosesToday,
      adherenceToday,
      todayMeds,
      last7ChartData,
    };
  }, [medications, user]);

  const handlePrintReport = () => {
    window.print();
  };

  const maxTaken =
    last7ChartData.length > 0
      ? Math.max(...last7ChartData.map((d) => d.taken || 0))
      : 0;

  // state for last-7-days modal
  const [selectedDay, setSelectedDay] = useState(null);
  const [showDayModal, setShowDayModal] = useState(false);

  // flattened history with med name
  const allHistory = useMemo(() => {
    if (!user) return [];
    const meds = medications || [];
    return meds.flatMap((m) =>
      (m.history || []).map((h) => ({
        ...h,
        medName: m.name,
      }))
    );
  }, [medications, user]);

  const getEntriesForDate = (isoDate) =>
    allHistory
      .filter((h) => h.date === isoDate)
      .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  /* ---------- EXPORT / PRINT FOR LAST-7-DAYS MODAL ---------- */

  const exportCSVForDate = (isoDate) => {
    const entries = getEntriesForDate(isoDate);
    if (!entries.length) {
      alert("No records for this date to export.");
      return;
    }

    const rows = entries.map((e) => ({
      Date: e.date,
      Time: e.time || "",
      Medication: e.medName || "",
      Status: e.status || "",
      Source: e.source || "",
      Note: e.note || "",
    }));

    const header = Object.keys(rows[0]).join(",");
    const csv = [
      header,
      ...rows.map((r) =>
        Object.values(r)
          .map((v) => `"${String(v || "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `medtrack-${isoDate}-details.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const printDayReport = (isoDate) => {
    const entries = getEntriesForDate(isoDate);
    if (!entries.length) {
      alert("No records for this date to print.");
      return;
    }

    const popup = window.open("", "_blank");
    if (!popup) {
      alert("Please allow pop-ups to print this report.");
      return;
    }

    const rowsHtml = entries
      .map(
        (e) => `
        <tr>
          <td>${(e.time || "").replace(/</g, "&lt;")}</td>
          <td>${(e.medName || "").replace(/</g, "&lt;")}</td>
          <td>${(e.status || "").replace(/</g, "&lt;")}</td>
          <td>${(e.source || "").replace(/</g, "&lt;")}</td>
          <td>${(e.note || "").replace(/</g, "&lt;")}</td>
        </tr>`
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>MedTrack – ${isoDate} details</title>
        </head>
        <body style="font-family: Arial, sans-serif; color:#111;">
          <h2>MedTrack — Doses for ${isoDate}</h2>
          <table border="1" cellspacing="0" cellpadding="6">
            <thead>
              <tr>
                <th>Time</th>
                <th>Medication</th>
                <th>Status</th>
                <th>Source</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </body>
      </html>
    `;

    popup.document.write(html);
    popup.document.close();
    popup.focus();
    popup.print();
  };

  if (!user) {
    return (
      <div className="text-sm text-slate-400">
        Please login to view your dashboard.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">Dashboard</h2>
          <p className="text-xs text-slate-400">
            Aaj ka overview, adherence % aur last 7 din ka record
          </p>
        </div>
        <button
          onClick={handlePrintReport}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-800"
        >
          Export Report (PDF)
        </button>
      </div>

      {/* Top summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <p className="text-[11px] text-slate-400 mb-1">
            Today&apos;s Adherence
          </p>
          <p className="text-2xl font-bold text-emerald-400">
            {adherenceToday}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {takenDosesToday}/{totalDosesToday} doses taken
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <p className="text-[11px] text-slate-400 mb-1">Doses Taken Today</p>
          <p className="text-2xl font-bold text-sky-400">{takenDosesToday}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Pending: {pendingDosesToday}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <p className="text-[11px] text-slate-400 mb-1">Active Medications</p>
          <p className="text-2xl font-bold text-violet-400">
            {todayMeds.length}
          </p>
        </div>

        <RefillSummaryCard />
      </div>

      {/* Missed card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
        <p className="text-[11px] text-slate-400 mb-1">Missed Doses</p>
        <p className="text-2xl font-bold text-rose-400">{missedDosesToday}</p>
        <p className="text-[11px] text-slate-500 mt-1">Not taken on time</p>
      </div>

      {/* Today schedule */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-200">
            Today&apos;s Schedule
          </p>
          <p className="text-[10px] text-slate-500">Track per medicine doses</p>
        </div>

        {todayMeds.map((m) => (
          <div
            key={m.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/60 border border-slate-800 px-3 py-2"
          >
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-100">{m.name}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {m.times.map((t) => (
                  <span
                    key={t}
                    className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-right text-xs">
              <p className="text-emerald-400">Taken: {m.taken}</p>
              <p className="text-slate-400">Pending: {m.pending}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Last 7 days chart – interactive */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-200">
            Last 7 Days – Doses Taken
          </p>
          <p className="text-[10px] text-slate-500">
            Click a bar to see details
          </p>
        </div>

        {last7ChartData.length === 0 || maxTaken === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            Not enough history yet. As you take medicines, this chart will fill
            up.
          </p>
        ) : (
          <div className="flex items-end gap-2 h-44">
            {last7ChartData.map((d) => {
              const raw = maxTaken === 0 ? 0 : (d.taken / maxTaken) * 100;
              const heightPercent =
                d.taken === 0 ? 4 : Math.max(15, Math.round(raw));
              const isSelected = selectedDay === d.date;

              return (
                <div
                  key={d.date}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <div className="w-full h-32 flex items-end">
                    <div
                      title={`${d.label}: ${d.taken} taken`}
                      onClick={() => {
                        setSelectedDay(d.date);
                        setShowDayModal(true);
                      }}
                      className={`w-full rounded-t-xl cursor-pointer transition-shadow transform ${
                        isSelected ? "scale-y-105 shadow-lg" : ""
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    >
                      <div
                        className={`h-full w-full rounded-t-xl ${
                          d.taken > 0
                            ? "bg-emerald-500/60 border border-emerald-400/60"
                            : "bg-slate-800/60"
                        }`}
                      />
                    </div>
                  </div>

                  <span className="text-[11px] text-slate-300">{d.taken}</span>
                  <span className="text-[9px] text-slate-500">{d.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Day modal */}
        {showDayModal && selectedDay && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-slate-800 p-4 text-xs text-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">
                    Details for {selectedDay}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Doses log on this day
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => exportCSVForDate(selectedDay)}
                    className="px-2 py-1 rounded-lg bg-slate-800 text-[11px] text-slate-200"
                  >
                    Export CSV
                  </button>
                  <button
                    onClick={() => printDayReport(selectedDay)}
                    className="px-2 py-1 rounded-lg bg-slate-800 text-[11px] text-slate-200"
                  >
                    Print
                  </button>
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
              </div>

              <div className="mt-3 max-h-64 overflow-y-auto">
                {getEntriesForDate(selectedDay).length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No records for this day.
                  </p>
                ) : (
                  <table className="w-full text-left border-collapse text-[12px]">
                    <thead>
                      <tr className="text-slate-400 text-[11px]">
                        <th className="py-1 pr-2">Time</th>
                        <th className="py-1 pr-2">Medication</th>
                        <th className="py-1 pr-2">Status</th>
                        <th className="py-1 pr-2">Source</th>
                        <th className="py-1 pr-2">Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getEntriesForDate(selectedDay).map((e, idx) => (
                        <tr
                          key={(e.id ?? idx) + "-" + e.time}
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
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                e.status === "Taken"
                                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50"
                                  : e.status === "Missed"
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/50"
                                  : "bg-amber-500/20 text-amber-300 border border-amber-500/50"
                              }`}
                            >
                              {e.status}
                            </span>
                          </td>

                          <td className="py-1 pr-2 text-slate-400">
                            {e.source || "-"}
                          </td>
                          <td className="py-1 pr-2 text-slate-400">
                            {e.note || "-"}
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
      </div>
    </div>
  );
}
