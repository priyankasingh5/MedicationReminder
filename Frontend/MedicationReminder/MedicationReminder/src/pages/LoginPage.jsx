import { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import { useApp } from "../context/AppContext.jsx";
import toast from "react-hot-toast";

export default function LoginPage() {
  const { user, login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // ✅ NEW
  const navigate = useNavigate();

  // already logged in → dashboard
  if (user) return <Navigate to="/app" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Email aur Password dono bharo!");
      return;
    }

    const ok = await login(email.trim(), password);

    if (ok) {
      toast.success("Login successful ✅");
      navigate("/app", { replace: true });
    } else {
      toast.error("Invalid email or password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <div className="max-w-4xl w-full rounded-3xl border border-emerald-500/20 bg-slate-950 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[1.4fr_1fr]">

        {/* LEFT PANEL (same) */}
        <div className="relative hidden md:flex flex-col justify-between bg-gradient-to-br from-emerald-500/10 via-slate-900 to-slate-950 p-8">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="h-9 w-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black text-xl">
                M
              </div>
              <div>
                <p className="text-lg font-semibold text-emerald-300">
                  MedTrack
                </p>
                <p className="text-[11px] text-slate-400">
                  Smart medication & health tracker
                </p>
              </div>
            </div>

            <h1 className="text-2xl font-semibold text-slate-50 mb-3">
              Welcome back 👋
            </h1>
            <p className="text-sm text-slate-300 mb-5">
              Login to manage your medicines, reminders, vitals and refill
              alerts — all in one place.
            </p>

            <ul className="space-y-2 text-[12px] text-slate-300">
              <li className="flex items-start gap-2">
                <span className="mt-[3px] h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Never miss a dose with smart reminders.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-[3px] h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Track BP, sugar, weight & daily health notes.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-[3px] h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Refill alerts before stock runs out.
              </li>
            </ul>
          </div>

          <p className="text-[10px] text-slate-500 mt-6">
            Your data is stored securely for your account only.
          </p>
        </div>

        {/* RIGHT: Login form */}
        <div className="bg-[#020617]/95 px-7 py-8 md:px-8 md:py-10 flex flex-col">
          <div className="md:hidden mb-6">
            <p className="text-sm font-semibold text-emerald-300">
              MedTrack Login
            </p>
            <p className="text-[11px] text-slate-400">
              Daily dose, on time – every time.
            </p>
          </div>

          <h2 className="text-lg font-semibold text-slate-100 mb-1">
            Sign in to your account
          </h2>
          <p className="text-[11px] text-slate-400 mb-6">
            Use the email and password you registered with.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5 text-sm flex-1">
            {/* EMAIL */}
            <div>
              <label className="flex items-center gap-2 text-slate-200 text-xs">
                Email ID
              </label>
              <input
                type="email"
                className="mt-2 w-full bg-slate-950/60 border border-slate-700 rounded-lg text-slate-100 px-3 py-2 text-xs outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* ✅ PASSWORD WITH SHOW/HIDE */}
            <div>
              <label className="flex items-center gap-2 text-slate-200 text-xs">
                Password
              </label>

              <div className="relative mt-2">
                <input
                  type={showPassword ? "text" : "password"} // ✅ TOGGLE
                  className="w-full bg-slate-950/60 border border-slate-700 rounded-lg text-slate-100 px-3 py-2 pr-10 text-xs outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                {/* 👁 SHOW / HIDE BUTTON */}
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-emerald-300  hover:text-emerald-400"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="flex justify-between text-[11px] text-slate-400">
              <label className="flex items-center gap-1 cursor-pointer">
                <input type="checkbox" className="accent-emerald-400" />
                Remember me
              </label>
              <Link to="/forgot" className="hover:text-emerald-300 italic">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold tracking-wide text-sm hover:bg-emerald-400 transition"
            >
              Login
            </button>
          </form>

          <p className="text-[11px] text-center pt-4 text-slate-400">
            New here?{" "}
            <Link
              to="/register"
              className="text-emerald-300 hover:underline font-medium"
            >
              Create a new account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
