
import React, { useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  Shield,
  Eye,
  EyeOff,
  Globe,
  MessageSquare,
  Mail,
  Smartphone,
  User,
  Lock,
  LogOut,
  Trash2,
  AlertTriangle,
  ChevronRight,
  Check,
  X,
  Moon,
  Volume2,
  Monitor,
  CircleHelp,
  Save,
  Power,
  WalletIcon
} from "lucide-react";

function Settings() {
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    chat: true,
    withdrawal: true,
    announcements: true,
  });

  const [privacy, setPrivacy] = useState({
    showOnline: true,
    showProfile: true,
    allowMessages: true,
  });

  const [preferences, setPreferences] = useState({
    language: "English",
    theme: "Dark",
    sound: true,
  });

  const [availability, setAvailability] = useState("Online");

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [saving, setSaving] = useState(false);

  const toggle = (setter, key) => {
    setter((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setSaving(true);

    // Connect PUT /api/partner/settings here.

    setTimeout(() => {
      setSaving(false);
      alert("Settings saved successfully!");
    }, 600);
  };

  const handleDeleteAccount = async () => {
    if (confirmation !== "DELETE") {
      alert('Please type "DELETE" to confirm.');
      return;
    }

    // Connect DELETE /api/partner/account here.
    alert("Connect your backend account deletion API.");
  };

  const handleLogoutAll = async () => {
    // Connect POST /api/partner/logout-all here.
    alert("Connect your logout-all API.");
    setShowLogoutModal(false);
  };

  const Toggle = ({ enabled, onChange }) => (
    <button
      type="button"
      onClick={onChange}
      aria-pressed={enabled}
      className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
        enabled ? "bg-white" : "bg-white/15"
      }`}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full transition-all ${
          enabled
            ? "left-6 bg-black"
            : "left-1 bg-gray-400"
        }`}
      />
    </button>
  );

  const Section = ({ icon: Icon, title, description, children }) => (
    <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-white/10 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
          <Icon size={19} className="text-gray-300" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6 space-y-5">
        {children}
      </div>
    </div>
  );

  const SettingRow = ({
    icon: Icon,
    title,
    description,
    enabled,
    onChange,
  }) => (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
          <Icon size={17} className="text-gray-400" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        </div>
      </div>
      <Toggle enabled={enabled} onChange={onChange} />
    </div>
  );

  return (
    <div className="w-full h-full min-h-0 overflow-y-auto bg-[#080808] text-white p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your account preferences, privacy and security.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center justify-center gap-2 bg-white text-black px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-200 transition disabled:opacity-50"
        >
          <Save size={17} />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {/* Account Overview */}
      <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center text-xl font-bold">
            V
          </div>

          <div className="flex-1">
            <h2 className="font-semibold">Vinay Kushwah</h2>
            <p className="text-xs text-gray-500 mt-1">
              vinay@gmail.com
            </p>
            <p className="text-[10px] text-gray-600 mt-2">
              Partner ID: CRS-P-10245
            </p>
          </div>

          <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-2 w-fit">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-xs text-green-400 font-medium">
              Account Active
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-5">

        {/* Availability */}
        <Section
          icon={Power}
          title="Account Availability"
          description="Control when you are available to receive chats."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                name: "Online",
                description: "Available to receive chats",
                color: "bg-green-400",
              },
              {
                name: "Offline",
                description: "Not accepting new chats",
                color: "bg-gray-500",
              },
            ].map((item) => (
              <button
                key={item.name}
                onClick={() => setAvailability(item.name)}
                className={`flex items-center gap-3 p-4 rounded-xl border text-left transition ${
                  availability === item.name
                    ? "border-white/40 bg-white/[0.06]"
                    : "border-white/10 hover:border-white/20"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {item.description}
                  </p>
                </div>
                {availability === item.name && (
                  <Check size={17} />
                )}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-gray-500">
            Note: This preference must also be synchronized with your Socket.IO partner availability.
          </p>
        </Section>

        {/* Notifications */}
        <Section
          icon={Bell}
          title="Notification Preferences"
          description="Choose which notifications you want to receive."
        >
          <SettingRow
            icon={Mail}
            title="Email Notifications"
            description="Receive account updates through email."
            enabled={notifications.email}
            onChange={() => toggle(setNotifications, "email")}
          />

          <div className="border-t border-white/5" />

          <SettingRow
            icon={Smartphone}
            title="SMS Notifications"
            description="Receive important updates through SMS."
            enabled={notifications.sms}
            onChange={() => toggle(setNotifications, "sms")}
          />

          <div className="border-t border-white/5" />

          <SettingRow
            icon={MessageSquare}
            title="Chat Notifications"
            description="Get notified when a new chat is assigned."
            enabled={notifications.chat}
            onChange={() => toggle(setNotifications, "chat")}
          />

          <div className="border-t border-white/5" />

          <SettingRow
            icon={WalletIcon}
            title="Withdrawal Updates"
            description="Get updates about withdrawal requests."
            enabled={notifications.withdrawal}
            onChange={() => toggle(setNotifications, "withdrawal")}
          />

          <div className="border-t border-white/5" />

          <SettingRow
            icon={Volume2}
            title="Product Announcements"
            description="Receive important platform announcements."
            enabled={notifications.announcements}
            onChange={() => toggle(setNotifications, "announcements")}
          />
        </Section>

        {/* Privacy */}
        <Section
          icon={Shield}
          title="Privacy Settings"
          description="Control your visibility and account privacy."
        >
          <SettingRow
            icon={Eye}
            title="Show Online Status"
            description="Allow others to see when you are online."
            enabled={privacy.showOnline}
            onChange={() => toggle(setPrivacy, "showOnline")}
          />

          <div className="border-t border-white/5" />

          <SettingRow
            icon={User}
            title="Public Profile"
            description="Allow your profile to be visible on the platform."
            enabled={privacy.showProfile}
            onChange={() => toggle(setPrivacy, "showProfile")}
          />

          <div className="border-t border-white/5" />

          <SettingRow
            icon={MessageSquare}
            title="Allow Messages"
            description="Allow incoming messages and chat requests."
            enabled={privacy.allowMessages}
            onChange={() => toggle(setPrivacy, "allowMessages")}
          />
        </Section>

        {/* Preferences */}
        <Section
          icon={Monitor}
          title="App Preferences"
          description="Customize your dashboard experience."
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Globe size={19} className="text-gray-400" />
              <div>
                <p className="text-sm font-medium">Language</p>
                <p className="text-xs text-gray-500 mt-1">
                  Select your preferred language.
                </p>
              </div>
            </div>

            <select
              value={preferences.language}
              onChange={(e) =>
                setPreferences((prev) => ({
                  ...prev,
                  language: e.target.value,
                }))
              }
              className="bg-[#080808] border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-white/30 sm:w-44"
            >
              <option>English</option>
              <option>Hindi</option>
            </select>
          </div>

          <div className="border-t border-white/5" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Moon size={19} className="text-gray-400" />
              <div>
                <p className="text-sm font-medium">Dashboard Theme</p>
                <p className="text-xs text-gray-500 mt-1">
                  Choose your preferred appearance.
                </p>
              </div>
            </div>

            <select
              value={preferences.theme}
              onChange={(e) =>
                setPreferences((prev) => ({
                  ...prev,
                  theme: e.target.value,
                }))
              }
              className="bg-[#080808] border border-white/10 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-white/30 sm:w-44"
            >
              <option>Dark</option>
              <option>Light</option>
              <option>System</option>
            </select>
          </div>

          <div className="border-t border-white/5" />

          <SettingRow
            icon={Volume2}
            title="Sound Effects"
            description="Play sounds for dashboard notifications."
            enabled={preferences.sound}
            onChange={() => toggle(setPreferences, "sound")}
          />
        </Section>

        {/* Security */}
        <Section
          icon={Lock}
          title="Login & Security"
          description="Manage your active sessions and login security."
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
              <Shield size={18} className="text-gray-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Account Security</p>
              <p className="text-xs text-gray-500 mt-1">
                Manage your password and account protection.
              </p>
            </div>
            <button
              onClick={() => alert("Navigate to Account > Security")}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
            >
              Manage <ChevronRight size={15} />
            </button>
          </div>

          <div className="border-t border-white/5" />

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
              <LogOut size={18} className="text-gray-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Logout From All Devices</p>
              <p className="text-xs text-gray-500 mt-1">
                Sign out from all devices where your account is logged in.
              </p>
            </div>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="text-xs text-gray-400 hover:text-white border border-white/10 rounded-lg px-3 py-2"
            >
              Logout All
            </button>
          </div>
        </Section>

        {/* Danger Zone */}
        <div className="bg-[#111111] border border-red-500/20 rounded-xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-red-500/10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
              <AlertTriangle size={20} className="text-red-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-red-400">
                Danger Zone
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Irreversible account actions.
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Delete My Account</p>
              <p className="text-xs text-gray-500 mt-1 max-w-lg leading-5">
                Permanently request deletion of your partner account and associated data. Pending withdrawals and financial records may require separate handling under applicable legal requirements.
              </p>
            </div>

            <button
              onClick={() => setShowDeleteModal(true)}
              className="shrink-0 flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition"
            >
              <Trash2 size={16} />
              Delete Account
            </button>
          </div>
        </div>

      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowDeleteModal(false)}
        >
          <div
            className="w-full max-w-md bg-[#111111] border border-red-500/20 rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center mb-5">
              <Trash2 size={23} className="text-red-400" />
            </div>

            <h2 className="text-lg font-bold">Delete Your Account?</h2>

            <p className="text-sm text-gray-400 mt-3 leading-6">
              Are you sure you want to delete your Corsolo Partner account?
              This action cannot be easily reversed.
            </p>

            <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-3 mt-5">
              <p className="text-xs text-red-400 leading-5">
                Your access may be disabled. Pending payouts, disputes and records must be reviewed before permanent deletion.
              </p>
            </div>

            <div className="mt-5">
              <label className="text-xs text-gray-400 block mb-2">
                Reason for leaving (optional)
              </label>
              <select
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                className="w-full bg-[#080808] border border-white/10 rounded-lg px-3 py-3 text-sm outline-none"
              >
                <option value="">Select a reason</option>
                <option value="Not using the platform">Not using the platform</option>
                <option value="Low earnings">Low earnings</option>
                <option value="Privacy concerns">Privacy concerns</option>
                <option value="Technical issues">Technical issues</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="mt-4">
              <label className="text-xs text-gray-400 block mb-2">
                Type DELETE to confirm
              </label>
              <input
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                placeholder="Type DELETE"
                className="w-full bg-[#080808] border border-white/10 rounded-lg px-3 py-3 text-sm outline-none focus:border-red-500/40"
              />
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setConfirmation("");
                }}
                className="flex-1 py-3 rounded-lg border border-white/10 text-gray-300 text-sm hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                disabled={confirmation !== "DELETE"}
                onClick={handleDeleteAccount}
                className="flex-1 py-3 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout All Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="w-full max-w-sm bg-[#111111] border border-white/10 rounded-xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center mb-4">
              <LogOut size={20} />
            </div>

            <h2 className="text-lg font-bold">Logout From All Devices?</h2>
            <p className="text-sm text-gray-500 mt-2 leading-6">
              You will be logged out from all active sessions and need to log in again.
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-3 border border-white/10 rounded-lg text-sm text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleLogoutAll}
                className="flex-1 py-3 bg-white text-black rounded-lg text-sm font-semibold"
              >
                Logout All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Settings;
