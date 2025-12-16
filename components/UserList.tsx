
import React, { useMemo } from 'react';
import type { UserProfile, CrownSettings, Server, UserRole } from '../types';
import CrownIcon from './CrownIcon';

interface UserListProps {
  onlineUsers: UserProfile[];
  currentUser: UserProfile;
  onViewProfile: (user: UserProfile) => void;
  crownSettings: CrownSettings;
  speakingUsers: string[];
  activeServer?: Server | null;
  allUsers: Record<string, UserProfile>;
  activeServerMembers: string[];
  onOpenAdminContextMenu: (user: UserProfile) => void;
}

const UserList: React.FC<UserListProps> = ({ 
  onlineUsers, currentUser, crownSettings, onViewProfile, speakingUsers, 
  activeServer, allUsers, activeServerMembers, onOpenAdminContextMenu
}) => {

  const calculateCredit = (user: UserProfile) => {
      const crownLevel = user.crownLevel || 1;
      const coins = user.coins || 0;
      const points = user.points || 0;
      
      // Credit is calculated based on a weighted formula to reflect user status:
      // - Crown Level (approx. 40% weight): Highly valued, representing long-term activity.
      // - Gold Coins (approx. 35% weight): Represents in-app wealth and activity.
      // - Points (approx. 25% weight): Represents social standing.
      return (crownLevel * 80) + (coins * 0.35) + (points * 12.5);
  };

  const creditSort = (a: UserProfile, b: UserProfile) => {
      const creditA = calculateCredit(a);
      const creditB = calculateCredit(b);
      if (creditA !== creditB) {
          return creditB - creditA; // Descending
      }
      return (a.displayName || a.username).localeCompare(b.displayName || b.username);
  };
  
  const {
      superAdmins,
      serverOwner,
      serverManager,
      channelManagers,
      presenters,
      moderators,
      members,
  } = useMemo(() => {
      const superAdmins = onlineUsers.filter(u => u.adminLevel === 2).sort(creditSort);
      const serverOwner = activeServer?.ownerId ? onlineUsers.find(u => u.username === activeServer.ownerId && u.adminLevel < 2) : undefined;
      const serverManager = activeServer?.managerId ? onlineUsers.find(u => u.username === activeServer.managerId) : undefined;
      const channelManagers = activeServer ? onlineUsers.filter(u => u.serverRoles?.[activeServer!.id] === 'channelManager').sort(creditSort) : [];
      const presenters = activeServer ? onlineUsers.filter(u => u.serverRoles?.[activeServer!.id] === 'presenter').sort(creditSort) : [];
  
      const specialUsernames = new Set([
          ...superAdmins.map(u => u.username),
          serverOwner?.username,
          serverManager?.username,
          ...channelManagers.map(u => u.username),
          ...presenters.map(u => u.username),
      ].filter(Boolean) as string[]);
      
      const moderators = onlineUsers.filter(u => u.adminLevel === 1 && !specialUsernames.has(u.username)).sort(creditSort);
      
      const regularUsernames = new Set([
          ...specialUsernames,
          ...moderators.map(u => u.username),
      ]);
  
      const members = onlineUsers.filter(u => !regularUsernames.has(u.username)).sort(creditSort);
      
      return { superAdmins, serverOwner, serverManager, channelManagers, presenters, moderators, members };
  }, [onlineUsers, activeServer, allUsers]);


  const onlineUsernames = useMemo(() => new Set(onlineUsers.map(u => u.username)), [onlineUsers]);

  const offlineUsers = useMemo(() => {
    if (!activeServerMembers) return [];
    return activeServerMembers
        .map(username => allUsers[username])
        .filter((user): user is UserProfile => 
            !!user && 
            !onlineUsernames.has(user.username) &&
            user.adminLevel < 2 // Do not show super admins in offline lists
        )
        .sort((a, b) => (a.displayName || a.username).localeCompare(b.displayName || b.username));
  }, [activeServerMembers, allUsers, onlineUsernames]);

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


  const UserRow: React.FC<{ user: UserProfile, isOffline?: boolean }> = ({ user, isOffline }) => {
    
    const userRole = activeServer ? user.serverRoles?.[activeServer.id] : null;
    let nameClass = 'text-gray-700 text-sm';

    if (user.adminLevel === 2) {
        nameClass = 'text-red-600 font-bold text-sm';
    } else if (user.username === activeServer?.ownerId) {
        nameClass = 'text-yellow-600 font-bold text-sm';
    } else if (user.username === activeServer?.managerId) {
        nameClass = 'server-manager-name font-bold text-sm';
    } else if (userRole === 'channelManager') {
        nameClass = 'text-green-600 font-bold text-sm';
    } else if (userRole === 'presenter') {
        nameClass = 'text-orange-500 font-bold text-sm';
    } else if (user.adminLevel === 1) {
        nameClass = 'text-red-600 font-bold text-sm';
    }
    const isSpeaking = speakingUsers.includes(user.username);
    const offlineClasses = isOffline ? 'opacity-60' : '';
    const canOpenMenu = canCurrentUserOpenContextMenu(user);


    return (
      <div
        onClick={() => onViewProfile(user)}
        onContextMenu={(e) => {
            if (canOpenMenu) {
                e.preventDefault();
                onOpenAdminContextMenu(user);
            }
        }}
        key={user.username}
        className={`w-full text-left relative group flex items-center justify-between p-2 rounded-md hover:bg-gray-200 ${offlineClasses} ${canOpenMenu ? 'cursor-context-menu' : 'cursor-pointer'}`}
      >
        <div className="flex items-center space-x-3 min-w-0">
          <div className={`w-10 h-10 shrink-0 relative rounded-full transition-transform duration-200 group-hover:scale-110`}>
              {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-500 text-lg font-bold text-white">
                      {(user.displayName || user.username).charAt(0).toUpperCase()}
                  </div>
              )}
              {!isOffline && <div className={`absolute bottom-0 right-0 w-3 h-3 ${isSpeaking ? 'bg-green-400 animate-pulse' : 'bg-green-500'} rounded-full border-2 border-[#F2F3F5]`}></div>}
          </div>
          <div className="flex flex-col min-w-0">
              <div className="flex items-center">
                 <span className={`font-semibold truncate ${nameClass}`}>
                    {user.displayName || user.username}
                 </span>
                 <div className="mr-2 shrink-0 flex items-center justify-center relative">
                     <CrownIcon level={user.crownLevel} adminLevel={user.adminLevel} settings={crownSettings} hideBadge={false} />
                 </div>
              </div>
             {user.isMuted && <span className="text-xs text-red-600 pl-[24px]">Muted</span>}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {superAdmins.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-red-600 uppercase px-2 mb-1">مالک مسنجر</h3>
          {superAdmins.map(user => <UserRow key={user.username} user={user} />)}
        </div>
      )}
      {serverOwner && (
          <div>
              <h3 className="text-xs font-bold text-yellow-500 uppercase px-2 mb-1">مالک سرور</h3>
              <UserRow user={serverOwner} />
          </div>
      )}
      {serverManager && (
          <div>
              <h3 className="text-xs font-bold uppercase px-2 mb-1 server-manager-name">مدیر سرور</h3>
              <UserRow user={serverManager} />
          </div>
      )}
      {channelManagers.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-green-600 uppercase px-2 mb-1">مدیر کانال</h3>
          {channelManagers.map(user => <UserRow key={user.username} user={user} />)}
        </div>
      )}
      {presenters.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-orange-500 uppercase px-2 mb-1">مجری</h3>
          {presenters.map(user => <UserRow key={user.username} user={user} />)}
        </div>
      )}
      {moderators.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-red-600 uppercase px-2 mb-1">مدیران</h3>
          {moderators.map(user => <UserRow key={user.username} user={user} />)}
        </div>
      )}
      {members.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase px-2 mb-1">آنلاین</h3>
          {members.map(user => <UserRow key={user.username} user={user} />)}
        </div>
      )}
      {offlineUsers.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase px-2 mb-1">آفلاین</h3>
          {offlineUsers.map(user => <UserRow key={user.username} user={user} isOffline={true} />)}
        </div>
      )}
    </div>
  );
};

export default UserList;
