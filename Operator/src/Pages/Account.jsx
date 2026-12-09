
import React, { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Camera,
  Building2,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Save,
  Pencil,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  MapPin,
  CalendarDays,
  Briefcase,
  Wallet,
} from "lucide-react";

function Account() {
  const [activeTab, setActiveTab] = useState("personal");

  const [personal, setPersonal] = useState({
    name: "Vinay Kushwah",
    email: "vinay@gmail.com",
    phone: "9876543210",
    address: "Indore, Madhya Pradesh",
    dob: "2003-11-02",
  });

  const [bank, setBank] = useState({
    holder: "Vinay Kushwah",
    bankName: "State Bank of India",
    accountNumber: "123456789012",
    ifsc: "SBIN0001234",
    branch: "Indore Main Branch",
  });

  const [upi, setUpi] = useState({
    upiId: "vinay@okaxis",
    provider: "Google Pay",
  });

  const [preferences, setPreferences] = useState({
    method: "UPI",
  });

  const [editing, setEditing] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [saving, setSaving] = useState(false);

  const [verified] = useState({
    email: true,
    phone: true,
    bank: false,
  });

  const tabs = [
    { id: "personal", label: "Personal Information", icon: User },
    { id: "bank", label: "Bank Details", icon: Building2 },
    { id: "upi", label: "UPI Details", icon: Smartphone },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

  const handleChange = (setter, field, value) => {
    setter((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);

    // Connect your update API here.

    setTimeout(() => {
      setSaving(false);
      setEditing(false);
      alert("Account details saved successfully!");
    }, 600);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();

    if (!password.current || !password.newPassword) {
      alert("Please fill all password fields.");
      return;
    }

    if (password.newPassword.length < 8) {
      alert("Password must be at least 8 characters.");
      return;
    }

    if (password.newPassword !== password.confirm) {
      alert("New password and confirm password do not match.");
      return;
    }

    alert("Connect your password update API to complete this action.");
    setPassword({
      current: "",
      newPassword: "",
      confirm: "",
    });
  };

  const inputClass =
    "w-full bg-[#080808] border border-white/10 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-white/40 transition disabled:text-gray-400 disabled:cursor-not-allowed";

  const labelClass =
    "block text-xs font-medium text-gray-400 mb-2";

  const SectionTitle = ({ icon: Icon, title, description }) => (
    <div className="flex items-start gap-3 mb-6">
      <div className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
        <Icon size={19} className="text-gray-300" />
      </div>
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-xs text-gray-500 mt-1">{description}</p>
      </div>
    </div>
  );

  const Verification = ({ status }) => (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded-full border ${
        status
          ? "bg-green-500/10 text-green-400 border-green-500/20"
          : "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
      }`}
    >
      {status ? <CheckCircle2 size={12} /> : <Clock size={12} />}
      {status ? "Verified" : "Pending"}
    </span>
  );

  return (
    <div className="w-full h-full min-h-0 overflow-y-auto bg-[#080808] text-white p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Account Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your personal information and payment details.
          </p>
        </div>

        {activeTab !== "security" && (
          <div className="flex items-center gap-2">
            {editing ? (
              <>
                <button
                  onClick={() => setEditing(false)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 text-sm hover:text-white"
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold hover:bg-gray-200 disabled:opacity-50"
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-black text-sm font-semibold hover:bg-gray-200"
              >
                <Pencil size={15} />
                Edit Profile
              </button>
            )}
          </div>
        )}
      </div>

      {/* Profile Card */}
      <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-6 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="relative w-20 h-20 shrink-0">
            <div className="w-full h-full rounded-2xl bg-white/10 flex items-center justify-center text-2xl font-bold">
              {personal.name.charAt(0)}
            </div>

            <button
              type="button"
              onClick={() => alert("Connect profile image upload API")}
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center border-4 border-[#111111]"
            >
              <Camera size={14} />
            </button>
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold">{personal.name}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {personal.email}
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="text-[10px] bg-white/5 border border-white/10 px-2.5 py-1 rounded-full text-gray-400">
                Partner Account
              </span>
              <span className="text-[10px] bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full text-green-400 flex items-center gap-1">
                <CheckCircle2 size={11} />
                Active
              </span>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-gray-500">Partner ID</p>
            <p className="text-sm font-semibold mt-1">CRS-P-10245</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setEditing(false);
              }}
              className={`flex items-center gap-2 shrink-0 px-4 py-3 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-white text-black"
                  : "bg-[#111111] border border-white/10 text-gray-400 hover:text-white"
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Personal Information */}
      {activeTab === "personal" && (
        <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
          <SectionTitle
            icon={User}
            title="Personal Information"
            description="Update your basic personal and contact information."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  className={`${inputClass} pl-10`}
                  value={personal.name}
                  disabled={!editing}
                  onChange={(e) => handleChange(setPersonal, "name", e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="email"
                  className={`${inputClass} pl-10`}
                  value={personal.email}
                  disabled={!editing}
                  onChange={(e) => handleChange(setPersonal, "email", e.target.value)}
                />
              </div>
              <div className="mt-2">
                <Verification status={verified.email} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Phone Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="tel"
                  maxLength={10}
                  className={`${inputClass} pl-10`}
                  value={personal.phone}
                  disabled={!editing}
                  onChange={(e) => handleChange(setPersonal, "phone", e.target.value.replace(/\D/g, ""))}
                />
              </div>
              <div className="mt-2">
                <Verification status={verified.phone} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Date of Birth</label>
              <div className="relative">
                <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="date"
                  className={`${inputClass} pl-10`}
                  value={personal.dob}
                  disabled={!editing}
                  onChange={(e) => handleChange(setPersonal, "dob", e.target.value)}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Address</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  className={`${inputClass} pl-10`}
                  value={personal.address}
                  disabled={!editing}
                  onChange={(e) => handleChange(setPersonal, "address", e.target.value)}
                />
              </div>
            </div>
          </div>

          {editing && (
            <p className="text-xs text-gray-500 mt-6">
              Make sure your information matches your official documents.
            </p>
          )}
        </div>
      )}

      {/* Bank Details */}
      {activeTab === "bank" && (
        <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
          <SectionTitle
            icon={Building2}
            title="Bank Account Details"
            description="Manage the bank account where you receive your earnings."
          />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white/[0.03] border border-white/10 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-white/10 rounded-xl flex items-center justify-center">
                <Building2 size={21} />
              </div>
              <div>
                <p className="text-sm font-semibold">{bank.bankName}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {bank.branch}
                </p>
              </div>
            </div>
            <Verification status={verified.bank} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className={labelClass}>Account Holder Name</label>
              <input
                className={inputClass}
                value={bank.holder}
                disabled={!editing}
                onChange={(e) => handleChange(setBank, "holder", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Bank Name</label>
              <input
                className={inputClass}
                value={bank.bankName}
                disabled={!editing}
                onChange={(e) => handleChange(setBank, "bankName", e.target.value)}
              />
            </div>

            <div>
              <label className={labelClass}>Account Number</label>
              <div className="relative">
                <input
                  className={`${inputClass} pr-12`}
                  type={showAccount ? "text" : "password"}
                  value={bank.accountNumber}
                  disabled={!editing}
                  onChange={(e) => handleChange(setBank, "accountNumber", e.target.value.replace(/\D/g, ""))}
                />
                <button
                  type="button"
                  onClick={() => setShowAccount(!showAccount)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  {showAccount ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass}>IFSC Code</label>
              <input
                className={inputClass}
                value={bank.ifsc}
                disabled={!editing}
                maxLength={11}
                onChange={(e) => handleChange(setBank, "ifsc", e.target.value.toUpperCase())}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Branch Name</label>
              <input
                className={inputClass}
                value={bank.branch}
                disabled={!editing}
                onChange={(e) => handleChange(setBank, "branch", e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-start gap-3 mt-6 bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-4">
            <AlertCircle size={18} className="text-yellow-500 shrink-0" />
            <p className="text-xs text-gray-400 leading-5">
              Bank details may require admin verification before withdrawals can be processed.
            </p>
          </div>
        </div>
      )}

      {/* UPI Details */}
      {activeTab === "upi" && (
        <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
          <SectionTitle
            icon={Smartphone}
            title="UPI Payment Details"
            description="Manage your UPI ID for receiving partner payments."
          />

          <div className="bg-gradient-to-br from-[#242424] to-[#111111] border border-white/10 rounded-xl p-5 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400">Your UPI ID</p>
                <h3 className="text-xl font-bold mt-2">{upi.upiId}</h3>
              </div>
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                <Smartphone size={23} />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-gray-500">{upi.provider}</span>
              <span className="text-xs text-green-400 flex items-center gap-1">
                <CheckCircle2 size={13} />
                UPI Enabled
              </span>
            </div>
          </div>

          <div className="max-w-xl">
            <label className={labelClass}>UPI ID / VPA</label>
            <input
              className={inputClass}
              value={upi.upiId}
              disabled={!editing}
              placeholder="example@okaxis"
              onChange={(e) => handleChange(setUpi, "upiId", e.target.value)}
            />

            <label className={`${labelClass} mt-5`}>Payment App / Provider</label>
            <select
              className={inputClass}
              value={upi.provider}
              disabled={!editing}
              onChange={(e) => handleChange(setUpi, "provider", e.target.value)}
            >
              <option value="Google Pay">Google Pay</option>
              <option value="PhonePe">PhonePe</option>
              <option value="Paytm">Paytm</option>
              <option value="BHIM">BHIM</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      )}

      {/* Security */}
      {activeTab === "security" && (
        <div className="space-y-5">
          <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-7">
            <SectionTitle
              icon={Lock}
              title="Change Password"
              description="Update your password to keep your account secure."
            />

            <form onSubmit={handlePasswordChange} className="max-w-xl space-y-5">
              {[
                { key: "current", label: "Current Password" },
                { key: "newPassword", label: "New Password" },
                { key: "confirm", label: "Confirm New Password" },
              ].map((item) => (
                <div key={item.key}>
                  <label className={labelClass}>{item.label}</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      className={`${inputClass} pr-12`}
                      placeholder={`Enter ${item.label.toLowerCase()}`}
                      value={password[item.key]}
                      onChange={(e) =>
                        handleChange(setPassword, item.key, e.target.value)
                      }
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-white text-black px-6 py-3 rounded-lg text-sm font-semibold hover:bg-gray-200"
              >
                <Lock size={16} />
                Update Password
              </button>
            </form>
          </div>

          <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                <ShieldCheck size={20} className="text-green-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold">Account Security</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Keep your account and payment information safe.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div>
                  <p className="text-sm">Email Verification</p>
                  <p className="text-xs text-gray-500 mt-1">{personal.email}</p>
                </div>
                <Verification status={verified.email} />
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm">Phone Verification</p>
                  <p className="text-xs text-gray-500 mt-1">{personal.phone}</p>
                </div>
                <Verification status={verified.phone} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Default Payment Method */}
      {activeTab !== "security" && (
        <div className="bg-[#111111] border border-white/10 rounded-xl p-5 sm:p-6 mt-6">
          <SectionTitle
            icon={Wallet}
            title="Default Withdrawal Method"
            description="Choose how you want to receive your earnings."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: "UPI", icon: Smartphone, detail: upi.upiId },
              {
                id: "Bank Transfer",
                icon: Building2,
                detail: bank.bankName,
              },
            ].map((item) => {
              const Icon = item.icon;
              const selected = preferences.method === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!editing}
                  onClick={() =>
                    handleChange(setPreferences, "method", item.id)
                  }
                  className={`flex items-center gap-3 p-4 rounded-xl border text-left transition ${
                    selected
                      ? "bg-white/[0.05] border-white/40"
                      : "border-white/10 hover:border-white/20"
                  } disabled:cursor-default`}
                >
                  <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                    <Icon size={19} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{item.id}</p>
                    <p className="text-xs text-gray-500 mt-1 truncate">
                      {item.detail}
                    </p>
                  </div>
                  {selected && (
                    <CheckCircle2 size={18} className="text-green-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mt-6 px-1">
        <p className="text-xs text-gray-600">
          Corsolo Partner Account Management
        </p>
        <p className="text-xs text-gray-600">
          Your account information is private and secure.
        </p>
      </div>
    </div>
  );
}

export default Account;
