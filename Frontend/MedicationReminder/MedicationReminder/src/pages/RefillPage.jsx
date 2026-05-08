import { useApp } from "../context/AppContext.jsx";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import HistoryIcon from "@mui/icons-material/History";
import toast from "react-hot-toast";

export default function RefillPage() {
  const { medications, user, updateMedicationStock } = useApp();

  // ✅ Backend already current user ke meds bhej raha hai
  const userMeds =
    user && Array.isArray(medications) ? medications : [];

  // ✅ Low-stock list (null / string values handle)
  const lowStock = userMeds
    .filter((m) => {
      const stock =
        m.stock === null || m.stock === undefined
          ? null
          : Number(m.stock);
      const refillAt =
        m.refillAt === null || m.refillAt === undefined
          ? null
          : Number(m.refillAt);

      if (stock === null || refillAt === null) return false;
      return stock <= refillAt;
    })
    .sort(
      (a, b) =>
        (Number(a.stock) || 0) - (Number(b.stock) || 0)
    );

  // ✅ Flatten refillHistory coming from backend (Instant dateTime)
  const refillEvents = userMeds
    .flatMap((m) =>
      Array.isArray(m.refillHistory)
        ? m.refillHistory.map((ev) => ({
            ...ev,
            medName: m.name,
          }))
        : []
    )
    .sort((a, b) => {
      const da = new Date(a.dateTime || a.date || 0).getTime();
      const db = new Date(b.dateTime || b.date || 0).getTime();
      return db - da;
    })
    .slice(0, 20);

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

  const handleMarkRefilled = async (m) => {
    const currentStock = Number(m.stock) || 0;
    const threshold =
      m.refillAt === null || m.refillAt === undefined
        ? null
        : Number(m.refillAt);

    if (threshold !== null && currentStock > threshold) {
      toast("Stock already sufficient ✅");
      return;
    }

    // 👇 simple default: +20 from current
    const newStock = currentStock + 20;

    try {
      await updateMedicationStock(m.id, newStock);
      toast.success(
        `${m.name} stock updated: ${currentStock} → ${newStock} 💊`
      );
    } catch (e) {
      console.error("updateMedicationStock error", e);
      toast.error("Refill update failed, try again.");
    }
  };

  if (!user) {
    return (
      <div className="text-sm text-slate-400">
        Please login to view refill reminders.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-amber-400">
          Refill Reminder
        </h2>
        <p className="text-xs text-slate-400">
          Jis medicine ka stock threshold se kam hai — unki alert list.
        </p>
      </div>

      {/* Low stock alert list */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs space-y-3">
        {lowStock.length === 0 ? (
          <p className="text-slate-500 text-center py-6">
            🎉 All good — No low stock alerts!
          </p>
        ) : (
          lowStock.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 transition"
            >
              <div className="flex items-center gap-2">
                <WarningAmberIcon
                  className="text-amber-400"
                  fontSize="small"
                />
                <div>
                  <div className="font-medium text-slate-100">
                    {m.name}
                  </div>
                  <div className="text-[11px] text-slate-300">
                    Stock:{" "}
                    <span className="text-amber-300">
                      {m.stock ?? 0}
                    </span>{" "}
                    • Refill when ≤ {m.refillAt ?? "-"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleMarkRefilled(m)}
                className="text-[11px] px-2 py-1 rounded-lg bg-amber-400/90 text-slate-900 font-semibold hover:bg-amber-400"
              >
                Mark Refilled
              </button>
            </div>
          ))
        )}
      </div>

      {/* Refill history section */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs space-y-2">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <HistoryIcon className="text-slate-300" fontSize="small" />
            <p className="text-xs font-semibold text-slate-200">
              Refill History
            </p>
          </div>
          <p className="text-[10px] text-slate-500">
            Last {refillEvents.length} actions
          </p>
        </div>

        {refillEvents.length === 0 ? (
          <p className="text-slate-500 text-center py-4">
            Abhi tak koi refill action record nahi hua.
          </p>
        ) : (
          <div className="max-h-60 overflow-y-auto space-y-1">
            {refillEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-950/60"
              >
                <div>
                  <p className="text-[11px] text-slate-100">
                    {ev.medName}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {formatDateTime(ev.dateTime || ev.date)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-emerald-300 font-semibold">
                    {ev.oldStock ?? 0} ➜ {ev.newStock} tablets
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Refreshed stock
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-[10px] text-slate-500 text-center italic">
        Upcoming: Auto notifications + pharmacy connect 🔔💊
      </p>
    </div>
  );
}
