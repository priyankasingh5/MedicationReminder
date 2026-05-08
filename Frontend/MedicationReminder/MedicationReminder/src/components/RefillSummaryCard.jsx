// src/components/dashboard/RefillSummaryCard.jsx
import { Link } from "react-router-dom";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import HistoryIcon from "@mui/icons-material/History";
import { useApp } from "../context/AppContext.jsx";

export default function RefillSummaryCard() {
  const { user, medications } = useApp();

  if (!user) return null;

  const userMeds = medications.filter((m) => m.userId === user.id);

  const lowStock = userMeds
    .filter(
      (m) =>
        m.stock !== undefined &&
        m.stock !== null &&
        m.refillAt !== undefined &&
        m.refillAt !== null &&
        m.stock <= m.refillAt
    )
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0));

  const lowCount = lowStock.length;
  const mostCritical = lowStock[0] || null;

  const refillEvents = userMeds
    .flatMap((m) =>
      (m.refillHistory || []).map((ev) => ({
        ...ev,
        medName: m.name,
      }))
    )
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const lastRefill = refillEvents[0] || null;

  const formatDateTime = (iso) => {
    if (!iso) return "--";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4 text-xs flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center">
            <LocalPharmacyIcon
              fontSize="small"
              className="text-amber-400"
            />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-amber-300">
              Refill summary
            </p>
            <p className="text-[10px] text-slate-400">
              Stock status for your medicines
            </p>
          </div>
        </div>

        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            lowCount === 0
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-amber-500/20 text-amber-300"
          }`}
        >
          {lowCount === 0
            ? "All good"
            : `${lowCount} need refill`}
        </span>
      </div>

      {/* Body */}
      <div className="space-y-1">
        {lowCount === 0 ? (
          <p className="text-[11px] text-slate-300">
            🎉 Currently all medicines are above the refill threshold.
          </p>
        ) : (
          <>
            <p className="text-[11px] text-slate-300">
              <span className="font-semibold">
                {mostCritical?.name}
              </span>{" "}
              is lowest at{" "}
              <span className="text-amber-300">
                {mostCritical?.stock ?? 0}
              </span>{" "}
              (refill ≤ {mostCritical?.refillAt ?? "-"}).
            </p>
            {lowCount > 1 && (
              <p className="text-[10px] text-slate-500">
                + {lowCount - 1} more medicine
                {lowCount - 1 > 1 ? "s" : ""} near refill.
              </p>
            )}
          </>
        )}

        {lastRefill && (
          <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-400">
            <HistoryIcon
              fontSize="inherit"
              className="text-slate-500"
            />
            <span>
              Last refill:{" "}
              <span className="text-slate-200">
                {lastRefill.medName}
              </span>{" "}
              on {formatDateTime(lastRefill.date)}
            </span>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="pt-1">
        <Link
          to="/app/refill"
          className="inline-flex items-center gap-1 text-[11px] px-3 py-1.5 rounded-lg bg-amber-400/90 text-slate-900 font-semibold hover:bg-amber-400"
        >
          Open Refill Page
        </Link>
      </div>
    </div>
  );
}
