
import React from 'react';
import type { UserProfile } from '../types';

interface AdminActionsMenuProps {
    targetUser: UserProfile;
    currentUser: UserProfile;
    isServerOwner: boolean;
    onMuteToggle: (username: string) => void;
    onKickUser: (username: string) => void;
    onBanUser: (username: string) => void;
    onSetAdminLevel: (username: string, level: number) => void;
}

const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string, title: string }> = ({ onClick, children, className, title }) => (
    <button
        onClick={onClick}
        title={title}
        className={`p-1.5 rounded-md transition-colors ${className}`}
    >
        {children}
    </button>
);

const AdminActionsMenu: React.FC<AdminActionsMenuProps> = ({ targetUser, currentUser, isServerOwner, onMuteToggle, onKickUser, onBanUser, onSetAdminLevel }) => {
    const isSuperAdmin = currentUser.adminLevel === 2;
    const canModerateAsOwner = isServerOwner && targetUser.adminLevel < 1; // Owners can't mod other mods/admins
    const canModerateAsAdmin = isSuperAdmin && currentUser.adminLevel > targetUser.adminLevel;

    if (!canModerateAsOwner && !canModerateAsAdmin) return null;

    return (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-[#18191c] p-1 rounded-md shadow-lg border border-black/30 flex items-center space-x-1">
            {/* Mute/Unmute */}
            <ActionButton onClick={() => onMuteToggle(targetUser.username)} className="text-yellow-400 hover:bg-yellow-500/20" title={targetUser.isMuted ? 'لغو سکوت کاربر' : 'ساکت کردن کاربر'}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    {targetUser.isMuted 
                        ? <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0L19.414 6.27a1 1 0 010 1.414L16.07 11.028a1 1 0 01-1.414-1.414l3-3.001-3-3a1 1 0 010-1.414zM16.071 2.929a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414l3-3.001a1 1 0 011.414 0z" clipRule="evenodd" />
                        : <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm-2 4a1 1 0 011-1h8a1 1 0 011 1v2a1 1 0 01-1 1H6a1 1 0 01-1-1V8z" clipRule="evenodd" />
                    }
                </svg>
            </ActionButton>
            
            {/* Kick */}
            <ActionButton onClick={() => onKickUser(targetUser.username)} className="text-orange-400 hover:bg-orange-500/20" title="اخراج کاربر">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z" clipRule="evenodd" />
                 </svg>
            </ActionButton>
            
            {/* Super Admin Global Actions */}
            {isSuperAdmin && (
                <>
                    {targetUser.adminLevel === 0 && (
                         <ActionButton onClick={() => onSetAdminLevel(targetUser.username, 1)} className="text-green-400 hover:bg-green-500/20" title="ارتقا به مدیر">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 2a1 1 0 00-1 1v1a1 1 0 002 0V3a1 1 0 00-1-1zM4 12a1 1 0 011 1v3a1 1 0 11-2 0v-3a1 1 0 011-1zm12 0a1 1 0 011 1v3a1 1 0 11-2 0v-3a1 1 0 011-1zM9 14a1 1 0 011 1v3a1 1 0 11-2 0v-3a1 1 0 011-1zm5-12a1 1 0 00-1 1v1a1 1 0 102 0V3a1 1 0 00-1-1zM4 2a1 1 0 00-1 1v1a1 1 0 102 0V3a1 1 0 00-1-1z" /><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 8a1 1 0 011-1h4a1 1 0 110 2H8a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                        </ActionButton>
                    )}
                     {targetUser.adminLevel === 1 && (
                         <ActionButton onClick={() => onSetAdminLevel(targetUser.username, 0)} className="text-gray-400 hover:bg-gray-500/20" title="تنزل به کاربر">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                        </ActionButton>
                    )}
                    {targetUser.adminLevel === 0 && (
                        <ActionButton onClick={() => onBanUser(targetUser.username)} className="text-red-500 hover:bg-red-500/20" title="مسدود کردن کاربر (سراسری)">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.367zM14.89 13.477L6.524 5.11A6 6 0 0114.89 13.477zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" /></svg>
                        </ActionButton>
                    )}
                </>
            )}
        </div>
    );
};

export default AdminActionsMenu;
