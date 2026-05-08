import { useState } from "react";
import toast from "react-hot-toast";

import { useApp } from "../context/AppContext.jsx";
import MedicationIcon from "@mui/icons-material/Medication";
import DoneIcon from "@mui/icons-material/Done";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

export default function MedicationsPage() {
  const {
    medications,
    user,
    addMedication,
    deleteMedication,
    toggleDoseStatus,
  } = useApp();

  const [showForm, setShowForm] = useState(false);

  const userMeds = Array.isArray(medications) ? medications : [];

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-slate-100">
          Manage Medications
        </h2>

        <button
          onClick={() => setShowForm(true)}
          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-xs"
        >
          + Add Medication
        </button>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-slate-900/80 text-slate-400">
            <tr>
              <th className="text-left px-3 py-2">Medicine</th>
              <th className="text-left px-3 py-2">Schedule</th>
              <th className="text-left px-3 py-2">Timing</th>
              <th className="text-left px-3 py-2">Stock</th>
              <th className="text-left px-3 py-2">Today</th>
              <th className="text-right px-3 py-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {userMeds.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center text-slate-500 py-6">
                  No medicines added yet.
                </td>
              </tr>
            )}

            {userMeds.map((m) => {
              const times = Array.isArray(m.times) ? m.times : [];
              const dailyStatus = Array.isArray(m.dailyStatus)
                ? m.dailyStatus
                : [];

              const takenCount = dailyStatus.filter(
                (s) => s === "Taken"
              ).length;

              return (
                <tr
                  key={m.id}
                  className="border-t border-slate-800 hover:bg-slate-900/60"
                >
                  {/* MEDICINE */}
                  <td className="px-3 py-2">
                    <div className="font-medium text-slate-100 flex items-center gap-2">
                      <MedicationIcon
                        fontSize="small"
                        className="text-emerald-300"
                      />
                      {m.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {m.dosage || "-"} • {m.formType || "-"}
                    </div>
                  </td>

                  {/* SCHEDULE */}
                  <td className="px-3 py-2 text-[11px] text-slate-300">
                    {m.frequency || "-"}
                    <div className="text-[10px] text-slate-500">
                      {(m.repeatPattern || "-") +
                        " • " +
                        (m.beforeAfterFood || "-")}
                    </div>
                  </td>

                  {/* DOSES */}
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      {times.map((time, i) => {
                        const status = dailyStatus[i] || "Pending";

                        return (
                          <button
                            key={i}
                            onClick={async () => {
                              // pehle se kya status hai?
                              const wasPending = status !== "Taken";

                              await toggleDoseStatus(m.id, i);

                              // sirf jab Pending -> Taken ho tab alarm bajao
                              if (wasPending) {
                                try {
                                  // agar tumhara file "public" me hai to path "/ding.mp3" rakhna better hai
                                  const audio = new Audio(
                                    "/src/assets/ding.mp3"
                                  );
                                  audio.play().catch(() => {});
                                } catch (err) {
                                  console.error("Audio error", err);
                                }
                              }
                            }}
                            className={`px-2 py-1 rounded-md text-[11px] flex items-center gap-1 ${
                              status === "Taken"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500"
                                : "bg-slate-800 text-slate-300 border border-slate-600"
                            }`}
                          >
                            <AccessTimeIcon style={{ fontSize: "12px" }} />
                            {time}
                            {status === "Taken" && (
                              <DoneIcon style={{ fontSize: "12px" }} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </td>

                  {/* STOCK */}
                  <td className="px-3 py-2 text-[11px] text-slate-200">
                    {m.stock === null || m.stock === undefined ? (
                      <span className="text-slate-500">Not set</span>
                    ) : (
                      <>
                        {m.stock}
                        {m.refillAt !== null &&
                          m.refillAt !== undefined &&
                          m.stock <= m.refillAt && (
                            <span className="text-amber-400"> (Refill)</span>
                          )}
                      </>
                    )}
                  </td>

                  {/* TODAY STATUS */}
                  <td className="px-3 py-2 text-[11px] space-y-1">
                    <span
                      className={`px-2 py-1 rounded-full block text-center ${
                        times.length > 0 && takenCount === times.length
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {takenCount}/{times.length} taken
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td className="px-3 py-2 text-right">
                    <button
                      onClick={() => deleteMedication(m.id)}
                      className="text-[11px] text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showForm && <AddMedicationModal onClose={() => setShowForm(false)} />}
    </div>
  );
}

/* ---------------- ✅ ADD MEDICATION MODAL ---------------- */

function AddMedicationModal({ onClose }) {
  const { addMedication } = useApp();

  const [form, setForm] = useState({
    name: "",
    dosage: "",
    formType: "Tablet",
    frequency: "1 time/day",
    times: "09:00",
    startDate: "",
    endDate: "",
    beforeAfterFood: "After food",
    repeatPattern: "Daily",
    stock: "",
    refillAt: "5",
    notes: "",
  });

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Medicine name required!");
      return;
    }

    if (!form.times.trim()) {
      toast.error("At least one dose time required!");
      return;
    }

    try {
      // ✅ Ye object backend ke Medication entity se match karta hai
      await addMedication({
        name: form.name.trim(),
        dosage: form.dosage.trim(),
        formType: form.formType,
        frequency: form.frequency,
        times: form.times
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        beforeAfterFood: form.beforeAfterFood,
        repeatPattern: form.repeatPattern,
        stock: form.stock ? Number(form.stock) : null,
        refillAt: form.refillAt ? Number(form.refillAt) : 5,
        notes: form.notes,
      });

      toast.success("Medication added successfully ✅");
      onClose();
    } catch (e) {
      console.error(e);
      toast.error("Failed to add medication");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl p-5 max-h-[95vh] overflow-y-auto text-xs text-white">
        <h3 className="text-sm font-semibold mb-4">
          Add Medication & Schedule
        </h3>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label>Medicine Name *</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full bg-slate-800 p-2 rounded-lg mt-1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Dosage</label>
              <input
                type="text"
                name="dosage"
                value={form.dosage}
                onChange={handleChange}
                className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              />
            </div>

            <div>
              <label>Form</label>
              <select
                name="formType"
                value={form.formType}
                onChange={handleChange}
                className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              >
                <option>Tablet</option>
                <option>Capsule</option>
                <option>Syrup</option>
                <option>Injection</option>
              </select>
            </div>
          </div>

          <div>
            <label>Dose Timing (comma separated)</label>
            <input
              type="text"
              name="times"
              value={form.times}
              onChange={handleChange}
              className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              placeholder="09:00, 21:00"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Before/After Food</label>
              <select
                name="beforeAfterFood"
                value={form.beforeAfterFood}
                onChange={handleChange}
                className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              >
                <option>Before food</option>
                <option>After food</option>
              </select>
            </div>

            <div>
              <label>Repeat Pattern</label>
              <select
                name="repeatPattern"
                value={form.repeatPattern}
                onChange={handleChange}
                className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label>Stock</label>
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              />
            </div>

            <div>
              <label>Refill Alert When Below</label>
              <input
                type="number"
                name="refillAt"
                value={form.refillAt}
                onChange={handleChange}
                className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              />
            </div>
          </div>

          <div>
            <label>Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              className="w-full bg-slate-800 p-2 rounded-lg mt-1"
              rows="2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-slate-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!form.name.trim() || !form.times.trim()}
              className={`px-3 py-1.5 rounded-lg font-semibold ${
                !form.name.trim() || !form.times.trim()
                  ? "bg-emerald-500/40 text-slate-300 cursor-not-allowed"
                  : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              }`}
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
