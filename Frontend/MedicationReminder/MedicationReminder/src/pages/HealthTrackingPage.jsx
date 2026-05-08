import { useEffect, useMemo, useState } from "react";
import { useApp } from "../context/AppContext.jsx";
import toast from "react-hot-toast";

import FavoriteIcon from "@mui/icons-material/Favorite";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import ScaleIcon from "@mui/icons-material/Scale";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import DirectionsWalkIcon from "@mui/icons-material/DirectionsWalk";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

// Fallback demo data – agar abhi tak BP readings add nahi ki hain
const demoBpData = [
  { day: "Mon", value: 118 },
  { day: "Tue", value: 122 },
  { day: "Wed", value: 120 },
  { day: "Thu", value: 130 },
  { day: "Fri", value: 125 },
  { day: "Sat", value: 119 },
  { day: "Sun", value: 121 },
];

function formatDayShort(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", { weekday: "short" });
}

export default function HealthTrackingPage() {
  const { user, vitals, addVitalEntry } = useApp();

  // ---- USER / DATE basics ----
  const todayIso = new Date().toISOString().slice(0, 10);
  const metaKey = user ? `medtrack-health-meta-${user.id}-${todayIso}` : null;

const userVitals = useMemo(() => vitals || [], [vitals]);

  const latestOfType = (type) => {
    const list = userVitals
      .filter((v) => v.type === type)
      .sort((a, b) => {
        if (a.date === b.date) {
          return (b.time || "").localeCompare(a.time || "");
        }
        return b.date.localeCompare(a.date);
      });
    return list[0] || null;
  };

  const latestBP = latestOfType("bp");
  const latestSugar = latestOfType("sugar");
  const latestWeight = latestOfType("weight");

  // ---- BP chart data from real history ----
  const bpChartData = useMemo(() => {
    const bpEntries = userVitals
      .filter((v) => v.type === "bp")
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7); // last 7 readings

    if (bpEntries.length === 0) return demoBpData;

    return bpEntries.map((e) => ({
      day: formatDayShort(e.date),
      value: Number(e.value1) || 0,
    }));
  }, [userVitals]);

  // ---- Mood / exercise / note – per day, per user (localStorage) ----
  const [mood, setMood] = useState(null); // "sad" | "ok" | ...
  const [exerciseMinutes, setExerciseMinutes] = useState(0);
  const [dailyNote, setDailyNote] = useState("");

  useEffect(() => {
    if (!metaKey) return;
    try {
      const saved = localStorage.getItem(metaKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setMood(parsed.mood ?? null);
        setExerciseMinutes(parsed.exerciseMinutes ?? 0);
        setDailyNote(parsed.dailyNote ?? "");
      }
    } catch (e) {
      console.warn("Failed to load health meta", e);
    }
  }, [metaKey]);

  useEffect(() => {
    if (!metaKey) return;
    const payload = { mood, exerciseMinutes, dailyNote };
    try {
      localStorage.setItem(metaKey, JSON.stringify(payload));
    } catch (e) {
      console.warn("Failed to save health meta", e);
    }
  }, [metaKey, mood, exerciseMinutes, dailyNote]);

  // ---- Handlers for vitals save ----
 const handleSaveReading = async (type, rawValue) => {
  if (!user) {
    toast.error("Login karke phle profile select karo.");
    return;
  }

  const trimmed = (rawValue || "").trim();
  if (!trimmed) {
    toast.error("Value enter karo phle.");
    return;
  }

  // ✅ Backend ke format ke hisaab se: YYYY-MM-DD, HH:mm
  const now = new Date();
  const date = now.toISOString().slice(0, 10); // YYYY-MM-DD
  const time = now.toTimeString().slice(0, 5); // HH:mm

  try {
    if (type === "bp") {
      // Accept formats: "120/80", "120 80", etc.
      const match = trimmed.match(/(\d+)\D+(\d+)/);
      const onlyOne = trimmed.match(/^\d+$/);
      let systolic, diastolic;

      if (match) {
        systolic = Number(match[1]);
        diastolic = Number(match[2]);
      } else if (onlyOne) {
        systolic = Number(onlyOne[0]);
        diastolic = null;
      } else {
        toast.error("BP format: 120/80 jaisa likho.");
        return;
      }

      await addVitalEntry({
        type: "bp",
        value1: systolic,
        value2: diastolic,
        unit: "mmHg",
        note: "Health tracking page se add.",
        date,
        time,
      });

      toast.success("BP reading saved ✅");
      return;
    }

    if (type === "sugar") {
      const num = Number(trimmed);
      if (Number.isNaN(num)) {
        toast.error("Please enter numeric sugar value (mg/dL).");
        return;
      }

      await addVitalEntry({
        type: "sugar",
        value1: num,
        unit: "mg/dL",
        note: "Health tracking page se add.",
        date,
        time,
      });

      toast.success("Sugar reading saved ✅");
      return;
    }

    if (type === "weight") {
      const num = Number(trimmed);
      if (Number.isNaN(num)) {
        toast.error("Please enter numeric weight (kg).");
        return;
      }

      await addVitalEntry({
        type: "weight",
        value1: num,
        unit: "kg",
        note: "Health tracking page se add.",
        date,
        time,
      });

      toast.success("Weight reading saved ✅");
      return;
    }
  } catch (err) {
    console.error("addVitalEntry error:", err);
    toast.error("Reading save karte time error aaya, dubara try karo.");
  }
};


  const handleSaveNote = () => {
    if (!dailyNote.trim()) {
      toast.error("Note khali hai, kuch likho phle.");
      return;
    }
    toast.success("Health note saved for today ✅");
    // (Already localStorage me sync ho chuka hai via useEffect)
  };

  const moodOptions = [
    { key: "sad", label: "😞" },
    { key: "meh", label: "😐" },
    { key: "ok", label: "🙂" },
    { key: "good", label: "😃" },
    { key: "great", label: "🤩" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-emerald-400">
          Health Tracking Dashboard
        </h2>
        <p className="text-xs text-slate-400">
          Track BP, Sugar, Weight, Mood & Daily Activity.
        </p>
      </div>

      {/* Vital cards (same UI, now functional) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <HealthCard
          label="Blood Pressure"
          placeholder="120/80 mmHg"
          icon={<MonitorHeartIcon fontSize="small" className="text-sky-400" />}
          latest={
            latestBP
              ? `${latestBP.value1}${
                  latestBP.value2 ? "/" + latestBP.value2 : ""
                } ${latestBP.unit || "mmHg"}`
              : "No recent BP reading"
          }
          onSave={(value) => handleSaveReading("bp", value)}
        />
        <HealthCard
          label="Blood Sugar"
          placeholder="90 mg/dL"
          icon={<FavoriteIcon fontSize="small" className="text-rose-400" />}
          latest={
            latestSugar
              ? `${latestSugar.value1} ${latestSugar.unit || "mg/dL"}`
              : "No recent sugar reading"
          }
          onSave={(value) => handleSaveReading("sugar", value)}
        />
        <HealthCard
          label="Weight"
          placeholder="60 kg"
          icon={<ScaleIcon fontSize="small" className="text-emerald-400" />}
          latest={
            latestWeight
              ? `${latestWeight.value1} ${latestWeight.unit || "kg"}`
              : "No recent weight reading"
          }
          onSave={(value) => handleSaveReading("weight", value)}
        />
      </div>

      {/* BP Trend Chart (now real data if available) */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
        <p className="text-sm font-semibold text-slate-200 mb-2">
          Weekly BP Trend
        </p>
        <div className="w-full h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={bpChartData}>
              <XAxis dataKey="day" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip formatter={(val) => [`${val} mmHg`, "Systolic BP"]} />
              <Line type="monotone" dataKey="value" name="Systolic BP" dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="text-[10px] text-slate-500 mt-1">
          {userVitals.some((v) => v.type === "bp")
            ? "Showing last few BP readings you saved."
            : "Demo data visible – real BP values show honge jab aap readings save karoge."}
        </p>
      </div>

      {/* Mood Tracking */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
        <div className="flex items-center gap-2 mb-2">
          <EmojiEmotionsIcon className="text-yellow-400" />
          <h3 className="text-sm font-semibold text-slate-200">Mood Today</h3>
        </div>
        <div className="flex gap-2 text-lg">
          {moodOptions.map((mOpt) => (
            <button
              key={mOpt.key}
              onClick={() => {
                setMood(mOpt.key);
                toast.success("Mood saved for today ✅");
              }}
              className={`px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 transition ${
                mood === mOpt.key ? "ring-2 ring-emerald-400" : ""
              }`}
            >
              {mOpt.label}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 mt-1">
          Mood, exercise aur note aaj ke liye auto-save ho jaate hain.
        </p>
      </div>

      {/* Step / Exercise Tracking */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
        <div className="flex items-center gap-2 mb-2">
          <DirectionsWalkIcon className="text-emerald-400" />
          <h3 className="text-sm font-semibold text-slate-200">
            Exercise Minutes
          </h3>
        </div>
        <input
          type="range"
          min="0"
          max="120"
          value={exerciseMinutes}
          onChange={(e) => setExerciseMinutes(Number(e.target.value))}
          className="w-full accent-emerald-500"
        />
        <p className="text-[11px] text-slate-300 mt-1">
          Today:{" "}
          <span className="font-semibold text-emerald-400">
            {exerciseMinutes} mins
          </span>{" "}
          walk / workout
        </p>
        <p className="text-[10px] text-slate-500">
          Range 0–120 mins. Value auto-save hoti hai (per day).
        </p>
      </div>

      {/* Notes */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs">
        <h3 className="text-sm font-semibold mb-2">
          Daily Health Note — {user?.name || "User"}
        </h3>
        <textarea
          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 min-h-[80px]"
          placeholder="Aaj ki health summary likhiye (BP high tha, thoda headache etc.)"
          value={dailyNote}
          onChange={(e) => setDailyNote(e.target.value)}
        />
        <div className="flex justify-end mt-2">
          <button
            onClick={handleSaveNote}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold"
          >
            Save note
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-1">
          Note, mood aur exercise aaj ke liye locally store ho jaate hain.
        </p>
      </div>
    </div>
  );
}


function HealthCard({ label, placeholder, icon, latest, onSave }) {
  const [value, setValue] = useState("");

  // ✅ jab latest change ho → input ke andar last saved value daal do
  useEffect(() => {
    if (latest && typeof latest === "string") {
      // "120/80 mmHg" → "120/80"
      const clean = latest.replace(/[a-zA-Z]/g, "").trim();
      setValue(clean);
    }
  }, [latest]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="flex items-center gap-2 mb-1 text-slate-300 text-xs">
        {icon}
        {label}
      </div>

      <input
        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-100 text-xs"
        placeholder={placeholder}
        value={value}   // ✅ ab yahan latest value dikhegi
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSave?.(value);
            // agar clear nahi karna to ye line hata dena
            setValue("");
          }
        }}
      />

      <div className="flex items-center justify-between mt-1">
        <p className="text-[10px] text-slate-500">
          {latest ? `Last: ${latest}` : "No history yet"}
        </p>
        <button
          type="button"
          onClick={() => {
            onSave?.(value);
            // agar clear nahi karna to ye line bhi hata dena
            setValue("");
          }}
          className="text-[10px] px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-semibold"
        >
          Save
        </button>
      </div>
    </div>
  );
}
