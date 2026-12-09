
import React, { useMemo, useState } from "react";
import {
  Wallet as WalletIcon,
  IndianRupee,
  ArrowDownToLine,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  CreditCard,
  Building2,
  Smartphone,
  X,
  CalendarDays,
  TrendingUp,
  History,
  ChevronDown,
} from "lucide-react";

const initialHistory = [
  {
    id: "WD1024",
    amount: 1500,
    method: "UPI",
    account: "vinay@okaxis",
    date: "20 Nov 2026",
    status: "Completed",
  },
  {
    id: "WD1023",
    amount: 2500,
    method: "Bank Transfer",
    account: "XXXX 4589",
    date: "17 Nov 2026",
    status: "Pending",
  },
  {
    id: "WD1022",
    amount: 1000,
    method: "UPI",
    account: "vinay@okaxis",
    date: "12 Nov 2026",
    status: "Completed",
  },
  {
    id: "WD1021",
    amount: 800,
    method: "Bank Transfer",
    account: "XXXX 4589",
    date: "08 Nov 2026",
    status: "Rejected",
  },
];

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

function Wallet() {
  const [balance, setBalance] = useState(8500);
  const [totalEarnings] = useState(18500);
  const [totalWithdrawn] = useState(6000);

  const [history, setHistory] = useState(initialHistory);
  const [showModal, setShowModal] = useState(false);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("UPI");
  const [account, setAccount] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(search.toLowerCase()) ||
        item.account.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [history, search, filter]);

  const handleWithdrawal = (e) => {
    e.preventDefault();

    const withdrawAmount = Number(amount);

    if (!withdrawAmount || withdrawAmount < 100) {
      alert("Minimum withdrawal amount is ₹100");
      return;
    }

    if (withdrawAmount > balance) {
      alert("Insufficient wallet balance");
      return;
    }

    if (!account.trim()) {
      alert("Please enter your account details");
      return;
    }

    const newRequest = {
      id: `WD${Date.now().toString().slice(-6)}`,
      amount: withdrawAmount,
      method,
      account:
        method === "UPI"
          ? account
          : `XXXX ${account.slice(-4)}`,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Pending",
    };

    setHistory((prev) => [newRequest, ...prev]);
    setBalance((prev) => prev - withdrawAmount);

    setAmount("");
    setAccount("");
    setShowModal(false);

    alert("Withdrawal request submitted successfully!");
  };

  const stats = [
    {
      title: "Available Balance",
      value: formatMoney(balance),
      icon: WalletIcon,
      description: "Ready for withdrawal",
    },
    {
      title: "Total Earnings",
      value: formatMoney(totalEarnings),
      icon: TrendingUp,
      description: "Lifetime earnings",
    },
    {
      title: "Total Withdrawn",
      value: formatMoney(totalWithdrawn),
      icon: ArrowDownToLine,
      description: "Successfully withdrawn",
    },
  ];

  const statusStyle = {
    Completed: "bg-green-500/10 text-green-400 border-green-500/20",
    Pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    Processing: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const StatusIcon = ({ status }) => {
    if (status === "Completed") return <CheckCircle2 size={14} />;
    if (status === "Rejected") return <XCircle size={14} />;
    return <Clock size={14} />;
  };

  return (
    <div className="w-full h-full min-h-0 overflow-y-auto bg-[#080808] text-white p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Wallet</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your earnings and withdrawal requests.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-white text-black px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
        >
          <Plus size={18} />
          Withdraw Money
        </button>
      </div>

      {/* Balance Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#202020] to-[#101010] border border-white/10 p-6 sm:p-8 mb-6">
        <div className="absolute -right-10 -top-20 w-64 h-64 rounded-full bg-white/[0.04] blur-2xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
              <WalletIcon size={17} />
              Available Wallet Balance
            </div>

            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
              {formatMoney(balance)}
            </h2>

            <p className="text-xs text-gray-500 mt-3">
              Your available withdrawable earnings
            </p>
          </div>

          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
            <IndianRupee size={30} className="text-white" />
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2 mt-7 pt-5 border-t border-white/10">
          <span className="w-2 h-2 rounded-full bg-green-400" />
          <span className="text-xs text-gray-400">
            Wallet Active
          </span>
          <span className="text-xs text-gray-600 ml-auto">
            Minimum withdrawal: ₹100
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-[#111111] border border-white/10 rounded-xl p-5"
            >
              <div className="flex justify-between items-center mb-5">
                <p className="text-sm text-gray-400">{stat.title}</p>
                <div className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center">
                  <Icon size={18} className="text-gray-300" />
                </div>
              </div>

              <h3 className="text-2xl font-bold">
                {stat.value}
              </h3>

              <p className="text-xs text-gray-600 mt-2">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Withdrawal History */}
      <div className="bg-[#111111] border border-white/10 rounded-xl overflow-hidden">

        <div className="p-5 sm:p-6 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <History size={19} className="text-gray-300" />
                <h2 className="text-lg font-semibold">
                  Withdrawal History
                </h2>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Track all your withdrawal transactions.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transactions..."
                className="w-full bg-[#080808] border border-white/10 rounded-lg py-2.5 pl-9 pr-3 text-sm outline-none focus:border-white/30"
              />
            </div>
          </div>

          <div className="flex gap-2 mt-5 overflow-x-auto pb-1">
            {["All", "Pending", "Processing", "Completed", "Rejected"].map(
              (item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`shrink-0 px-4 py-2 rounded-lg text-xs font-medium transition ${
                    filter === item
                      ? "bg-white text-black"
                      : "bg-white/5 text-gray-400 hover:bg-white/10"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>

        {filteredHistory.length > 0 ? (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-gray-500 border-b border-white/10">
                    <th className="px-6 py-4 font-medium">Transaction ID</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Method</th>
                    <th className="px-6 py-4 font-medium">Account</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredHistory.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-white/5 hover:bg-white/[0.02] transition"
                    >
                      <td className="px-6 py-5 text-sm font-medium">
                        {item.id}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-400">
                        {item.date}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-300">
                        {item.method}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-400">
                        {item.account}
                      </td>
                      <td className="px-6 py-5 text-sm font-semibold">
                        {formatMoney(item.amount)}
                      </td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-medium ${statusStyle[item.status]}`}>
                          <StatusIcon status={item.status} />
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-white/5">
              {filteredHistory.map((item) => (
                <div key={item.id} className="p-4">
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{item.id}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.date}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {formatMoney(item.amount)}
                      </p>
                      <span className={`inline-flex items-center gap-1 mt-2 px-2 py-1 rounded-full border text-[10px] ${statusStyle[item.status]}`}>
                        <StatusIcon status={item.status} />
                        {item.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between mt-4 text-xs text-gray-500">
                    <span>{item.method}</span>
                    <span>{item.account}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="py-16 text-center">
            <History size={30} className="mx-auto text-gray-600 mb-3" />
            <p className="text-sm text-gray-400">No transactions found</p>
            <p className="text-xs text-gray-600 mt-1">
              Try changing your search or filter.
            </p>
          </div>
        )}

        <div className="px-5 py-4 border-t border-white/10 text-xs text-gray-600">
          Showing {filteredHistory.length} of {history.length} transactions
        </div>
      </div>

      {/* Withdrawal Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-md bg-[#111111] border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <div>
                <h2 className="text-lg font-bold">Withdraw Money</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Request a withdrawal from your wallet.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-white/5"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleWithdrawal} className="p-5 space-y-5">

              <div className="bg-white/[0.04] border border-white/10 rounded-xl p-4">
                <p className="text-xs text-gray-500">Available Balance</p>
                <p className="text-2xl font-bold mt-1">
                  {formatMoney(balance)}
                </p>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-2">
                  Withdrawal Amount
                </label>

                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    type="number"
                    min="100"
                    max={balance}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Enter amount"
                    required
                    className="w-full bg-[#080808] border border-white/10 rounded-lg py-3 pl-10 pr-4 outline-none focus:border-white/40 text-sm"
                  />
                </div>

                <div className="flex justify-between mt-2">
                  <p className="text-[11px] text-gray-600">
                    Minimum ₹100
                  </p>
                  <button
                    type="button"
                    onClick={() => setAmount(String(balance))}
                    className="text-[11px] text-white underline"
                  >
                    Withdraw all
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-2">
                  Withdrawal Method
                </label>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { name: "UPI", icon: Smartphone },
                    { name: "Bank Transfer", icon: Building2 },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <button
                        type="button"
                        key={item.name}
                        onClick={() => {
                          setMethod(item.name);
                          setAccount("");
                        }}
                        className={`flex items-center gap-2 justify-center py-3 rounded-lg border text-xs font-medium transition ${
                          method === item.name
                            ? "border-white bg-white/10 text-white"
                            : "border-white/10 text-gray-500 hover:border-white/30"
                        }`}
                      >
                        <Icon size={17} />
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-2">
                  {method === "UPI" ? "UPI ID" : "Bank Account Number"}
                </label>

                <input
                  type={method === "UPI" ? "text" : "text"}
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder={
                    method === "UPI"
                      ? "example@okaxis"
                      : "Enter bank account number"
                  }
                  required
                  className="w-full bg-[#080808] border border-white/10 rounded-lg py-3 px-4 outline-none focus:border-white/40 text-sm"
                />
              </div>

              {method === "Bank Transfer" && (
                <p className="text-[11px] text-gray-500">
                  Note: Add IFSC and account holder details in the next step when connecting your backend.
                </p>
              )}

              <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-lg p-3">
                <p className="text-xs text-yellow-500/80">
                  Withdrawal requests will be reviewed by the admin before payment.
                </p>
              </div>

              <button
                type="submit"
                className="w-full bg-white text-black rounded-lg py-3.5 text-sm font-semibold hover:bg-gray-200 transition"
              >
                Submit Withdrawal Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Wallet;
