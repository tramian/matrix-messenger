
import React, { useMemo, useState, useEffect } from 'react';
// FIX: Import CrownSettings, BrandingSettings, and CrownIcon to resolve type errors and display user crowns.
import type { Room, UserProfile, Server, CrownSettings, BrandingSettings, UserRole } from '../types';
import CrownIcon from './CrownIcon';

interface SidebarProps {
  isDmView: boolean;
  rooms: Room[];
  usersInRooms: Record<string, string[]>;
  allUsers: Record<string, UserProfile>;
  activeRoomId: string | null;
  onSwitchRoom: (roomId: string) => void;
  currentUser: UserProfile;
  onCreateTopLevelRoom: () => void;
  onCreateTopic: () => void;
  onOpenCreateSubRoom: (parentId: string) => void;
  onDeleteRoom: (roomId: string) => void;
  onOpenEditRoom: (room: Room) => void;
  activeServer?: Server | null;
  onOpenServerSettings: () => void;
  speakingUsers: string[];
  onViewProfile: (user: UserProfile) => void;
  // FIX: Add missing props that are passed from App.tsx to resolve the TypeScript error.
  crownSettings: CrownSettings;
  brandingSettings: BrandingSettings;
  onOpenAdminContextMenu: (user: UserProfile) => void;
}

const ServerHeader: React.FC<{ server?: Server | null, canManage: boolean, onOpenSettings: () => void, brandingSettings: BrandingSettings }> = ({ server, canManage, onOpenSettings, brandingSettings }) => {
    const [currentColor, setCurrentColor] = useState(server?.nameColor || '');
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];
    const verifiedIcon = brandingSettings.icons?.verifiedServer;

    useEffect(() => {
        if (server?.randomNameColor) {
            const interval = setInterval(() => {
                setCurrentColor(prev => {
                    const currentIndex = colors.indexOf(prev || '');
                    const nextIndex = (currentIndex + 1) % colors.length;
                    return colors[nextIndex];
                });
            }, 500); // every 0.5 seconds
            return () => clearInterval(interval);
        } else {
            setCurrentColor(server?.nameColor || '');
        }
    }, [server?.randomNameColor, server?.nameColor]);

    return (
        <header className="h-[69px] border-b border-gray-200 shadow-sm flex-shrink-0 flex items-center justify-between px-4 group hover:bg-gray-200 transition-colors cursor-pointer" onClick={canManage ? onOpenSettings : undefined}>
            <div className="flex items-center space-x-2 space-x-reverse overflow-hidden">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                <h1 className="text-base font-bold text-gray-900 truncate" style={{ color: currentColor || 'inherit', transition: 'color 0.5s ease' }}>{server?.name || 'ماتریکس مسنجر'}</h1>
                {server?.isVerified && (
                    <div className="shrink-0 ml-1 flex items-center">
                        {verifiedIcon?.url ? (
                            <img src={verifiedIcon.url} alt="Verified" style={{ height: `${verifiedIcon.size}px`, width: `${verifiedIcon.size}px`}} />
                        ) : (
                            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                        )}
                    </div>
                )}
            </div>
            {canManage && (
            <button 
                className="p-1.5 rounded-md text-gray-500 hover:text-gray-900"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
            )}
        </header>
    );
};

const ChannelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
);

const LockedIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
    </svg>
);


const Sidebar: React.FC<SidebarProps> = ({ 
    isDmView, rooms, usersInRooms, allUsers, activeRoomId, onSwitchRoom, currentUser,
    activeServer, 
    onCreateTopLevelRoom, onCreateTopic, onOpenCreateSubRoom, onDeleteRoom, 
    onOpenEditRoom,
    onOpenServerSettings,
    speakingUsers,
    onViewProfile,
    crownSettings,
    brandingSettings,
    onOpenAdminContextMenu
}) => {

  const isOwner = activeServer?.ownerId === currentUser.username;
  const isManager = activeServer?.managerId === currentUser.username;
  const canManageServer = isOwner || isManager || currentUser.adminLevel === 2;

  const { topics, categorizedChannels, uncategorizedChannels } = useMemo(() => {
    const topics: Room[] = rooms.filter(r => r.isTopic).sort((a,b) => (a.orderId || 0) - (b.orderId || 0));
    const channels: Room[] = rooms.filter(r => !r.isTopic).sort((a,b) => (a.orderId || 0) - (b.orderId || 0));
    
    const categorizedChannels: Record<string, Room[]> = {};
    const uncategorizedChannels: Room[] = [];

    for (const channel of channels) {
        if (channel.categoryId && topics.some(t => t.id === channel.categoryId)) {
            if (!categorizedChannels[channel.categoryId]) {
                categorizedChannels[channel.categoryId] = [];
            }
            categorizedChannels[channel.categoryId].push(channel);
        } else {
            uncategorizedChannels.push(channel);
        }
    }

    return { topics, categorizedChannels, uncategorizedChannels };
  }, [rooms]);

  const renderChannelItem = (room: Room): React.ReactNode => {
    const isLockedByAdmin = room.minAdminLevel && currentUser.adminLevel < room.minAdminLevel;
    const showLockIcon = isLockedByAdmin || room.isLocked;
    const users = usersInRooms[room.id] || [];
    const userCount = users.length;

    const roomStyle = room.backgroundColor ? {
        background: room.backgroundColor,
        color: 'white',
        textShadow: '0 1px 2px rgba(0,0,0,0.5)',
    } : {};
    
    const canCurrentUserOpenContextMenu = (targetUser: UserProfile) => {
        if (!activeServer) return false;
        const isSuperAdmin = currentUser.adminLevel === 2;
        const isServerOwner = activeServer.ownerId === currentUser.username;
        const isServerManager = activeServer.managerId === currentUser.username;
        const isChannelManager = currentUser.serverRoles?.[activeServer.id] === 'channelManager';
        const isPresenter = currentUser.serverRoles?.[activeServer.id] === 'presenter';
        
        const hasAdminRole = isSuperAdmin || isServerOwner || isServerManager || isChannelManager || isPresenter;
        if (!hasAdminRole) return false;

        // Prevent targeting self
        if (currentUser.username === targetUser.username) return false;

        // Hierarchy check
        if (isSuperAdmin && targetUser.adminLevel < 2) return true;
        if (isServerOwner && targetUser.adminLevel < 2 && targetUser.username !== currentUser.username) return true;
        if (isServerManager && targetUser.adminLevel < 1 && targetUser.username !== activeServer.ownerId) return true;

        // Basic roles can't target admins/owners/managers
        if ((isChannelManager || isPresenter) && (targetUser.adminLevel > 0 || targetUser.username === activeServer.ownerId || targetUser.username === activeServer.managerId)) return false;

        return isChannelManager || isPresenter;
    };


    return (
        <li className="group flex flex-col mb-0.5 pr-4" key={room.id}>
            <div className="flex items-center flex-grow min-w-0 w-full">
                <button
                    onClick={() => onSwitchRoom(room.id)}
                    disabled={isLockedByAdmin}
                    className={`w-full text-right px-2 py-1.5 rounded-md text-base font-medium transition-colors duration-200 flex items-center min-w-0 group-hover:bg-gray-200 ${
                        room.id === activeRoomId ? 'bg-gray-300 text-black' : (isLockedByAdmin ? 'text-gray-400 cursor-not-allowed' : 'text-gray-600 hover:text-gray-900')
                    }`}
                    style={roomStyle}
                >
                    {showLockIcon ? <LockedIcon /> : <ChannelIcon />}
                    <span className="truncate">{room.name}</span>
                    {userCount > 0 && (
                        <div className="mr-auto flex items-center text-xs text-current opacity-70 pr-2">
                             <svg className="w-3 h-3 ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>
                            <span>{userCount}</span>
                        </div>
                    )}
                </button>
                {canManageServer && !isLockedByAdmin && (
                    <div className="flex items-center mr-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                       <button onClick={() => onOpenEditRoom(room)} title="ویرایش" className="p-1 text-gray-500 hover:text-black"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg></button>
                        <button onClick={() => onDeleteRoom(room.id)} title="حذف کانال" className="p-1 text-gray-500 hover:text-red-500"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg></button>
                    </div>
                )}
            </div>
            {users.length > 0 && (
                <ul className="pl-4 pt-1 space-y-1">
                    {users.map(username => {
                        const user = allUsers[username];
                        if (!user) return null;
                        const isUserSpeaking = speakingUsers.includes(user.username);
                        let nameClass = `text-sm truncate text-gray-700`;
                        if (user.adminLevel === 2) {
                            nameClass = `text-sm truncate text-red-500 font-bold`;
                        } else if (user.username === activeServer?.managerId) {
                            nameClass = `text-sm truncate font-bold server-manager-name`;
                        } else if (user.adminLevel === 1) {
                            nameClass = `text-sm truncate text-red-600 font-semibold`;
                        }
                        const canOpenMenu = canCurrentUserOpenContextMenu(user);
                        return (
                            <li key={username}>
                                <div 
                                    onClick={() => onViewProfile(user)}
                                    onContextMenu={(e) => {
                                        if (canOpenMenu) {
                                            e.preventDefault();
                                            onOpenAdminContextMenu(user);
                                        }
                                    }}
                                    className={`w-full text-right flex items-center space-x-3 space-x-reverse p-1 rounded-md hover:bg-gray-200/70 group ${canOpenMenu ? 'cursor-context-menu' : 'cursor-pointer'}`}
                                >
                                    <div className={`w-10 h-10 shrink-0 relative rounded-full transition-transform duration-200 group-hover:scale-110 ${isUserSpeaking ? 'speaking-indicator' : ''}`}>
                                        {user.avatarUrl ? (
                                            <img src={user.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full object-cover" />
                                        ) : (
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-500 text-lg font-bold text-white">
                                                {(user.displayName || user.username).charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center min-w-0">
                                        <span className={nameClass}>{user.displayName || user.username}</span>
                                        {/* FIX: Display CrownIcon for users in the channel list. */}
                                        <div className="mr-1 shrink-0 flex items-center justify-center transform scale-75">
                                            <CrownIcon level={user.crownLevel} adminLevel={user.adminLevel} settings={crownSettings} hideBadge={user.adminLevel !== 2} />
                                        </div>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </li>
    );
  };

  return (
    <aside className="w-[400px] bg-[#F2F3F5] flex flex-col shrink-0 border-l border-gray-300">
      <ServerHeader 
        server={activeServer}
        canManage={canManageServer}
        onOpenSettings={onOpenServerSettings}
        brandingSettings={brandingSettings}
      />

        {canManageServer && !isDmView && (
            <div className="flex-shrink-0 p-2 border-b border-gray-200 flex items-center justify-around gap-2">
                <button 
                    onClick={onCreateTopic} 
                    className="w-1/2 text-center py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-xs font-bold text-gray-700 transition-colors flex items-center justify-center gap-1"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                    ایجاد موضوع
                </button>
                <button 
                    onClick={onCreateTopLevelRoom} 
                    className="w-1/2 text-center py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-xs font-bold text-gray-700 transition-colors flex items-center justify-center gap-1"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                    </svg>
                    ایجاد کانال
                </button>
            </div>
        )}
      
      <nav className="flex-grow overflow-y-auto p-3">
        {isDmView ? (
            <>
                <h2 className="text-[11px] font-bold text-gray-500 uppercase px-2 mb-2">پیام‌های خصوصی</h2>
                <ul className="space-y-0.5">
                    {rooms.map(room => (
                        <li key={room.id}>
                            <button onClick={() => onSwitchRoom(room.id)} className={`w-full text-right px-2 py-2 rounded-md text-base font-medium transition-colors duration-200 flex items-center min-w-0 group ${ room.id === activeRoomId ? 'bg-gray-300 text-black' : 'text-gray-600 hover:bg-gray-200 hover:text-gray-900'}`}>
                                <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center ml-3 shrink-0 text-white font-bold text-sm">
                                    {room.name.charAt(0).toUpperCase()}
                                </div>
                                <span className="truncate">{room.name}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </>
        ) : (
            <div className="space-y-2">
                <ul className="space-y-0.5">
                    {uncategorizedChannels.map(room => renderChannelItem(room))}
                </ul>
                {topics.map(topic => (
                    <div key={topic.id}>
                         <div className="group flex flex-col mb-0.5">
                            <div 
                                className="flex items-center flex-grow min-w-0 w-full px-2 py-1.5 rounded-md text-base font-medium"
                                style={{ background: topic.backgroundColor || 'transparent', color: topic.backgroundColor ? 'white' : 'inherit', textShadow: topic.backgroundColor ? '0 1px 2px rgba(0,0,0,0.5)' : 'none' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1 text-green-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                    <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                                </svg>
                                <span className="truncate font-bold">{topic.name}</span>
                                {canManageServer && (
                                     <div className="flex items-center mr-auto opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                         <button onClick={() => onOpenEditRoom(topic)} title="ویرایش" className="p-1 text-current"><svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" /></svg></button>
                                         <button onClick={() => onDeleteRoom(topic.id)} title="حذف موضوع" className="p-1 text-current hover:text-red-300"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" /></svg></button>
                                     </div>
                                )}
                            </div>
                            {topic.imageUrl && (
                                <div className="mt-1 px-2">
                                     <img src={topic.imageUrl} alt={topic.name} className="max-w-full h-auto max-h-[90px] w-full object-cover rounded-md border border-gray-200" />
                                </div>
                            )}
                        </div>
                        <ul className="space-y-0.5 mt-1">
                           {(categorizedChannels[topic.id] || []).map(room => renderChannelItem(room))}
                        </ul>
                    </div>
                ))}
            </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;