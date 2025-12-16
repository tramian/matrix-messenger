import React from 'react';
import type { UserProfile } from '../types';

interface UnreadMessagesModalProps {
    isOpen: boolean;
    onClose: () => void;
    unreadUsers: UserProfile[];
    onReply: (user: UserProfile) => void;
}

const UnreadMessagesModal: React.FC<UnreadMessagesModalProps> = ({
    isOpen, onClose, unreadUsers, onReply
}) => {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[70] animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[400px] flex flex-col"
                onClick={e => e.stopPropagation()}
                dir="rtl"
            >
                <div className="p-4 border-b border-gray-200 flex items-center justify-between shrink-0">
                    <h2 className="text-lg font-bold text-gray-800">پیام‌های خوانده نشده</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-2 space-y-1">
                    {unreadUsers.length > 0 ? (
                        unreadUsers.map(user => (
                            <div key={user.username} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="relative shrink-0">
                                        <img
                                            src={user.avatarUrl || `https://ui-avatars.com/api/?name=${user.displayName || user.username}&background=random`}
                                            alt={user.displayName || user.username}
                                            className="w-10 h-10 rounded-full object-cover"
                                        />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">{user.displayName || user.username}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onReply(user)}
                                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-4 rounded text-xs"
                                >
                                    جواب
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <p>شما هیچ پیام خوانده نشده‌ای ندارید.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UnreadMessagesModal;
