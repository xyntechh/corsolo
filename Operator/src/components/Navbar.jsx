
import React, { useState } from 'react';
import { usePartnerChat } from '../context/PartnerChatContext.jsx';

import {
  Bell,
  ChevronDown,
  Menu,
  Circle
} from 'lucide-react';

function Navbar({ onMenuClick }) {


  const { isOnline, goOnline, goOffline } = usePartnerChat();
  const [isOnlineState, setIsOnline] = useState(isOnline);

  

  return (
    <header className="h-16 sm:h-20 shrink-0 border-b border-white/10 bg-black flex items-center justify-between px-4 sm:px-6">

      {/* Left Section */}
      <div className="flex items-center gap-3 min-w-0">

        {/* Mobile Hamburger */}
        <button
          onClick={onMenuClick}
          className="md:hidden text-gray-400 hover:text-white p-2 -ml-2 rounded-lg hover:bg-white/5 transition"
        >
          <Menu size={23} />
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold capitalize truncate">
            Chats
          </h2>

          <p className="hidden sm:block text-xs text-gray-500 mt-1">
            Manage your chats and operations
          </p>
        </div>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 sm:gap-5">

        {/* Online / Offline Toggle */}
        <button
          onClick={() => isOnline ? goOffline() : goOnline()}
          className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-all duration-200 ${
            isOnline
              ? 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20'
              : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
          }`}
        >
          <Circle
            size={9}
            fill="currentColor"
            className="animate-pulse"
          />

          {isOnline ? 'Online' : 'Offline'}
        </button>

        {/* Notification */}
        <button className="relative text-gray-400 hover:text-white">
          <Bell size={20} />

          <span className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full" />
        </button>

        {/* Profile */}
        <button className="flex items-center gap-2">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white text-black flex items-center justify-center font-bold text-xs sm:text-sm">
            VK
          </div>

          <ChevronDown
            size={15}
            className="hidden sm:block text-gray-400"
          />
        </button>

      </div>

    </header>
  );
}

export default Navbar;
