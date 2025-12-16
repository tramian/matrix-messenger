import React from 'react';
import type { Server, BrandingSettings, UserProfile } from '../types';
import { logoBase64 } from '../assets/logo';

interface ServerSidebarProps {
  servers: Server[];
  activeServerId: string | null;
  onSwitchServer: (serverId: string | 'dms') => void;
  onCreateServer: () => void;
  onOpenDiscover: () => void;
  brandingSettings: BrandingSettings;
  currentUser: UserProfile;
  onOpenServerCustomization: () => void;
}

const ServerIcon: React.FC<{ server: Server; isActive: boolean; onClick: () => void }> = ({ server, isActive, onClick }) => {
    const activeClasses = 'rounded-2xl bg-blue-600';
    const defaultClasses = 'rounded-full group-hover:rounded-2xl bg-[#DCDDDF]';
    
    return (
        <div className="mb-2 flex items-center justify-center relative group">
            <div
              className={`absolute left-0 h-0 w-1 bg-black rounded-r-full transition-all duration-200 ${
                isActive ? 'h-10' : 'group-hover:h-5'
              }`}
            />
            <button
                onClick={onClick}
                className={`w-12 h-12 flex items-center justify-center text-white font-bold text-xl overflow-hidden transition-all duration-200 ${isActive ? activeClasses : defaultClasses}`}
                aria-label={server.name}
            >
                {server.iconUrl ? (
                    <img src={server.iconUrl} alt={server.name} className="w-full h-full object-cover" />
                ) : (
                    <span className="text-gray-800">{server.name.charAt(0).toUpperCase()}</span>
                )}
            </button>
        </div>
    );
};


const ServerSidebar: React.FC<ServerSidebarProps> = ({ servers, activeServerId, onSwitchServer, onCreateServer, onOpenDiscover, brandingSettings, currentUser, onOpenServerCustomization }) => {
    const logoSrc = brandingSettings.customLogoUrl || logoBase64;
    const addServerIcon = brandingSettings.icons?.addServer;
    const discoverIcon = brandingSettings.icons?.discover;

    return (
        <aside className="w-20 bg-[#E3E5E8] flex flex-col items-center py-3 space-y-3 shrink-0">
            <div className="flex-grow w-full overflow-y-auto">
              {servers.map(server => {
                  const isOwner = server.ownerId === currentUser.username;
                  const isManager = server.managerId === currentUser.username;
                  const canManage = isOwner || isManager || currentUser.adminLevel === 2;
                  const isActive = server.id === activeServerId;

                  const handleClick = () => {
                      if (isActive && canManage) {
                          onOpenServerCustomization();
                      } else {
                          onSwitchServer(server.id);
                      }
                  };

                  return (
                      <ServerIcon
                          key={server.id}
                          server={server}
                          isActive={isActive}
                          onClick={handleClick}
                      />
                  );
              })}
            </div>
            <div className="w-8 border-b-2 border-gray-300" />
            {currentUser.adminLevel === 2 && (
                <div className="group">
                    <button
                        onClick={onCreateServer}
                        className="w-12 h-12 flex items-center justify-center bg-[#DCDDDF] rounded-full group-hover:rounded-2xl group-hover:bg-green-600 transition-all duration-200"
                        aria-label="Create Server"
                    >
                        {addServerIcon?.url ? (
                            <img src={addServerIcon.url} alt="Create Server" style={{ height: `${addServerIcon.size}px`, width: `${addServerIcon.size}px`}} />
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        )}
                    </button>
                </div>
            )}
            <div className="group">
                <button
                    onClick={onOpenDiscover}
                    className="w-12 h-12 flex items-center justify-center bg-[#DCDDDF] rounded-full group-hover:rounded-2xl group-hover:bg-blue-600 transition-all duration-200"
                    aria-label="Discover Servers"
                >
                     {discoverIcon?.url ? (
                        <img src={discoverIcon.url} alt="Discover Servers" style={{ height: `${discoverIcon.size}px`, width: `${discoverIcon.size}px`}} />
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    )}
                </button>
            </div>
        </aside>
    );
};

export default ServerSidebar;