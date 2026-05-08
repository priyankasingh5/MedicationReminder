import { useMemo, useState, useEffect } from "react";
import { useApp } from "../context/AppContext.jsx";
import toast from "react-hot-toast";

function getLatestByType(vitals, type) {
  const filtered = (vitals || [])
    .filter((v) => v.type === type)
    .sort((a, b) => {
      if (a.date === b.date) {
        return (b.time || "").localeCompare(a.time || "");
      }
      return b.date.localeCompare(a.date);
    });
  return filtered[0] || null;
}

function formatDateTime(date, time) {
  if (!date) return "--";
  const [y, m, d] = date.split("-");
  const dateStr = `${d}-${m}-${y}`;
  return time ? `${dateStr} ${time}` : dateStr;
}

export default function ProfilePage() {
  const { user, vitals, updateProfile, addVitalEntry } = useApp();

  const [form, setForm] = useState(() => ({
    name: user?.name || "",
    age: user?.age || "",
    gender: user?.gender || "",
    conditions: user?.conditions || "",
    doctorName: user?.doctorName || "",
    doctorPhone: user?.doctorPhone || "",
    emergencyName: user?.emergencyName || "",
    emergencyPhone: user?.emergencyPhone || "",
    notes: user?.notes || "",
  }));

  // Edit modes
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isAddingVital, setIsAddingVital] = useState(false);

  const [vitalType, setVitalType] = useState("bp"); // bp | sugar | weight
  const [vitalValue1, setVitalValue1] = useState("");
  const [vitalValue2, setVitalValue2] = useState("");
  const [vitalNote, setVitalNote] = useState("");

  // user change hone par form sync
  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || "",
      age: user.age || "",
      gender: user.gender || "",
      conditions: user.conditions || "",
      doctorName: user.doctorName || "",
      doctorPhone: user.doctorPhone || "",
      emergencyName: user.emergencyName || "",
      emergencyPhone: user.emergencyPhone || "",
      notes: user.notes || "",
    });
  }, [user]);

  // backend /vitals/user/{id} already current user ka data de raha hai
  const userVitals = useMemo(() => vitals || [], [vitals]);

  const latestBP = useMemo(
    () => getLatestByType(userVitals, "bp"),
    [userVitals]
  );
  const latestSugar = useMemo(
    () => getLatestByType(userVitals, "sugar"),
    [userVitals]
  );
  const latestWeight = useMemo(
    () => getLatestByType(userVitals, "weight"),
    [userVitals]
  );

  const recentVitals = useMemo(() => {
    const sorted = [...userVitals].sort((a, b) => {
      if (a.date === b.date) {
        return (b.time || "").localeCompare(a.time || "");
      }
      return b.date.localeCompare(a.date);
    });
    return sorted.slice(0, 8);
  }, [userVitals]);

  if (!user) {
    return (
      <div className="text-sm text-slate-400">
        Please login or select a user to see profile details.
      </div>
    );
  }

  const startEditingProfile = () => {
    setForm({
      name: user.name || "",
      age: user.age || "",
      gender: user.gender || "",
      conditions: user.conditions || "",
      doctorName: user.doctorName || "",
      doctorPhone: user.doctorPhone || "",
      emergencyName: user.emergencyName || "",
      emergencyPhone: user.emergencyPhone || "",
      notes: user.notes || "",
    });
    setIsEditingProfile(true);
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!form.name || !form.age || !form.gender) {
      toast.error("Name, age aur gender fill karo phle.");
      return;
    }

    updateProfile(form);
    toast.success("Profile saved successfully ✅");
    setIsEditingProfile(false);
  };

  const handleProfileCancel = () => {
    setForm({
      name: user.name || "",
      age: user.age || "",
      gender: user.gender || "",
      conditions: user.conditions || "",
      doctorName: user.doctorName || "",
      doctorPhone: user.doctorPhone || "",
      emergencyName: user.emergencyName || "",
      emergencyPhone: user.emergencyPhone || "",
      notes: user.notes || "",
    });
    setIsEditingProfile(false);
  };

  const handleAddVital = async (e) => {
    e.preventDefault();

    if (!vitalValue1) {
      toast.error("Value daalo phle, fir save karo.");
      return;
    }

    if (vitalType === "bp" && !vitalValue2) {
      toast.error("BP ke dono values (upper/lower) required hai.");
      return;
    }

    // backend ke hisaab se date & time bhi bhej rahe hain
    const now = new Date();
    const date = now.toISOString().slice(0, 10); // YYYY-MM-DD
    const time = now.toTimeString().slice(0, 5); // HH:mm

    try {
      if (vitalType === "bp") {
        await addVitalEntry({
          type: "bp",
          value1: Number(vitalValue1),
          value2: Number(vitalValue2),
          unit: "mmHg",
          note: vitalNote,
          date,
          time,
        });
      } else if (vitalType === "sugar") {
        await addVitalEntry({
          type: "sugar",
          value1: Number(vitalValue1),
          unit: "mg/dL",
          note: vitalNote,
          date,
          time,
        });
      } else if (vitalType === "weight") {
        await addVitalEntry({
          type: "weight",
          value1: Number(vitalValue1),
          unit: "kg",
          note: vitalNote,
          date,
          time,
        });
      }

      setVitalValue1("");
      setVitalValue2("");
      setVitalNote("");
      setIsAddingVital(false);

      toast.success("Health reading saved ✅");
    } catch (err) {
      console.error("addVitalEntry error:", err);
      toast.error("Failed to save reading, try again.");
    }
  };

  const initials =
    (form.name || user.email || "?")
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?";

  const bpText = (v) => (v ? `${v.value1}/${v.value2 || "?"} ${v.unit}` : "--");
  const simpleText = (v) =>
    v ? `${v.value1} ${v.unit || ""}`.trim() : "--";

  return (
    <div className="space-y-5">
      {/* Top strip: profile + latest vitals */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4 items-stretch">
        {/* Profile summary card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex gap-3">
          <div className="h-12 w-12 rounded-full bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center text-sm font-bold text-emerald-300">
            {initials}
          </div>
          <div className="flex-1 space-y-1">
            <p className="text-sm font-semibold text-slate-100">
              {form.name || user.email}
            </p>
            <p className="text-[11px] text-slate-400">
              {form.age ? `${form.age} yrs · ` : ""}
              {form.gender || "Gender not set"}
            </p>
            <p className="text-[11px] text-slate-500">
              Conditions: {form.conditions || "Not specified"}
            </p>
          </div>
        </div>

        {/* Latest vitals mini cards */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 grid grid-cols-3 gap-2 text-[11px]">
          <div>
            <p className="text-slate-400 mb-0.5">BP</p>
            <p className="text-sm font-semibold text-emerald-400">
              {bpText(latestBP)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {latestBP
                ? formatDateTime(latestBP.date, latestBP.time)
                : "No readings"}
            </p>
          </div>
          <div>
            <p className="text-slate-400 mb-0.5">Sugar</p>
            <p className="text-sm font-semibold text-sky-400">
              {simpleText(latestSugar)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {latestSugar
                ? formatDateTime(latestSugar.date, latestSugar.time)
                : "No readings"}
            </p>
          </div>
          <div>
            <p className="text-slate-400 mb-0.5">Weight</p>
            <p className="text-sm font-semibold text-violet-400">
              {simpleText(latestWeight)}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">
              {latestWeight
                ? formatDateTime(latestWeight.date, latestWeight.time)
                : "No readings"}
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-card area */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] gap-4 items-start">
        {/* LEFT: Personal & Contact Details */}
        <form
          onSubmit={handleProfileSave}
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3"
        >
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-slate-100">
              Personal & Contact Details
            </h3>

            {!isEditingProfile ? (
              <button
                type="button"
                onClick={startEditingProfile}
                className="rounded-xl text-xs font-semibold px-3 py-1.5 bg-emerald-500 text-slate-950 hover:bg-emerald-400"
              >
                + Add / Edit
              </button>
            ) : (
              <span className="text-[10px] text-amber-400 font-semibold">
                Editing
              </span>
            )}
          </div>

          {!isEditingProfile ? (
            <>
              <div className="space-y-1 text-[11px] text-slate-300">
                <p>
                  <span className="text-slate-400">Name:</span>{" "}
                  {form.name || user.email}
                </p>
                <p>
                  <span className="text-slate-400">Age / Gender:</span>{" "}
                  {form.age ? `${form.age} yrs` : "—"}{" "}
                  {form.gender ? `· ${form.gender}` : ""}
                </p>
                <p>
                  <span className="text-slate-400">Doctor:</span>{" "}
                  {form.doctorName || "Not set"}
                  {form.doctorPhone ? ` · ${form.doctorPhone}` : ""}
                </p>
                <p>
                  <span className="text-slate-400">Emergency:</span>{" "}
                  {form.emergencyName || "Not set"}
                  {form.emergencyPhone ? ` · ${form.emergencyPhone}` : ""}
                </p>
                <p className="text-slate-500">
                  Conditions: {form.conditions || "Not specified"}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">Name</label>
                  <input
                    type="text"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">Email</label>
                  <input
                    type="email"
                    disabled
                    className="rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-500"
                    value={user.email}
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">Age</label>
                  <input
                    type="number"
                    min="0"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.age}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, age: e.target.value }))
                    }
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">Gender</label>
                  <select
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.gender}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, gender: e.target.value }))
                    }
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400">
                  Known conditions
                </label>
                <textarea
                  rows={2}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                  placeholder="e.g. Diabetes, High BP, Thyroid..."
                  value={form.conditions}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      conditions: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">
                    Doctor name
                  </label>
                  <input
                    type="text"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.doctorName}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        doctorName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">
                    Doctor phone
                  </label>
                  <input
                    type="tel"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.doctorPhone}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        doctorPhone: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">
                    Emergency contact name
                  </label>
                  <input
                    type="text"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.emergencyName}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        emergencyName: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">
                    Emergency phone
                  </label>
                  <input
                    type="tel"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={form.emergencyPhone}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        emergencyPhone: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400">
                  Notes (allergies / extra info)
                </label>
                <textarea
                  rows={2}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                  value={form.notes}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      notes: e.target.value,
                    }))
                  }
                />
              </div>

              <div className="flex justify-end gap-2 mt-1">
                <button
                  type="button"
                  onClick={handleProfileCancel}
                  className="rounded-xl text-xs font-semibold px-3 py-1.5 bg-slate-700 text-slate-100 hover:bg-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!form.name || !form.age || !form.gender}
                  className={`rounded-xl text-xs font-semibold px-4 py-1.5 transition ${
                    !form.name || !form.age || !form.gender
                      ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                      : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  }`}
                >
                  Save profile
                </button>
              </div>
            </>
          )}
        </form>

        {/* RIGHT: Add health reading */}
        <form
          onSubmit={handleAddVital}
          className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3"
        >
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-semibold text-slate-100">
              Add Health Reading
            </h3>
            <span className="text-[10px] text-slate-500">
              BP / Sugar / Weight
            </span>
          </div>

          {!isAddingVital ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setIsAddingVital(true)}
                className="rounded-xl text-xs font-semibold px-4 py-1.5 bg-slate-100 text-slate-900 hover:bg-slate-200"
              >
                + Add health reading
              </button>
            </div>
          ) : (
            <>
              <div className="flex gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setVitalType("bp")}
                  className={`flex-1 rounded-xl border px-2 py-1 ${
                    vitalType === "bp"
                      ? "bg-emerald-500 text-slate-950 border-emerald-400"
                      : "bg-slate-900 text-slate-200 border-slate-700"
                  }`}
                >
                  BP
                </button>
                <button
                  type="button"
                  onClick={() => setVitalType("sugar")}
                  className={`flex-1 rounded-xl border px-2 py-1 ${
                    vitalType === "sugar"
                      ? "bg-sky-500 text-slate-950 border-sky-400"
                      : "bg-slate-900 text-slate-200 border-slate-700"
                  }`}
                >
                  Sugar
                </button>
                <button
                  type="button"
                  onClick={() => setVitalType("weight")}
                  className={`flex-1 rounded-xl border px-2 py-1 ${
                    vitalType === "weight"
                      ? "bg-violet-500 text-slate-950 border-violet-400"
                      : "bg-slate-900 text-slate-200 border-slate-700"
                  }`}
                >
                  Weight
                </button>
              </div>

              {vitalType === "bp" && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400">
                      Systolic (upper)
                    </label>
                    <input
                      type="number"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                      value={vitalValue1}
                      onChange={(e) => setVitalValue1(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-slate-400">
                      Diastolic (lower)
                    </label>
                    <input
                      type="number"
                      className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                      value={vitalValue2}
                      onChange={(e) => setVitalValue2(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {vitalType === "sugar" && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">
                    Sugar (mg/dL)
                  </label>
                  <input
                    type="number"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={vitalValue1}
                    onChange={(e) => setVitalValue1(e.target.value)}
                  />
                </div>
              )}

              {vitalType === "weight" && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-slate-400">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                    value={vitalValue1}
                    onChange={(e) => setVitalValue1(e.target.value)}
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-slate-400">
                  Note (optional)
                </label>
                <textarea
                  rows={2}
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100"
                  value={vitalNote}
                  onChange={(e) => setVitalNote(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingVital(false);
                    setVitalValue1("");
                    setVitalValue2("");
                    setVitalNote("");
                  }}
                  className="rounded-xl text-xs font-semibold px-3 py-1.5 bg-slate-700 text-slate-100 hover:bg-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    !vitalValue1 || (vitalType === "bp" && !vitalValue2)
                  }
                  className={`rounded-xl text-xs font-semibold px-4 py-1.5 transition ${
                    !vitalValue1 || (vitalType === "bp" && !vitalValue2)
                      ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                      : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                  }`}
                >
                  Save reading
                </button>
              </div>
            </>
          )}
        </form>
      </div>

      {/* Recent readings table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-slate-200">
            Recent health readings
          </p>
          <p className="text-[10px] text-slate-500">
            Last {recentVitals.length} entries
          </p>
        </div>

        {recentVitals.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No readings yet. Add BP / sugar / weight to see them here.
          </p>
        ) : (
          <div className="max-h-64 overflow-y-auto text-[11px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="py-1 pr-2 text-slate-400 font-normal">
                    Date / time
                  </th>
                  <th className="py-1 pr-2 text-slate-400 font-normal">
                    Type
                  </th>
                  <th className="py-1 pr-2 text-slate-400 font-normal">
                    Value
                  </th>
                  <th className="py-1 pr-2 text-slate-400 font-normal">
                    Note
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentVitals.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-slate-800/60 last:border-0"
                  >
                    <td className="py-1 pr-2 text-slate-200">
                      {formatDateTime(v.date, v.time)}
                    </td>
                    <td className="py-1 pr-2 text-slate-200">
                      {v.type === "bp"
                        ? "Blood pressure"
                        : v.type === "sugar"
                        ? "Blood sugar"
                        : "Weight"}
                    </td>
                    <td className="py-1 pr-2 text-slate-200">
                      {v.type === "bp"
                        ? `${v.value1}/${v.value2 || "?"} ${v.unit}`
                        : `${v.value1} ${v.unit || ""}`}
                    </td>
                    <td className="py-1 pr-2 text-slate-400">
                      {v.note || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-[10px] text-slate-500 text-center italic">
        Profile and health details are stored securely for your MedTrack
        account.
      </p>
    </div>
  );
}
