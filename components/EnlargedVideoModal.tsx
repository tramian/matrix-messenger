
import React, { useRef, useEffect } from 'react';
import type { VideoStream, UserProfile, CrownSettings, Server } from '../types';
import RaidCallUserProfile from './RaidCallUserProfile';

type FriendshipStatus = 'not_friends' | 'friends' | 'pending_sent' | 'pending_received' | 'self';

interface EnlargedVideoModalProps {
    stream: VideoStream;
    user: UserProfile;
    crownSettings: CrownSettings;
    onClose: () => void;
    // New props for full profile
    currentUser: UserProfile;
    friendshipStatus: FriendshipStatus;
    onSendFriendRequest: (username: string) => void;
    onCancelFriendRequest: (username: string) => void;
    onAcceptFriendRequest: (username: string) => void;
    onRejectFriendRequest: (username: string) => void;
    onRemoveFriend: (username: string) => void;
    onStartPrivateChat: (user: UserProfile) => void;
    onUpdatePoints: (username: string) => void;
    activeServer?: Server | null;
}

const EnlargedVideoModal: React.FC<EnlargedVideoModalProps> = ({ 
    stream, 
    user, 
    crownSettings, 
    onClose,
    currentUser,
    friendshipStatus,
    onSendFriendRequest,
    onCancelFriendRequest,
    onAcceptFriendRequest,
    onRejectFriendRequest,
    onRemoveFriend,
    onStartPrivateChat,
    onUpdatePoints,
    activeServer
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (videoRef.current && stream.stream) {
            videoRef.current.srcObject = stream.stream;
        }
    }, [stream.stream]);

    const credit = Math.floor((user.coins || 0) * 0.5 + (user.points || 0) * 0.5);
    const hasGivenPoint = currentUser && user.pointsGivenBy?.includes(currentUser.username);

    const renderFriendshipActions = () => {
        if (friendshipStatus === 'self') return null;

        let friendshipButton = null;

        switch (friendshipStatus) {
            case 'not_friends':
                friendshipButton = (
                    <button onClick={() => onSendFriendRequest(user.username)} className="bg-green-500 hover:bg-green-600 text-white font-bold py-1 px-3 rounded text-xs">
                        افزودن به دوستان
                    </button>
                );
                break;
            case 'pending_sent':
                friendshipButton = (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">درخواست ارسال شد</span>
                        <button onClick={() => onCancelFriendRequest(user.username)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-1 px-3 rounded text-xs">
                            لغو
                        </button>
                    </div>
                );
                break;
            case 'pending_received':
                friendshipButton = (
                    <div className="flex items-center gap-2">
                        <button onClick={() => onAcceptFriendRequest(user.username)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded text-xs">
                            پذیرفتن
                        </button>
                         <button onClick={() => onRejectFriendRequest(user.username)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-xs">
                            رد کردن
                        </button>
                    </div>
                );
                break;
            case 'friends':
                friendshipButton = (
                    <button onClick={() => onRemoveFriend(user.username)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-1 px-3 rounded text-xs">
                        حذف از دوستان
                    </button>
                );
                break;
            default:
                break;
        }

        return (
             <div className="flex items-center gap-2">
                <button onClick={() => onStartPrivateChat(user)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded text-xs">
                    ارسال پیام
                </button>
                {friendshipButton}
            </div>
        );
    };

    return (
        <div
            className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-[100] animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="bg-gray-800 rounded-lg shadow-2xl w-full max-w-[600px] h-auto max-h-[90vh] flex flex-col overflow-hidden border border-gray-600 relative"
                onClick={(e) => e.stopPropagation()}
            >
                <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white z-20" aria-label="بستن">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                <div className="flex-grow bg-black flex items-center justify-center min-h-0">
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted={stream.isLocal}
                        className="max-w-full max-h-full object-contain"
                    />
                </div>
                
                <div className="flex-shrink-0 bg-white">
                    <RaidCallUserProfile currentUser={user} crownSettings={crownSettings} activeServer={activeServer} />
                    <div className="flex justify-around items-center bg-gray-50 p-3 border-y border-gray-200 text-center">
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">امتیاز</p>
                            <p className="text-xl font-bold text-blue-600">{user.points || 0}</p>
                        </div>
                        <div className="border-l border-gray-200 h-12"></div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">اعتبار</p>
                            <p className="text-xl font-bold text-purple-600">{credit}</p>
                        </div>
                    </div>
                     <div className="bg-gray-100 p-2 border-t border-gray-200 flex items-center justify-center space-x-2 space-x-reverse">
                        <div className="flex-grow flex items-center justify-center gap-2">
                            {renderFriendshipActions()}
                            {friendshipStatus !== 'self' && (
                                <>
                                    <div className="border-l border-gray-300 h-6"></div>
                                    {hasGivenPoint ? (
                                        <button onClick={() => onUpdatePoints(user.username)} className="bg-red-100 text-red-700 hover:bg-red-200 font-bold py-1 px-3 rounded text-xs">
                                            پس گرفتن امتیاز
                                        </button>
                                    ) : (
                                        <button onClick={() => onUpdatePoints(user.username)} className="bg-green-100 text-green-700 hover:bg-green-200 font-bold py-1 px-3 rounded text-xs">
                                            دادن امتیاز
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EnlargedVideoModal;
