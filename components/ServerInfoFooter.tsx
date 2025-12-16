
import React from 'react';
import type { Server } from '../types';

interface ServerInfoFooterProps {
    server?: Server | null;
    onlineCount: number;
}

const ServerInfoFooter: React.FC<ServerInfoFooterProps> = ({ server, onlineCount }) => {
    if (!server) {
        return <div className="h-[69px] shrink-0"></div>;
    }
    
    const xpForNextLevel = server.level >= 100 ? Infinity : Math.floor(100 * Math.pow(server.level, 1.5));
    const progressPercentage = server.level >= 100 ? 100 : Math.max(0, Math.min(100, (server.experience / xpForNextLevel) * 100));
    
    return (
        <div className="flex-shrink-0 p-2 text-xs text-gray-700 h-[69px] border-b border-gray-300 flex flex-col justify-center">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <span className="font-bold mr-2">LVL: {server.level}</span>
                </div>
                 <div className="flex items-center" title="Server Members">
                    <span className="font-bold text-gray-800">{onlineCount}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                </div>
                <span className="font-mono font-semibold" title={`Server ID: ${server.id}`}>ID:{server.orderId}</span>
            </div>
            <div className="w-full bg-gray-300 rounded-full h-1.5 mt-1 border border-gray-400/50 shadow-inner">
                <div 
                    className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${progressPercentage}%` }}
                    title={`${Math.floor(server.experience)} / ${xpForNextLevel} XP`}
                ></div>
            </div>
        </div>
    );
};

export default ServerInfoFooter;