import axios from "axios";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ClipLoader from "react-spinners/ClipLoader";
import { Heart, User, Cake, ShieldCheck } from "lucide-react";
import { useUser } from "../Context/UserContext.jsx";

const footerLinks = [
  { label: "Contact us", href: "/contact" },
  { label: "Partner program", href: "/partner" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Refunds", href: "/refundpolicy" },
];

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const lookingForOptions = [
  { label: "Men", value: "Men" },
  { label: "Women", value: "Women" },
  { label: "Everyone", value: "Everyone" },
];

/* Reusable segmented control (radio-group semantics for accessibility) */
function Segmented({ label, options, value, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-2">
      <span className="text-sm font-medium text-zinc-300">{label}</span>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(opt.value)}
              className={`h-10 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/70 ${
                active
                  ? "bg-violet-500 text-white shadow-sm"
                  : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const fieldClass =
  "h-12 w-full rounded-xl border border-white/10 bg-white/[0.03] pl-11 pr-4 text-white placeholder-zinc-500 outline-none transition hover:border-white/20 focus:border-violet-400 focus:bg-white/[0.05] focus:ring-4 focus:ring-violet-500/15";

function Input() {
  const [nick, setNick] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.width = "100%";
    document.body.style.height = "100%";

    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.height = "";
    };
  }, []);

  const navigate = useNavigate();

  const { fetchUser } = useUser();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    try {
      if (!nick || !dob || !gender || !lookingFor) {
        return toast.error("Please enter all details!");
      }

      setLoading(true);

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/user/register`,
        {
          name: nick,
          dob,
          gender,
          lookingFor,
        },
      );

      setLoading(false);

      if (response.data.success) {
        const { token, user } = response.data.data;

        localStorage.setItem("authToken", token);

        fetchUser();

        toast.success("Welcome to the community");
        navigate("/homeClone");
      } else {
        toast.error("Registration failed!");
      }
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleSignIn = () => {
    navigate("/login");
  };

  return (
    <div className="fixed inset-0 h-full w-full overflow-hidden bg-[#09090B] text-white antialiased">
      {/* Single, quiet background accent */}
      <div className="pointer-events-none absolute -top-48 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-violet-600/10 blur-[140px]" />
      {/* Subtle grid for depth */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative z-10 flex h-full w-full items-center justify-center overflow-y-auto px-4 py-8">
        <div className="w-full max-w-[420px]">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-6 rounded-2xl border border-white/10 bg-zinc-900/70 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8"
          >
            {/* Header */}
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500 shadow-lg shadow-violet-500/25">
                <Heart className="h-5 w-5 fill-white text-white" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h1 className="text-2xl font-semibold tracking-tight">
                  Match anonymously
                </h1>
                <p className="text-sm text-zinc-400">
                  Create a profile in under a minute. No email or phone needed.
                </p>
              </div>
            </div>

            {/* Fields */}
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="nick"
                  className="text-sm font-medium text-zinc-300"
                >
                  Nickname
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    id="nick"
                    type="text"
                    autoComplete="nickname"
                    placeholder="How should we call you?"
                    value={nick}
                    onChange={(e) => setNick(e.target.value)}
                    className={fieldClass}
                    style={{ fontSize: "16px" }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="dob"
                  className="text-sm font-medium text-zinc-300"
                >
                  Date of birth
                </label>
                <div className="relative">
                  <Cake
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    id="dob"
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    max={new Date().toISOString().split("T")[0]}
                    className={`${fieldClass} [color-scheme:dark]`}
                    style={{ fontSize: "16px" }}
                  />
                </div>
              </div>

              <Segmented
                label="I am"
                options={genderOptions}
                value={gender}
                onChange={setGender}
              />

              <Segmented
                label="Looking for"
                options={lookingForOptions}
                value={lookingFor}
                onChange={setLookingFor}
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 font-semibold text-white shadow-lg shadow-violet-500/20 transition-colors hover:bg-violet-400 active:bg-violet-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? <ClipLoader size={20} color="#fff" /> : "Start chat"}
              </button>

              <p className="text-center text-xs text-zinc-500">
                By continuing, you agree to our{" "}
                <a
                  href="/terms"
                  className="text-zinc-400 underline-offset-2 transition-colors hover:text-white hover:underline"
                >
                  Terms
                </a>{" "}
                and{" "}
                <a
                  href="/privacy"
                  className="text-zinc-400 underline-offset-2 transition-colors hover:text-white hover:underline"
                >
                  Privacy Policy
                </a>
                .
              </p>
            </div>

            <div className="h-px bg-white/10" />

            {/* Sign in */}
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm text-zinc-400">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus:outline-none focus-visible:underline"
                >
                  Log in
                </button>
              </p>

              <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                <ShieldCheck size={14} className="text-zinc-500" />
                Your identity stays private
              </div>
            </div>
          </form>

          {/* Footer links */}
          <nav
            aria-label="Footer"
            className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-zinc-500"
          >
            {footerLinks.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="transition-colors hover:text-zinc-200"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}

export default Input;