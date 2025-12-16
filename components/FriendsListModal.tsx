import React, { useState } from 'react';
import type { UserProfile } from '../types';

type FriendshipData = {
    friends: string[],
    sentRequests: string[],
    receivedRequests: string[],
};

interface FriendsListModalProps {
    isOpen: boolean;
    onClose: () => void;
    currentUser: UserProfile;
    allUsers: Record<string, UserProfile>;
    friendships: FriendshipData;
    onCancelFriendRequest: (username: string) => void;
    onAcceptFriendRequest: (username: string) => void;
    onRejectFriendRequest: (username: string) => void;
    onRemoveFriend: (username: string) => void;
    onStartChat: (user: UserProfile) => void;
    unreadDmCounts: Record<string, number>;
}

const FriendsListModal: React.FC<FriendsListModalProps> = ({
    isOpen, onClose, currentUser, allUsers, friendships,
    onCancelFriendRequest, onAcceptFriendRequest, onRejectFriendRequest,
    onRemoveFriend, onStartChat, unreadDmCounts
}) => {
    const [activeTab, setActiveTab] = useState<'friends' | 'pending'>('friends');

    if (!isOpen) return null;

    const friendsList = friendships.friends.map(username => allUsers[username]).filter(Boolean);
    const sentRequestsList = friendships.sentRequests.map(username => allUsers[username]).filter(Boolean);
    const receivedRequestsList = friendships.receivedRequests.map(username => allUsers[username]).filter(Boolean);
    
    const getUserDmRoomId = (username: string) => {
        const members = [currentUser.username, username].sort();
        return `dm-${members.join('-')}`;
    };

    const UserRow: React.FC<{ user: UserProfile, children: React.ReactNode, unreadCount?: number }> = ({ user, children, unreadCount }) => (
        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                    <img
                        src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.displayName || user.username}&background=random`}
                        alt={user.displayName || user.username}
                        className="w-10 h-10 rounded-full object-cover"
                    />
                     <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div>
                    <div className="flex items-center">
                        <p className="font-semibold text-gray-800">{user.displayName || user.username}</p>
                         {!!unreadCount && unreadCount > 0 && (
                            <span className="mr-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{unreadCount}</span>
                        )}
                    </div>
                    <p className="text-xs text-gray-500">آنلاین</p>
                </div>
            </div>
            <div className="flex items-center gap-2">{children}</div>
        </div>
    );

    return (
        <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-md h-[500px] flex flex-col"
                onClick={e => e.stopPropagation()}
                dir="rtl"
            >
                <div className="p-4 border-b border-gray-200 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                        </svg>
                        <h2 className="text-lg font-bold text-gray-800">دوستان</h2>
                    </div>
                     <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="p-2 border-b border-gray-200 shrink-0">
                    <div className="flex items-center gap-4 px-2">
                        <button onClick={() => setActiveTab('friends')} className={`py-2 text-sm font-semibold ${activeTab === 'friends' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-800'}`}>
                            لیست دوستان ({friendsList.length})
                        </button>
                        <button onClick={() => setActiveTab('pending')} className={`py-2 text-sm font-semibold relative ${activeTab === 'pending' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-800'}`}>
                            در انتظار ({receivedRequestsList.length})
                            {receivedRequestsList.length > 0 && <span className="absolute top-1 -right-2 w-2 h-2 bg-red-500 rounded-full"></span>}
                        </button>
                    </div>
                </div>

                <div className="flex-grow overflow-y-auto p-2 space-y-4">
                    {activeTab === 'friends' && (
                        <div>
                            {friendsList.length > 0 ? friendsList.map(user => (
                                <UserRow key={user.username} user={user} unreadCount={unreadDmCounts[getUserDmRoomId(user.username)]}>
                                    <button onClick={() => onStartChat(user)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded-full" title="چت خصوصی"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z" clipRule="evenodd" /></svg></button>
                                    <button onClick={() => onRemoveFriend(user.username)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded-full" title="حذف دوست"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg></button>
                                </UserRow>
                            )) : <p className="text-center text-sm text-gray-500 pt-8">هنوز دوستی ندارید.</p>}
                        </div>
                    )}
                     {activeTab === 'pending' && (
                        <div>
                            {receivedRequestsList.length > 0 && (
                                <div className="mb-4">
                                    <h3 className="text-xs font-bold text-gray-500 px-2 mb-1">درخواست‌های دریافتی</h3>
                                    {receivedRequestsList.map(user => (
                                        <UserRow key={user.username} user={user}>
                                            <button onClick={() => onAcceptFriendRequest(user.username)} className="p-1.5 text-green-500 hover:text-green-700 hover:bg-green-100 rounded-full" title="پذیرفتن"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg></button>
                                            <button onClick={() => onRejectFriendRequest(user.username)} className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-100 rounded-full" title="رد کردن"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg></button>
                                        </UserRow>
                                    ))}
                                </div>
                            )}
                             {sentRequestsList.length > 0 && (
                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 px-2 mb-1">درخواست‌های ارسالی</h3>
                                    {sentRequestsList.map(user => (
                                        <UserRow key={user.username} user={user}>
                                            <button onClick={() => onCancelFriendRequest(user.username)} className="text-xs font-semibold text-gray-600 bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded-md">لغو</button>
                                        </UserRow>
                                    ))}
                                </div>
                            )}
                            {receivedRequestsList.length === 0 && sentRequestsList.length === 0 && (
                                <p className="text-center text-sm text-gray-500 pt-8">هیچ درخواست در انتظاری وجود ندارد.</p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FriendsListModal;