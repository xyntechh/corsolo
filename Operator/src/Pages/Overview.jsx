
import React from 'react';
import {
  Users,
  Activity,
  CheckCircle,
  TrendingUp,
  ArrowUpRight
} from 'lucide-react';

const stats = [
  { title: 'Total Users', value: '12,840', change: '+12.5%', icon: Users },
  { title: 'Active Operations', value: '248', change: '+8.2%', icon: Activity },
  { title: 'Completed Tasks', value: '1,429', change: '+18.4%', icon: CheckCircle },
  { title: 'Growth Rate', value: '24.8%', change: '+4.3%', icon: TrendingUp },
];

function Overview() {
  return (
    <div className="space-y-7">

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 mt-1">
            Here's what's happening with your workspace.
          </p>
        </div>
        <button className="bg-white text-black px-4 py-2 rounded-lg text-sm font-medium">
          Download Report
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="bg-[#0B0B0B] border border-white/10 rounded-xl p-5">
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-400">{item.title}</p>
                <Icon size={19} className="text-gray-400" />
              </div>

              <h2 className="text-3xl font-semibold mt-5">{item.value}</h2>

              <div className="flex items-center gap-1 mt-3 text-xs text-gray-400">
                <ArrowUpRight size={14} />
                <span className="text-white">{item.change}</span>
                from last month
              </div>
            </div>
          );
        })}
      </div>

      {/* Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <div className="xl:col-span-2 bg-[#0B0B0B] border border-white/10 rounded-xl p-6">
          <h3 className="font-semibold">Recent Activity</h3>
          <p className="text-xs text-gray-500 mt-1">Latest workspace updates</p>

          <div className="mt-7 space-y-6">
            {[
              ['New project created', 'A new project was added', '2 min ago'],
              ['Task completed', 'Development task completed', '25 min ago'],
              ['New team member', 'A new member joined the team', '1 hour ago'],
              ['Report generated', 'Monthly report is ready', '3 hours ago'],
            ].map(([title, desc, time]) => (
              <div key={title} className="flex justify-between items-center gap-3">
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-gray-500 mt-1">{desc}</p>
                </div>
                <span className="text-xs text-gray-500 whitespace-nowrap">{time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#0B0B0B] border border-white/10 rounded-xl p-6">
          <h3 className="font-semibold">Quick Overview</h3>
          <p className="text-xs text-gray-500 mt-1">Workspace performance</p>

          <div className="mt-8 space-y-7">
            {[
              ['Project Progress', 75],
              ['Task Completion', 85],
              ['Team Performance', 65],
              ['Operations', 90],
            ].map(([name, value]) => (
              <div key={name}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">{name}</span>
                  <span>{value}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full"
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default Overview;
