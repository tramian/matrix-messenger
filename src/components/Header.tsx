
import React from 'react';
import type { UserProfile } from '../types';

interface HeaderProps {
    roomName?: string;
    roomColor?: string;
    currentUser: UserProfile | null;
    onSwitchToAdmin: () => void;
}

const Header: React.FC<HeaderProps> = ({ roomName, roomColor, currentUser, onSwitchToAdmin }) => {
  const textShadowStyle = { textShadow: '0 1px 2px rgba(0,0,0,0.7)' };

  return (
    <header className="flex-shrink-0 flex items-center justify-between p-4 border-b border-white/20 h-[69px]" dir="rtl">
      <div className="flex items-center space-x-3 space-x-reverse overflow-hidden">
        <div className="w-10 h-10 flex items-center justify-center rounded-full shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
        </div>
        <div className="flex items-baseline overflow-hidden">
          {roomName ? (
            <h2 className="text-lg font-semibold text-white truncate" style={textShadowStyle}>
              <span>چت کانال: </span>
              <span style={{ color: roomColor || 'inherit' }}>{roomName}</span>
            </h2>
          ) : (
            <h2 className="text-lg font-semibold text-white truncate" style={textShadowStyle}>یک کانال انتخاب کنید</h2>
          )}
        </div>
      </div>
      <div className="flex items-center space-x-4 space-x-reverse">
        {currentUser?.adminLevel === 2 && (
            <button
                onClick={onSwitchToAdmin}
                className="px-3 py-2 text-xs font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
                پنل مدیریت
            </button>
        )}
        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" title="آنلاین"></div>
      </div>
    </header>
  );
};

export default Header;