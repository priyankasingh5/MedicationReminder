import { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";

export default function RegisterPage() {
  const { user, register } = useApp();

  const [form, setForm] = useState({
    name: "",
    email: "",
    gender: "",
    age: "",
    password: "",
  });

  const navigate = useNavigate();

  // already logged in → dashboard
  if (user) return <Navigate to="/app" replace />;

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      alert("Name & Email required");
      return;
    }

    if (!form.password.trim()) {
      alert("Password required");
      return;
    }

    try {
      // ✅ backend payload same as pehle
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        age: form.age ? Number(form.age) : null,
        gender: form.gender || null,
        conditions: null,
        doctorName: null,
        doctorPhone: null,
        emergencyName: null,
        emergencyPhone: null,
        notes: null,
      });

      navigate("/app", { replace: true });
    } catch (err) {
      console.error("Register error:", err);
      alert("Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] px-4">
      <div className="max-w-5xl w-full bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
        {/* 2-column layout same style as login */}
        <div className="grid md:grid-cols-2">
          {/* LEFT: brand / info panel */}
          <div className="bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-slate-950 px-8 md:px-10 py-8 md:py-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold text-lg">
                  M
                </div>
                <div>
                  <p className="text-lg font-semibold text-emerald-100">
                    MedTrack
                  </p>
                  <p className="text-xs text-emerald-200/80">
                    Smart medication &amp; health tracker
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h1 className="text-2xl md:text-3xl font-bold text-white">
                  Create your account 👋
                </h1>
                <p className="text-xs md:text-sm text-slate-200/90 leading-relaxed">
                  Sign up to manage your medicines, reminders, vitals
                  and refill alerts — all in one place.
                </p>

                <ul className="mt-4 space-y-1 text-xs text-slate-100">
                  <li className="flex gap-2">
                    <span className="mt-[2px] h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Never miss a dose with smart reminders.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[2px] h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Track BP, sugar, weight &amp; daily health notes.
                  </li>
                  <li className="flex gap-2">
                    <span className="mt-[2px] h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Refill alerts before stock runs out.
                  </li>
                </ul>
              </div>
            </div>

            <p className="mt-6 text-[10px] text-emerald-100/70">
              Your data is stored securely for your account only.
            </p>
          </div>

          {/* RIGHT: register form panel */}
          <div className="bg-slate-950 px-8 md:px-10 py-8 md:py-10 text-slate-100">
            <h2 className="text-lg md:text-xl font-semibold mb-1">
              Create a new account
            </h2>
            <p className="text-[11px] text-slate-400 mb-6">
              Use a valid email and password to register.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  name="name"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500/60"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email ID
                </label>
                <input
                  type="email"
                  name="email"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500/60"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </div>

              {/* Gender + Age */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500/60"
                    value={form.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select</option>
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="w-24">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500/60"
                    value={form.age}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Password single full-width */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-100 outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500/60"
                  placeholder="Choose a strong password"
                  value={form.password}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-semibold tracking-wide hover:bg-emerald-400 transition"
              >
                Create account
              </button>
            </form>

            <p className="text-xs text-center mt-6 text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-emerald-400 font-semibold hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
