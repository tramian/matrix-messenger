import React from 'react';
import type { Room, UserProfile, CrownSettings } from '../types';
import CrownIcon from './CrownIcon';

interface QueueDisplayProps {
    room: Room;
    allUsers: Record<string, UserProfile>;
    timeLeft: number | null;
    crownSettings: CrownSettings;
}

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

const QueueDisplay: React.FC<QueueDisplayProps> = ({ room, allUsers, timeLeft, crownSettings }) => {
    const { currentSpeaker, voiceQueue = [] } = room;
    const speakerProfile = currentSpeaker ? allUsers[currentSpeaker.username] : null;

    return (
        <div className="bg-white/10 backdrop-blur-sm p-3 mx-4 my-2 rounded-lg text-white shadow-md" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
            <h3 className="text-sm font-bold border-b border-white/20 pb-2 mb-2 text-right">صف صحبت</h3>
            
            {speakerProfile ? (
                <div className="bg-green-500/30 p-2 rounded-md mb-2 animate-pulse">
                    <div className="text-xs font-bold text-right">در حال صحبت:</div>
                    <div className="flex items-center justify-between mt-1">
                        <div className="flex items-center gap-2">
                            {speakerProfile.avatarUrl ? (
                                <img src={speakerProfile.avatarUrl} alt={speakerProfile.displayName || speakerProfile.username} className="w-8 h-8 rounded-full object-cover border-2 border-green-300" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold text-white border-2 border-green-300 shrink-0">
                                    {(speakerProfile.displayName || speakerProfile.username).charAt(0).toUpperCase()}
                                </div>
                            )}
                            <span className="font-semibold">{speakerProfile.displayName || speakerProfile.username}</span>
                            <div className="mr-1 shrink-0 flex items-center justify-center transform scale-75">
                                <CrownIcon level={speakerProfile.crownLevel} adminLevel={speakerProfile.adminLevel} settings={crownSettings} hideBadge={true} />
                            </div>
                        </div>
                        <span className="font-mono text-lg font-bold">{timeLeft !== null ? formatTime(timeLeft) : '...'}</span>
                    </div>
                </div>
            ) : (
                <div className="text-xs text-center text-gray-300 py-2">صف خالی است. برای صحبت کردن نوبت بگیرید.</div>
            )}

            {voiceQueue.length > 0 && (
                <div>
                    <div className="text-xs font-bold mt-3 mb-1 text-right">در صف انتظار:</div>
                    <ul className="space-y-1 text-sm max-h-24 overflow-y-auto">
                        {voiceQueue.map((username, index) => {
                            const user = allUsers[username];
                            return (
                                <li key={username} className="bg-black/20 px-2 py-1 rounded-md flex items-center text-right">
                                    <span className="font-mono ml-2 text-gray-400">{index + 1}.</span>
                                    <span>{user?.displayName || username}</span>
                                     {user && (
                                        <div className="mr-1 shrink-0 flex items-center justify-center transform scale-75">
                                            <CrownIcon level={user.crownLevel} adminLevel={user.adminLevel} settings={crownSettings} hideBadge={true} />
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default QueueDisplay;
