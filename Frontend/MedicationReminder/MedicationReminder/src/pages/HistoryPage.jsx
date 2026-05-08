import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext.jsx";

function formatDisplayDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}-${m}-${y}`;
}

export default function HistoryPage() {
  const { medications, user } = useApp();

  // all | taken | missed | others (na taken, na missed)
  const [statusFilter, setStatusFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const {
    entries,
    total,
    takenCount,
    missedCount,
    otherCount,
  } = useMemo(() => {
    if (!user) {
      return {
        entries: [],
        total: 0,
        takenCount: 0,
        missedCount: 0,
        otherCount: 0,
      };
    }

    // ✅ backend already current user ke meds bhej raha hai
    const meds = Array.isArray(medications) ? medications : [];

    // history flatten
    let allEntries = [];
    meds.forEach((m) => {
      (m.history || []).forEach((h) => {
        allEntries.push({
          ...h,
          medId: m.id,
          medName: m.name,
          dosage: m.dosage,
        });
      });
    });

    // date filter
    if (fromDate) {
      allEntries = allEntries.filter((e) => e.date >= fromDate);
    }
    if (toDate) {
      allEntries = allEntries.filter((e) => e.date <= toDate);
    }

    // status filter
    if (statusFilter === "taken") {
      allEntries = allEntries.filter((e) => e.status === "Taken");
    } else if (statusFilter === "missed") {
      allEntries = allEntries.filter((e) => e.status === "Missed");
    } else if (statusFilter === "others") {
      allEntries = allEntries.filter(
        (e) => e.status !== "Taken" && e.status !== "Missed"
      );
    }

    // sort: latest date & time first
    allEntries.sort((a, b) => {
      if (a.date === b.date) {
        return (b.time || "").localeCompare(a.time || "");
      }
      return b.date.localeCompare(a.date);
    });

    const total = allEntries.length;
    const takenCount = allEntries.filter(
      (e) => e.status === "Taken"
    ).length;
    const missedCount = allEntries.filter(
      (e) => e.status === "Missed"
    ).length;
    const otherCount = total - takenCount - missedCount;

    return { entries: allEntries, total, takenCount, missedCount, otherCount };
  }, [medications, user, fromDate, toDate, statusFilter]);

  if (!user) {
    return (
      <div className="text-sm text-slate-400">
        Please login to see history.
      </div>
    );
  }

  /* ---------- EXPORT (CSV) + PRINT HANDLERS – current filtered entries ke liye ---------- */

  const handleExportCSV = () => {
    if (!entries || entries.length === 0) {
      alert("No history entries for current filters to export.");
      return;
    }

    const rows = entries.map((e) => ({
      Date: e.date,
      Time: e.time || "",
      Medication: e.medName || "",
      Dosage: e.dosage || "",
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
    const a = document.createElement("a");
    a.href = url;

    const suffix =
      (fromDate || "") +
      (toDate ? `_to_${toDate}` : "") +
      (statusFilter !== "all" ? `_${statusFilter}` : "");

    a.download = `medtrack-history${suffix ? "-" + suffix : ""}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!entries || entries.length === 0) {
      alert("No history entries for current filters to print.");
      return;
    }

    const w = window.open("", "_blank");
    if (!w) return;

    const rowsHtml = entries
      .map(
        (e) => `
        <tr>
          <td>${(e.date || "").replace(/</g, "&lt;")}</td>
          <td>${(e.time || "").replace(/</g, "&lt;")}</td>
          <td>${(e.medName || "").replace(/</g, "&lt;")}</td>
          <td>${(e.dosage || "").replace(/</g, "&lt;")}</td>
          <td>${(e.status || "").replace(/</g, "&lt;")}</td>
          <td>${(e.source || "").replace(/</g, "&lt;")}</td>
          <td>${(e.note || "").replace(/</g, "&lt;")}</td>
        </tr>
      `
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>MedTrack History Report</title>
        </head>
        <body style="font-family: Arial, sans-serif; color:#111;">
          <h2>MedTrack — History Report</h2>
          <p>
            Filters:
            ${
              fromDate
                ? ` From: <b>${fromDate}</b>`
                : ""
            }
            ${
              toDate
                ? ` To: <b>${toDate}</b>`
                : ""
            }
            ${
              statusFilter !== "all"
                ? ` Status: <b>${statusFilter}</b>`
                : ""
            }
          </p>
          <table border="1" cellspacing="0" cellpadding="6">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Medication</th>
                <th>Dosage</th>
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

    w.document.write(html);
    w.document.close();
    w.print();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">History</h2>
          <p className="text-xs text-slate-400">
            Past doses log – filter by date &amp; status (Taken / Missed)
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <p className="text-[11px] text-slate-400 mb-1">
            Total Logged Actions
          </p>
          <p className="text-2xl font-bold text-sky-400">{total}</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Dose status changes recorded
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <p className="text-[11px] text-slate-400 mb-1">Taken</p>
          <p className="text-2xl font-bold text-emerald-400">
            {takenCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Marked as &quot;Taken&quot;
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
          <p className="text-[11px] text-slate-400 mb-1">Missed / Others</p>
          <p className="text-2xl font-bold">
            <span className="text-rose-400">{missedCount}</span>
            <span className="text-slate-500 text-base"> / {otherCount}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Missed doses + Skipped / Pending etc.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-col">
            <label className="text-[10px] text-slate-400 mb-1">
              From date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="flex flex-col">
            <label className="text-[10px] text-slate-400 mb-1">
              To date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] text-slate-400 mb-1">
              Status
            </label>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`px-3 py-1 rounded-xl text-[11px] border ${
                  statusFilter === "all"
                    ? "bg-slate-100 text-slate-900 border-slate-100"
                    : "bg-slate-900 text-slate-200 border-slate-700"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("taken")}
                className={`px-3 py-1 rounded-xl text-[11px] border ${
                  statusFilter === "taken"
                    ? "bg-emerald-500 text-slate-950 border-emerald-400"
                    : "bg-slate-900 text-slate-200 border-slate-700"
                }`}
              >
                Taken
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("missed")}
                className={`px-3 py-1 rounded-xl text-[11px] border ${
                  statusFilter === "missed"
                    ? "bg-rose-500 text-slate-950 border-rose-400"
                    : "bg-slate-900 text-slate-200 border-slate-700"
                }`}
              >
                Missed
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter("others")}
                className={`px-3 py-1 rounded-xl text-[11px] border ${
                  statusFilter === "others"
                    ? "bg-amber-500 text-slate-950 border-amber-400"
                    : "bg-slate-900 text-slate-200 border-slate-700"
                }`}
              >
                Others
              </button>
            </div>
          </div>
        </div>

        {(fromDate || toDate || statusFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setFromDate("");
              setToDate("");
              setStatusFilter("all");
            }}
            className="text-[10px] text-slate-400 underline underline-offset-2"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Entries list + Export buttons */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs font-semibold text-slate-200">
              History log
            </p>
            <p className="text-[10px] text-slate-500">
              Latest entries appear first
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-950 text-[11px] text-slate-100 hover:bg-slate-800"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-950 text-[11px] text-slate-100 hover:bg-slate-800"
            >
              Print
            </button>
          </div>
        </div>

        {entries.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No history yet for selected filters. Mark doses as Taken /
            Missed / Pending to build log.
          </p>
        ) : (
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {entries.map((e) => (
              <div
                key={(e.id ?? "") + "-" + e.date + "-" + (e.time ?? "")}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/60 border border-slate-800 px-3 py-2"
              >
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-100">
                    {e.medName}{" "}
                    {e.dosage && (
                      <span className="text-[11px] text-slate-300">
                        ({e.dosage})
                      </span>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-200">
                      {e.time || "--:--"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] text-slate-300">
                      {formatDisplayDate(e.date)}
                    </span>
                    {e.source && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-900 text-[9px] text-slate-400 border border-slate-700">
                        {e.source === "reminders"
                          ? "From reminder"
                          : e.source}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] border ${
                      e.status === "Taken"
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/60"
                        : e.status === "Missed"
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/60"
                        : "bg-amber-500/20 text-amber-200 border-amber-500/60"
                    }`}
                  >
                    {e.status || "Unknown"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-[10px] text-slate-500 text-center italic">
        History is built automatically when you mark doses as Taken /
        Missed / Pending from Medications or Reminders screens.
      </p>
    </div>
  );
}
