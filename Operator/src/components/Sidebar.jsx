
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import {
  LayoutDashboard,
  Banknote,
  Wallet,
  Settings,
  X,
  Zap
} from 'lucide-react';

const menuItems = [
  { name: 'Chats', path: '/dashboard/chats', icon: LayoutDashboard },
  { name: 'Wallet', path: '/dashboard/wallet', icon: Wallet },
  { name: 'Account', path: '/dashboard/account', icon: Banknote },
  { name: 'Settings', path: '/dashboard/settings', icon: Settings },
];

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50
        w-64 h-screen
        bg-[#080808]
        border-r border-white/10
        flex flex-col shrink-0
        transform transition-transform duration-300 ease-in-out

        ${isOpen ? 'translate-x-0' : '-translate-x-full'}

        md:relative md:translate-x-0 md:z-auto
      `}
    >

      {/* Logo */}
      <div className="h-20 shrink-0 flex items-center justify-between px-6 border-b border-white/10">

        <div className="flex items-center">
          <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center">
            <Zap className="text-black" size={21} />
          </div>

          <span className="ml-3 text-xl font-bold">
            Corsolo <span className="text-gray-500">Partner</span>
          </span>
        </div>

        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          className="md:hidden text-gray-400 hover:text-white"
        >
          <X size={22} />
        </button>

      </div>

      {/* Menu */}
      <div className="p-4 flex-1 overflow-y-auto">

        <p className="text-[10px] text-gray-500 font-semibold tracking-[2px] px-3 mb-4">
          WORKSPACE
        </p>

        <div className="space-y-1">

          {menuItems.map((item) => {
            const Icon = item.icon;

            const active = item.path === '/dashboard'
              ? location.pathname === '/dashboard'
              : location.pathname === item.path ||
                location.pathname.startsWith(item.path + '/');

            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`
                  w-full flex items-center gap-3
                  px-3 py-3 rounded-lg text-sm
                  transition-all duration-200

                  ${
                    active
                      ? 'bg-white text-black font-semibold'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }
                `}
              >
                <Icon size={18} />
                {item.name}
              </button>
            );
          })}

        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/10 shrink-0">
        <p className="text-xs text-gray-500">
          SaaSFlow Workspace
        </p>
        <p className="text-xs text-gray-600 mt-1">
          Version 1.0.0
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
