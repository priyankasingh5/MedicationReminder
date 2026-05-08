import { useEffect, useRef } from "react";
import { useApp } from "../context/AppContext.jsx";
import dingSound from "../assets/ding.mp3";

const MISSED_AFTER_MIN = 30; // ✅ kitne minute baad "missed" maanoge

export default function ReminderNotifier() {
  const { medications, user } = useApp();
  const audioRef = useRef(null);

  // ✅ Same dose per day multiple bar trigger na ho (on-time + missed)
  const lastTriggeredRef = useRef({}); // key => timestamp

  // ✅ Notification permission (sirf ek baar)
  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  // ✅ Polling: every 20 seconds
  useEffect(() => {
    if (!user || !Array.isArray(medications)) return;

    const interval = setInterval(() => {
      checkReminders();
    }, 20000); // 20 sec

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medications, user?.id]);

  const getCurrentHHMM = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return { hhmm: `${hh}:${mm}`, now };
  };

  const parseTimeToToday = (timeStr) => {
    const [h, m] = (timeStr || "00:00").split(":").map(Number);
    const d = new Date();
    d.setHours(h || 0, m || 0, 0, 0);
    return d;
  };

  const checkReminders = () => {
    if (!user) return;
    if (!Array.isArray(medications)) return;

    const { hhmm, now } = getCurrentHHMM();
    const today = new Date().toISOString().slice(0, 10);

    medications.forEach((m) => {
      if (!m || !Array.isArray(m.times)) return;

      const times = m.times;
      const dailyStatus = Array.isArray(m.dailyStatus) ? m.dailyStatus : [];
      const snoozes = m.snoozes || {}; // frontend-only

      times.forEach((time, index) => {
        const status = dailyStatus[index] || "Pending";

        // ✅ Agar Taken / Skipped hai to kuch mat karo
        if (status === "Taken" || status === "Skipped") return;

        // ✅ snooze check: agar snoozed future me hai to koi reminder nahi
        const snoozeUntil = snoozes[time] ? new Date(snoozes[time]) : null;
        if (snoozeUntil && snoozeUntil > now) return;

        // ---------- 1) ON-TIME REMINDER ----------
        if (time === hhmm) {
          const key = `ontime|${m.id}|${time}|${today}`;
          const last = lastTriggeredRef.current[key];
          if (!last || now.getTime() - last > 55 * 1000) {
            lastTriggeredRef.current[key] = now.getTime();
            triggerReminder(m, time, "onTime");
          }
        }

        // ---------- 2) MISSED DOSE REMINDER ----------
        const doseTimeToday = parseTimeToToday(time);
        // sirf tab consider karo jab abhi ka time > doseTime
        if (now > doseTimeToday) {
          const diffMin = (now.getTime() - doseTimeToday.getTime()) / 60000;

          // ✅ MISSED_AFTER_MIN se kam delay pe "missed" mat bolo
          if (diffMin >= MISSED_AFTER_MIN) {
            const key = `missed|${m.id}|${time}|${today}`;
            const lastMissed = lastTriggeredRef.current[key];

            // ek hi baar fire karna per day per dose
            if (!lastMissed) {
              lastTriggeredRef.current[key] = now.getTime();
              triggerReminder(m, time, "missed", diffMin);
            }
          }
        }
      });
    });
  };

  const playSound = () => {
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  const triggerReminder = (med, time, type = "onTime", diffMin = 0) => {
    const name = med.name || "Medicine";
    const dosage = med.dosage || "";

    // 🔊 Sound
    playSound();

    // 🔔 Browser Notification
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        if (type === "missed") {
          new Notification("Missed dose ⚠️", {
            body: `${name}${
              dosage ? ` (${dosage})` : ""
            } — ${time} se ~${Math.round(diffMin)} min late`,
            silent: false,
          });
        } else {
          new Notification("Medication Reminder 💊", {
            body: `${name}${dosage ? ` (${dosage})` : ""} — Time: ${time}`,
            silent: false,
          });
        }
      } catch {
        // ignore
      }
    } else {
      // Fallback alert
      if (type === "missed") {
        alert(
          `⚠️ You missed your dose: ${name}${
            dosage ? ` (${dosage})` : ""
          } at ${time} (about ${Math.round(diffMin)} min ago)`
        );
      } else {
        alert(
          `⏰ Time to take ${name}${dosage ? ` (${dosage})` : ""} — ${time}`
        );
      }
    }
  };

  return <audio ref={audioRef} src={dingSound} preload="auto" />;
}
