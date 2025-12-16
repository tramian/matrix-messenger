import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { Message, Room, UserProfile, CrownSettings, BrandingSettings, Server, VideoStream, LiveAudioStream, SystemSettings, LevelingSettings, GoldSettings, DeletionParts, SupportTicket, PunishmentLogEntry, UserRole, PunishmentType } from './types';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Auth from './components/Auth';
import ProfileSettingsModal from './components/ProfileSettingsModal';
import AdminDashboard from './components/AdminDashboard';
import ServerSidebar from './components/ServerSidebar';
import CreateServerModal from './components/CreateServerModal';
import CreateRoomModal from './components/CreateRoomModal';
import CreateTopicModal from './components/CreateTopicModal';
import ServerSettingsModal from './components/ServerSettingsModal';
import ServerCustomizationModal from './components/ServerCustomizationModal';
import DiscoverServersModal from './components/DiscoverServersModal';
import VideoGrid from './components/VideoGrid';
import UserList from './components/UserList';
import TopMenuBar from './components/TopMenuBar';
import SystemSettingsModal from './components/SystemSettingsModal';
import UserProfileModal from './components/UserProfileModal';
import { getItem, setItem, clearStore } from './utils/audioUtils';
import EditItemModal from './components/EditItemModal';
import ServerInfoFooter from './components/ServerInfoFooter';
import FriendsListModal from './components/FriendsListModal';
import PrivateChatModal from './components/PrivateChatModal';
import UnreadMessagesModal from './components/UnreadMessagesModal';
import PasswordPromptModal from './components/PasswordPromptModal';
import QueueDisplay from './components/QueueDisplay';
import DownloadRecordingModal from './components/DownloadRecordingModal';
import RulesModal from './components/RulesModal';
import RulesPage from './components/RulesPage';
import RulesAdminPanel from './components/RulesAdminPanel';
import VerificationManagement from './components/VerificationManagement';
import GifPickerModal from './components/GifPickerModal';
import DetailedServerDeletionModal from './components/DetailedServerDeletionModal';
import CleanupManagement from './components/CleanupManagement';
import { multiAccountUsernames } from './assets/multiAccounts';
import MultiAccountManagement from './components/MultiAccountManagement';
import SupportAvatarManagementModal from './components/SupportAvatarManagementModal';
import ContactSupportModal from './components/ContactSupportModal';
import SupportTicketsModal from './components/SupportTicketsModal';
import EnlargedVideoModal from './components/EnlargedVideoModal';
import GoldGiftBanner from './components/GoldGiftBanner';
import AdminActionModal from './components/AdminActionModal';
import Installer from './components/Installer'; // Import Installer

type BackgroundRotationState = {
  lastChangeTimestamp: number;
  currentBackgroundKey: string;
};

type FriendshipData = {
    friends: string[],
    sentRequests: string[],
    receivedRequests: string[],
};

const LiveAudioStreamPlayer: React.FC<{ stream: MediaStream; isMuted: boolean; volume: number }> = ({ stream, isMuted, volume }) => {
    const audioRef = React.useRef<HTMLAudioElement>(null);
    React.useEffect(() => {
        if (audioRef.current) {
            if (audioRef.current.srcObject !== stream) {
                audioRef.current.srcObject = stream;
            }
            audioRef.current.muted = isMuted;
            audioRef.current.volume = volume / 100;
        }
    }, [stream, isMuted, volume]);

    return (
        <audio
            autoPlay
            ref={audioRef}
        />
    );
};

const LiveAudioPlayers: React.FC<{ streams: LiveAudioStream[]; localUsername: string; isMuted: boolean; volume: number }> = ({ streams, localUsername, isMuted, volume }) => {
    return (
        <div style={{ display: 'none' }}>
            {streams
                .filter(s => s.username !== localUsername)
                .map(({ username, stream }) => (
                    <LiveAudioStreamPlayer
                        key={username}
                        stream={stream}
                        isMuted={isMuted}
                        volume={volume}
                    />
                ))}
        </div>
    );
};

const UserListSidebar: React.FC<{
  onlineUsers: UserProfile[];
  currentUser: UserProfile;
  crownSettings: CrownSettings;
  activeServer?: Server | null;
  speakingUsers: string[];
  onViewProfile: (user: UserProfile) => void;
  onOpenProfileSettings: () => void;
  brandingSettings: BrandingSettings;
  isMicGloballyMuted: boolean;
  onToggleGlobalMute: () => void;
  isDeafened: boolean;
  onToggleDeafen: () => void;
  allUsers: Record<string, UserProfile>;
  activeServerMembers: string[];
  onOpenAdminContextMenu: (user: UserProfile) => void;
}> = (props) => {
    const { 
        onlineUsers, currentUser, crownSettings, activeServer, speakingUsers, 
        onViewProfile, onOpenProfileSettings, brandingSettings,
        isMicGloballyMuted, onToggleGlobalMute,
        isDeafened, onToggleDeafen, allUsers, activeServerMembers,
        onOpenAdminContextMenu
    } = props;

    if (onlineUsers.length === 0 && !activeServer) { // Hide if no users and no active server (like in DMs)
        return null;
    }
  
    const settingsIcon = brandingSettings.icons?.settings;

    return (
        <aside className="w-[300px] bg-[#F2F3F5] flex flex-col shrink-0 border-l border-gray-300">
            {activeServer && (
                <ServerInfoFooter server={activeServer} onlineCount={onlineUsers.length} />
            )}
      
            <div className="flex-grow overflow-y-auto p-3">
                <UserList 
                    onlineUsers={onlineUsers}
                    currentUser={currentUser}
                    onViewProfile={onViewProfile}
                    crownSettings={crownSettings}
                    activeServer={activeServer}
                    speakingUsers={speakingUsers}
                    allUsers={allUsers}
                    activeServerMembers={activeServerMembers}
                    onOpenAdminContextMenu={onOpenAdminContextMenu}
                />
            </div>
      
            <div className="flex items-center px-2 py-1.5 mt-auto bg-[#EBEDEF] shrink-0 border-t border-gray-300 gap-1">
                <div className="flex items-center group p-1 rounded-md hover:bg-gray-300 cursor-pointer min-w-0 flex-grow" onClick={() => onViewProfile(currentUser)}>
                    <div className="relative w-10 h-10 mr-2 shrink-0 rounded-full">
                        {currentUser.avatarUrl ? (
                            <img src={currentUser.avatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                        ) : (
                            <div className="w-full h-full rounded-full bg-blue-500 flex items-center justify-center text-lg font-bold text-white">
                                {(currentUser.displayName || currentUser.username).charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#EBEDEF]"></div>
                    </div>
                    <div className="overflow-hidden">
                        <div className="flex items-center">
                            <div className="text-sm font-semibold text-gray-900 truncate leading-tight">{currentUser.displayName || currentUser.username}</div>
                        </div>
                        <div className="text-[11px] text-gray-500 truncate leading-tight">Online</div>
                    </div>
                </div>
          
                <div className="flex items-center shrink-0">
                    <button 
                        className={`p-1.5 rounded-md hover:bg-gray-300 transition-colors relative ${isMicGloballyMuted ? 'text-red-500' : 'text-gray-700'}`} 
                        onClick={onToggleGlobalMute}
                        title={isMicGloballyMuted ? "وصل کردن میکروفون" : "قطع کردن میکروفون"}
                    >
                        <svg aria-hidden="true" role="img" width="20" height="20" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M14.99 11C14.99 12.66 13.66 14 12 14C10.34 14 9.01 12.66 9.01 11V5C9.01 3.34 10.34 2 12 2C13.66 2 14.99 3.34 14.99 5V11ZM12 16C9.07 16 7.01 13.5 7.01 11H5.01C5.01 14.5 7.53 17.33 11.01 17.85V21H13.01V17.85C16.46 17.33 19.01 14.51 19.01 11H17.01C17.01 13.5 14.92 16 12 16Z"></path>
                            {isMicGloballyMuted && <path d="M4.27 3L3 4.27L21 22.27L22.27 21L4.27 3Z" fill="currentColor"/>}
                        </svg>
                    </button>
             
                    <button 
                        className={`p-1.5 rounded-md hover:bg-gray-300 transition-colors relative ${isDeafened ? 'text-red-500' : 'text-gray-700'}`} 
                        onClick={onToggleDeafen}
                        title={isDeafened ? "وصل کردن صدا" : "قطع کردن صدا"}
                    >
                        <svg aria-hidden="true" role="img" width="20" height="20" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M12 2C6.486 2 2 6.486 2 12V20.5C2 21.328 2.672 22 3.5 22H6C6.552 22 7 21.552 7 21V15C7 14.448 6.552 14 6 14H4V12C4 7.589 7.589 4 12 4C16.411 4 20 7.589 20 12V14H18C17.448 14 17 14.448 17 15V21C17 21.552 17.448 22 18 22H20.5C21.328 22 22 21.328 22 20.5V12C22 6.486 17.514 2 12 2Z"></path>
                            {isDeafened && <path d="M4.27 3L3 4.27L21 22.27L22.27 21L4.27 3Z" fill="currentColor"/>}
                        </svg>
                    </button>
             
                    <button 
                        className="p-1.5 rounded-md hover:bg-gray-300 text-gray-700 transition-colors" 
                        onClick={onOpenProfileSettings}
                        title="تنظیمات کاربر"
                    >
                        {settingsIcon?.url ? (
                            <img 
                                src={settingsIcon.url} 
                                alt="Settings" 
                                className="object-contain animate-spin" 
                                style={{ height: `${settingsIcon.size}px`, width: `${settingsIcon.size}px`, animationDuration: '5s' }} 
                            />
                        ) : (
                            <svg
                                className="h-8 w-8 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ animationDuration: '5s' }}
                            >
                                <circle cx="12" cy="12" r="3"></circle>
                                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                            </svg>
                        )}
                    </button>
                </div>
            </div>
        </aside>
    );
};


export const App: React.FC = () => {
  // Check installation state
  const [isInstalled, setIsInstalled] = useState<boolean>(
      localStorage.getItem('matrix_app_installed') === 'true'
  );

  type GoldGiftNotification = {
    gifterUsername: string;
    receiverUsername: string;
    amount: number;
    id: number;
  };

  const [servers, setServers] = useState<Server[]>([]);
  const [activeServerId, setActiveServerId] = useState<string | null>(null);
  const [roomsByServer, setRoomsByServer] = useState<Record<string, Room[]>>({});
  const [dmRooms, setDmRooms] = useState<Room[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, Message[]>>({});
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCreateServerModalOpen, setIsCreateServerModalOpen] = useState(false);
  const [isCreateRoomModalOpen, setIsCreateRoomModalOpen] = useState(false);
  const [isCreateTopicModalOpen, setIsCreateTopicModalOpen] = useState(false);
  const [isServerSettingsModalOpen, setIsServerSettingsModalOpen] = useState(false);
  const [isServerCustomizationModalOpen, setIsServerCustomizationModalOpen] = useState(false);
  const [isDiscoverModalOpen, setIsDiscoverModalOpen] = useState(false);
  const [isSystemSettingsModalOpen, setIsSystemSettingsModalOpen] = useState(false);
  const [isUnreadMessagesModalOpen, setIsUnreadMessagesModalOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);
  const [isGifPickerOpen, setIsGifPickerOpen] = useState(false);
  const [isSupportAvatarModalOpen, setIsSupportAvatarModalOpen] = useState(false);
  const [isContactSupportModalOpen, setIsContactSupportModalOpen] = useState(false);
  const [isSupportTicketsModalOpen, setIsSupportTicketsModalOpen] = useState(false);
  const [usersInRooms, setUsersInRooms] = useState<Record<string, string[]>>({});

  const [allUsers, setAllUsers] = useState<Record<string, UserProfile>>({});
  const [onlineUsers, setOnlineUsers] = useState<UserProfile[]>([]);
  const [bannedUsers, setBannedUsers] = useState<string[]>([]);
  const [view, setView] = useState<'rules' | 'chat' | 'admin'>('rules');
  const [rulesText, setRulesText] = useState<string>('');
  const [isRulesAdminPanelOpen, setIsRulesAdminPanelOpen] = useState(false);
  const [isMicGloballyMuted, setIsMicGloballyMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isFreeMicModeActive, setIsFreeMicModeActive] = useState(false);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [crownSettings, setCrownSettings] = useState<CrownSettings>({ daysPerLevel: 3.65, crownSize: 24, crownImages: {}, superAdminCrownUrl: '', infinityBadgeUrl: '', superAdminCrownSize: 40, infinityBadgeSize: 20 });
  const [brandingSettings, setBrandingSettings] = useState<BrandingSettings>({ customLogoUrl: '', assistantLogoUrl: '', assistantLogoVersion: 0, topBarLogoUrl: '', loginLogoUrl: '', chatBackgrounds: {}, backgroundRotationInterval: 24, rulesText: '', gifs: {}, supportAvatar: {} });
  const [levelingSettings, setLevelingSettings] = useState<LevelingSettings>({
    baseXpPerMinute: 1,
    ageBonusMultiplier: 0.05,
    memberBonusMultiplier: 0.1,
    activityBonusMax: 2,
    baseXpForLevel: 100,
    nextLevelExponent: 1.5,
  });
  const [goldSettings, setGoldSettings] = useState<GoldSettings>({ coinsPerHour: 10 });
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
      autoSignIn: false, startOnStartup: false, alwaysOnTop: false, disableAutoVolume: true,
      enableAwayTimer: true, awayAfterMinutes: 3, busyOnFullScreen: true, closeAction: 'minimize',
      inputDevice: 'default', outputDevice: 'default', inputVolume: 80, outputVolume: 80,
      chatMode: 'free', pttKey: 'KeyX', pttKeySecondary: 'IntlBackslash', noiseSuppression: true, echoCancellation: true,
      micSensitivity: 5,
      allowStrangerDms: true, showOnlineStatus: true, disableAllSounds: false,
      enableOverlay: true, showFps: false, facebookConnected: false,
      autoCleanupEnabled: true,
      cleanupIntervalHours: 24,
  });
  const [serverMemberships, setServerMemberships] = useState<Record<string, string[]>>({});
  
  const [liveAudioStreams, setLiveAudioStreams] = useState<LiveAudioStream[]>([]);
  const [speakingUsers, setSpeakingUsers] = useState<string[]>([]);
  const localMicStreamRef = useRef<MediaStream | null>(null);
  const isSpeakingRef = useRef(false);
  const sessionIdRef = useRef<string | null>(null);

  const [videoStreamsByRoom, setVideoStreamsByRoom] = useState<Record<string, VideoStream[]>>({});
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const localCameraStreamRef = useRef<MediaStream | null>(null);
  const localScreenStreamRef = useRef<MediaStream | null>(null);
  const [enlargedVideoStream, setEnlargedVideoStream] = useState<VideoStream | null>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);
  const [viewingUserProfile, setViewingUserProfile] = useState<UserProfile | null>(null);
  const [currentChatBackground, setCurrentChatBackground] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<{ type: 'room' | 'topic', item: Room } | null>(null);
  const [friendships, setFriendships] = useState<FriendshipData>({ friends: [], sentRequests: [], receivedRequests: [] });
  const [isFriendsListModalOpen, setIsFriendsListModalOpen] = useState(false);
  const [privateChatTarget, setPrivateChatTarget] = useState<UserProfile | null>(null);
  const [lastReadTimestamps, setLastReadTimestamps] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [recordingToDownload, setRecordingToDownload] = useState<string | null>(null);
  const [serverForDetailedDeletion, setServerForDetailedDeletion] = useState<Server | null>(null);
  
  const [goldGiftQueue, setGoldGiftQueue] = useState<GoldGiftNotification[]>([]);
  const [currentGoldGift, setCurrentGoldGift] = useState<GoldGiftNotification | null>(null);
  const justFinishedDisplaying = useRef(false);

  const [adminActionTargetUser, setAdminActionTargetUser] = useState<UserProfile | null>(null);
  const [punishmentLog, setPunishmentLog] = useState<PunishmentLogEntry[]>([]);
  const [isInstalledCheckComplete, setIsInstalledCheckComplete] = useState(false);

  useEffect(() => {
    const installed = localStorage.getItem('matrix_app_installed') === 'true';
    setIsInstalled(installed);
    setIsInstalledCheckComplete(true);
  }, []);

  const isDmView = activeServerId === 'dms';
  const activeServer = servers.find(s => s.id === activeServerId);

  const canManageActiveServer = useMemo(() => {
    if (!currentUser || !activeServer) return false;
    const isOwner = activeServer.ownerId === currentUser.username;
    const isManager = activeServer.managerId === currentUser.username;
    const isSuperAdmin = currentUser.adminLevel === 2;
    return isOwner || isManager || isSuperAdmin;
  }, [currentUser, activeServer]);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micGainNodeRef = useRef<GainNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const speakingTimeoutRef = useRef<number | null>(null);

  const specialRulesAdminUsername = 'ZASnCyhc5SgcMeMf4xgD-1234@!@@';
  const isRulesAdmin = currentUser?.username === specialRulesAdminUsername;

    const handleOpenAdminContextMenu = (user: UserProfile) => {
        setAdminActionTargetUser(user);
    };

    const handleCloseAdminContextMenu = () => {
        setAdminActionTargetUser(null);
    };

    const handlePromoteUser = useCallback((targetUsername: string, role: UserRole) => {
        if (!activeServerId) return;
        setAllUsers(prev => {
            const targetUser = prev[targetUsername];
            if (!targetUser) return prev;
            const serverRoles = { ...(targetUser.serverRoles || {}), [activeServerId]: role };
            const updatedUser = { ...targetUser, serverRoles };
            const newState = { ...prev, [targetUsername]: updatedUser };
            localStorage.setItem('userProfiles', JSON.stringify(newState));
            alert(`کاربر "${targetUsername}" به نقش "${role === 'channelManager' ? 'مدیر کانال' : 'مجری'}" ارتقا یافت.`);
            return newState;
        });
    }, [activeServerId]);

    const handleDemoteUser = useCallback((targetUsername: string) => {
        if (!activeServerId) return;
        setAllUsers(prev => {
            const targetUser = prev[targetUsername];
            if (!targetUser) return prev;
            const serverRoles = { ...(targetUser.serverRoles || {}), [activeServerId]: null };
            const updatedUser = { ...targetUser, serverRoles };
            const newState = { ...prev, [targetUsername]: updatedUser };
            localStorage.setItem('userProfiles', JSON.stringify(newState));
            alert(`نقش کاربر "${targetUsername}" با موفقیت به کاربر معمولی تغییر یافت.`);
            return newState;
        });
    }, [activeServerId]);

    const handleApplyPunishment = useCallback((targetUsername: string, action: PunishmentType, details?: any) => {
        if (!currentUser || !activeServerId) return;

        // Implement actual punishment logic here in the future (e.g., mute, kick)
        // For now, we will just log the action.
        
        const newLogEntry: PunishmentLogEntry = {
            id: `punish-${Date.now()}`,
            targetUsername,
            adminUsername: currentUser.username,
            action,
            serverId: activeServerId,
            timestamp: Date.now(),
            details: details ? JSON.stringify(details) : undefined,
            revoked: false,
        };

        setPunishmentLog(prev => {
            const newState = [...prev, newLogEntry];
            localStorage.setItem('punishmentLog', JSON.stringify(newState));
            return newState;
        });
        alert(`Action '${action}' applied to ${targetUsername}.`);
    }, [currentUser, activeServerId]);

    const handleRevokePunishment = useCallback((logId: string) => {
        setPunishmentLog(prev => {
            const newState = prev.map(entry => 
                entry.id === logId ? { ...entry, revoked: !entry.revoked } : entry
            );
            localStorage.setItem('punishmentLog', JSON.stringify(newState));
            return newState;
        });
    }, []);

    const handleSaveSupportTicket = (data: Omit<SupportTicket, 'id' | 'timestamp' | 'read'>) => {
        const newTicket: SupportTicket = {
            ...data,
            id: `ticket-${Date.now()}`,
            timestamp: Date.now(),
            read: false,
        };
        const updatedTickets = [...supportTickets, newTicket];
        setSupportTickets(updatedTickets);
        localStorage.setItem('supportTickets', JSON.stringify(updatedTickets));
        alert('درخواست شما با موفقیت به پشتیبانی ارسال شد.');
        setIsContactSupportModalOpen(false);
    };

    const handleDeleteSupportTicket = (ticketId: string) => {
        if (window.confirm('آیا از حذف این نامه مطمئن هستید؟')) {
            const updatedTickets = supportTickets.filter(t => t.id !== ticketId);
            setSupportTickets(updatedTickets);
            localStorage.setItem('supportTickets', JSON.stringify(updatedTickets));
        }
    };

    const handleToggleTicketReadStatus = (ticketId: string) => {
        const updatedTickets = supportTickets.map(t =>
            t.id === ticketId ? { ...t, read: !t.read } : t
        );
        setSupportTickets(updatedTickets);
        localStorage.setItem('supportTickets', JSON.stringify(updatedTickets));
    };

  const handleSaveRules = (newText: string) => {
    setRulesText(newText);
    localStorage.setItem('matrixRulesText', newText);
    setIsRulesAdminPanelOpen(false);
  };

  const handleEnterMainServer = useCallback(() => {
    if (!currentUser) return;
    if (currentUser.username === specialRulesAdminUsername) {
        return;
    }
    const mainServer = servers.find(s => s.orderId === 1);
    if (!mainServer) {
        alert('سرور اصلی پیدا نشد!');
        return;
    }

    setServerMemberships(prev => {
        const members = prev[mainServer.id] || [];
        if (!members.includes(currentUser.username)) {
            const updated = { ...prev, [mainServer.id]: [...members, currentUser.username] };
            localStorage.setItem('serverMemberships', JSON.stringify(updated));
            return updated;
        }
        return prev;
    });

    setActiveServerId(mainServer.id);
    const firstRoomOfServer = roomsByServer[mainServer.id]?.find(r => !r.isTopic);
    setActiveRoomId(firstRoomOfServer?.id || null);
    setView('chat');
  }, [currentUser, servers, roomsByServer]);


  // Robustly discover and create DM rooms from the message history.
  useEffect(() => {
    if (!currentUser) return;

    const allMessageRoomIds = Object.keys(messagesByRoom);
    const discoveredDmRooms: Room[] = [];
    const existingDmRoomIds = new Set(dmRooms.map(r => r.id));

    for (const roomId of allMessageRoomIds) {
        if (roomId.startsWith('dm-') && roomId.includes(currentUser.username) && !existingDmRoomIds.has(roomId)) {
            const members = roomId.replace('dm-', '').split('-');
            const otherUsername = members.find(m => m !== currentUser.username);
            
            if (otherUsername) {
                const otherUser = allUsers[otherUsername];
                const allCurrentDmRooms = [...dmRooms, ...discoveredDmRooms];
                const maxOrderId = allCurrentDmRooms.length > 0 ? Math.max(0, ...allCurrentDmRooms.map(r => r.orderId || 0)) : 0;

                const newRoom: Room = {
                    id: roomId,
                    name: otherUser?.displayName || otherUsername,
                    type: 'dm',
                    members: members.sort(),
                    orderId: maxOrderId + 1
                };
                discoveredDmRooms.push(newRoom);
                existingDmRoomIds.add(roomId); 
            }
        }
    }

    if (discoveredDmRooms.length > 0) {
        setDmRooms(prevDmRooms => {
            const updatedDmRooms = [...prevDmRooms, ...discoveredDmRooms];
            localStorage.setItem('dmRooms', JSON.stringify(updatedDmRooms));
            return updatedDmRooms;
        });
    }
  }, [messagesByRoom, currentUser, allUsers, dmRooms]);

  useEffect(() => {
    return () => {
        if (currentChatBackground && currentChatBackground.startsWith('blob:')) {
            URL.revokeObjectURL(currentChatBackground);
        }
    };
  }, [currentChatBackground]);

  const stopMic = useCallback(() => {
    if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
    }
    if (speakingTimeoutRef.current) {
        clearTimeout(speakingTimeoutRef.current);
        speakingTimeoutRef.current = null;
    }
    if (localMicStreamRef.current) {
        localMicStreamRef.current.getTracks().forEach(track => track.stop());
        localMicStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
        audioContextRef.current = null;
    }
    analyserRef.current = null;
    micGainNodeRef.current = null;
    if (currentUser) {
        setSpeakingUsers(prev => prev.filter(u => u !== currentUser.username));
    }
    isSpeakingRef.current = false;
  }, [currentUser]);

  const stopAllLocalStreams = useCallback(() => {
    if (localCameraStreamRef.current) {
        localCameraStreamRef.current.getTracks().forEach(track => track.stop());
        localCameraStreamRef.current = null;
    }
    if (localScreenStreamRef.current) {
        localScreenStreamRef.current.getTracks().forEach(track => track.stop());
        localScreenStreamRef.current = null;
    }
    setIsCameraOn(false);
    setIsScreenSharing(false);
    setVideoStreamsByRoom({});
    stopMic();
  }, [stopMic]);

  const handleLogout = useCallback(() => {
    if (currentUser) {
        localStorage.removeItem(`active_session_${currentUser.username}`);
    }
    sessionStorage.removeItem('currentUser');
    if (currentUser) {
        setUsersInRooms(prev => {
            const newUsersInRooms = { ...prev };
            Object.keys(newUsersInRooms).forEach(roomId => {
                newUsersInRooms[roomId] = newUsersInRooms[roomId].filter(u => u !== currentUser.username);
            });
            return newUsersInRooms;
        });
    }
    setCurrentUser(null);
    setIsProfileModalOpen(false);
    stopAllLocalStreams();
    setIsFreeMicModeActive(false);
    setView('rules');
    setIsRulesAdminPanelOpen(false);
  }, [stopAllLocalStreams, currentUser]);

  const handleToggleGlobalMute = () => {
    setIsMicGloballyMuted(prev => {
        const isMuting = !prev;
        if (isMuting) {
            // When muting, always stop the mic.
            if (isFreeMicModeActive) {
                setIsFreeMicModeActive(false);
            }
        }
        // When unmuting, we don't automatically restart the mic. The user must do it manually.
        return isMuting;
    });
  };

  const handleToggleDeafen = () => {
    setIsDeafened(prev => !prev);
  };

  const handleToggleFreeMicMode = () => {
      setIsFreeMicModeActive(prev => {
          const newMode = !prev;
          if (newMode) {
              startMic();
          } else {
              // Turning OFF free mic
              stopMic();
          }
          return newMode;
      });
  };

  useEffect(() => {
    if (micGainNodeRef.current) {
        // Map 0-100 to a gain of 0-1.5 for a slight boost capability
        micGainNodeRef.current.gain.value = (systemSettings.inputVolume / 100) * 1.5;
    }
  }, [systemSettings.inputVolume]);

  const startMic = useCallback(async () => {
    if (isMicGloballyMuted || isSpeakingRef.current || !currentUser) return;
    isSpeakingRef.current = true;
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!isSpeakingRef.current) { 
            stream.getTracks().forEach(track => track.stop());
            return;
        }
        localMicStreamRef.current = stream;

        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = audioContext;
        
        const source = audioContext.createMediaStreamSource(stream);
        
        const gainNode = audioContext.createGain();
        gainNode.gain.value = (systemSettings.inputVolume / 100) * 1.5;
        micGainNodeRef.current = gainNode;
        
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.5;
        analyserRef.current = analyser;

        const destination = audioContext.createMediaStreamDestination();

        source.connect(gainNode);
        gainNode.connect(analyser);
        gainNode.connect(destination);

        const controlledStream = destination.stream;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const checkVolume = () => {
            if (!analyserRef.current || !currentUser) {
                if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
                return;
            }

            analyserRef.current.getByteFrequencyData(dataArray);
            const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
            const volume = (average / 128.0) * 100;

            const sensitivity = systemSettings.micSensitivity || 5;

            setSpeakingUsers(prevSpeakingUsers => {
                const isSpeakingNow = prevSpeakingUsers.includes(currentUser.username);

                if (volume > sensitivity) {
                    if (speakingTimeoutRef.current) {
                        clearTimeout(speakingTimeoutRef.current);
                        speakingTimeoutRef.current = null;
                    }
                    if (!isSpeakingNow) {
                        return [...prevSpeakingUsers, currentUser.username];
                    }
                } else {
                    if (isSpeakingNow && !speakingTimeoutRef.current) {
                        speakingTimeoutRef.current = window.setTimeout(() => {
                            setSpeakingUsers(current => current.filter(u => u !== currentUser.username));
                            speakingTimeoutRef.current = null;
                        }, 300);
                    }
                }
                return prevSpeakingUsers;
            });

            animationFrameRef.current = requestAnimationFrame(checkVolume);
        };
        animationFrameRef.current = requestAnimationFrame(checkVolume);
        
        setLiveAudioStreams(prev => [...prev.filter(s => s.username !== currentUser.username), { username: currentUser.username, stream: controlledStream }]);
    } catch (err) {
        console.warn("Microphone permission denied.", err);
        alert("امکان دسترسی به میکروفون وجود ندارد.");
        isSpeakingRef.current = false;
        setIsFreeMicModeActive(false); 
    }
  }, [currentUser, isMicGloballyMuted, systemSettings.micSensitivity, systemSettings.inputVolume]);

  const handleUpdateBrandingSettings = useCallback((newSettingsPart: Partial<BrandingSettings>) => {
    setBrandingSettings(prev => {
        const updatedSettings = { ...prev, ...newSettingsPart };
        try {
            const settingsToStore = { ...updatedSettings };
            if (settingsToStore.chatBackgrounds) {
                 const newChatBackgrounds: Record<string, boolean> = {};
                 for (const key in settingsToStore.chatBackgrounds) {
                     newChatBackgrounds[key] = true;
                 }
                 settingsToStore.chatBackgrounds = newChatBackgrounds;
            }
            localStorage.setItem('brandingSettings', JSON.stringify(settingsToStore));
        } catch (e) {
            console.error("Failed to save branding settings to localStorage", e);
            alert("خطا در ذخیره تنظیمات برندینگ.");
        }
        return updatedSettings;
    });
  }, []);

  useEffect(() => {
    const ROTATION_STATE_KEY = 'chatBackgroundRotationState';
    let isMounted = true;

    const updateBackground = async () => {
        const backgrounds = brandingSettings.chatBackgrounds || {};
        const availableKeys = Object.keys(backgrounds).filter(key => backgrounds[key]);

        if (availableKeys.length === 0) {
            if (isMounted) setCurrentChatBackground(null);
            return;
        }
        
        const rotationState: BackgroundRotationState | null = JSON.parse(localStorage.getItem(ROTATION_STATE_KEY) || 'null');
        const intervalHours = brandingSettings.backgroundRotationInterval || 24;
        const intervalMillis = intervalHours * 60 * 60 * 1000;
        const now = Date.now();
        
        let keyToLoad: string | null = null;
        const needsChange = !rotationState || (now - rotationState.lastChangeTimestamp > intervalMillis);

        if (needsChange) {
            const currentKey = rotationState?.currentBackgroundKey;
            let possibleKeys = availableKeys;
            if (currentKey && possibleKeys.length > 1) {
                possibleKeys = availableKeys.filter(k => k !== currentKey);
            }
            keyToLoad = possibleKeys[Math.floor(Math.random() * possibleKeys.length)];

            const newState: BackgroundRotationState = { lastChangeTimestamp: now, currentBackgroundKey: keyToLoad };
            localStorage.setItem(ROTATION_STATE_KEY, JSON.stringify(newState));

        } else if (rotationState && availableKeys.includes(rotationState.currentBackgroundKey)) {
            keyToLoad = rotationState.currentBackgroundKey;
        } else if (availableKeys.length > 0) { // state is invalid or points to a deleted background
            keyToLoad = availableKeys[0]; // fallback to the first available one
            const newState: BackgroundRotationState = { lastChangeTimestamp: now, currentBackgroundKey: keyToLoad };
            localStorage.setItem(ROTATION_STATE_KEY, JSON.stringify(newState));
        }

        if (keyToLoad) {
            try {
                const blob = await getItem(`chatBackground-${keyToLoad}`);
                if (blob && isMounted) {
                    const newUrl = URL.createObjectURL(blob);
                    setCurrentChatBackground(newUrl);
                } else if (!blob) {
                    const { [keyToLoad]: _, ...rest } = backgrounds;
                    handleUpdateBrandingSettings({ chatBackgrounds: rest });
                }
            } catch (e) { console.error("Failed to load background from IndexedDB", e); }
        }
    };

    updateBackground();
    const checkInterval = setInterval(updateBackground, 10 * 60 * 1000); 

    return () => {
        isMounted = false;
        clearInterval(checkInterval);
    };

  }, [brandingSettings.chatBackgrounds, brandingSettings.backgroundRotationInterval, handleUpdateBrandingSettings]);

  // Load initial data from localStorage
  useEffect(() => {
    if (!isInstalled) return;

    const storedTickets = localStorage.getItem('supportTickets');
    if (storedTickets) {
        try {
            setSupportTickets(JSON.parse(storedTickets));
        } catch (e) { console.error("Failed to parse support tickets", e); }
    }
    
    const storedPunishmentLog = localStorage.getItem('punishmentLog');
    if (storedPunishmentLog) {
        try {
            setPunishmentLog(JSON.parse(storedPunishmentLog));
        } catch (e) { console.error("Failed to parse punishment log", e); }
    }

    const storedRules = localStorage.getItem('matrixRulesText');
    if (storedRules) {
        setRulesText(storedRules);
    }
    const storedSettings = localStorage.getItem('crownSettings');
    if (storedSettings) {
      try {
        const parsedSettings: Partial<CrownSettings> = JSON.parse(storedSettings);
        setCrownSettings(prev => ({ ...prev, ...parsedSettings }));
      } catch(e) { console.error("Failed to parse crown settings", e); }
    }
    const storedBranding = localStorage.getItem('brandingSettings');
    if (storedBranding) {
      try {
        const parsed = JSON.parse(storedBranding);
        let needsResave = false;

        if ((parsed as any).settingsIconUrl && (!parsed.icons || !parsed.icons.settings)) {
            if (!parsed.icons) parsed.icons = {};
            parsed.icons.settings = { url: (parsed as any).settingsIconUrl, size: 20 };
            delete (parsed as any).settingsIconUrl;
            needsResave = true;
        }

        if (parsed.icons) {
            const newIcons = { ...parsed.icons };
            let iconsNeedMigration = false;
            for (const key in newIcons) {
                if (typeof newIcons[key] === 'string') {
                    iconsNeedMigration = true;
                    let defaultSize = 24;
                    if (['goldCoin', 'friends', 'mail', 'settings'].includes(key)) {
                        defaultSize = 20;
                    }
                    newIcons[key] = { url: newIcons[key], size: defaultSize };
                }
            }
            if (iconsNeedMigration) {
                parsed.icons = newIcons;
                needsResave = true;
            }
        }
        
        if (needsResave) {
            localStorage.setItem('brandingSettings', JSON.stringify(parsed));
        }

        setBrandingSettings(prev => ({ ...prev, ...parsed}));
      } catch(e) { console.error("Failed to parse branding settings", e); }
    }
    const storedSystemSettings = localStorage.getItem('systemSettings');
    if (storedSystemSettings) {
        try {
            const parsed = JSON.parse(storedSystemSettings);
            if (parsed.pttKey === 'x') {
                parsed.pttKey = 'KeyX';
            }
            setSystemSettings(prev => ({ ...prev, ...parsed }));
        } catch(e) { console.error("Failed to parse system settings", e); }
    }
    const storedDmRooms = localStorage.getItem('dmRooms');
    if (storedDmRooms) setDmRooms(JSON.parse(storedDmRooms));

    localStorage.removeItem('categoriesByServer'); // Clean up old data

    const storedMessages = localStorage.getItem('messagesByRoom');
    if (storedMessages) setMessagesByRoom(JSON.parse(storedMessages));
    
    const storedLevelingSettings = localStorage.getItem('levelingSettings');
    if (storedLevelingSettings) {
        try {
            setLevelingSettings(prev => ({ ...prev, ...JSON.parse(storedLevelingSettings) }));
        } catch (e) { console.error("Failed to parse leveling settings", e); }
    }
    const storedGoldSettings = localStorage.getItem('goldSettings');
    if (storedGoldSettings) {
        try {
            setGoldSettings(prev => ({...prev, ...JSON.parse(storedGoldSettings)}));
        } catch (e) { console.error("Failed to parse gold settings", e); }
    }
  
    // This effect runs once on component mount to clean up old data.
    try {
      const storedMessagesForCleanup = localStorage.getItem('messagesByRoom');
      if (storedMessagesForCleanup) {
        const messagesByRoomData: Record<string, Message[]> = JSON.parse(storedMessagesForCleanup);
        const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;
        let wasModified = false;

        for (const roomId in messagesByRoomData) {
          messagesByRoomData[roomId] = messagesByRoomData[roomId].map(msg => {
            if ((msg.imageData || msg.audioData) && msg.timestamp && msg.timestamp < twentyFourHoursAgo) {
              wasModified = true;
              const { imageData, audioData, ...rest } = msg;
              let expiredType = '';
              if (imageData) expiredType = '[تصویر منقضی شده]';
              else if (audioData) expiredType = '[موزیک منقضی شده]';

              const newText = [rest.text, expiredType].filter(Boolean).join('\n');
              return { ...rest, text: newText };
            }
            return msg;
          });
        }

        if (wasModified) {
          localStorage.setItem('messagesByRoom', JSON.stringify(messagesByRoomData));
          setMessagesByRoom(messagesByRoomData); // Update state to reflect cleanup
        }
      }
    } catch (error) {
      console.error("Failed to clean up expired media:", error);
    }

     const loggedInUser = sessionStorage.getItem('currentUser');
    if (loggedInUser) {
        try {
            const user = JSON.parse(loggedInUser) as UserProfile;
            setCurrentUser(user);
            sessionIdRef.current = localStorage.getItem(`active_session_${user.username}`);
        } catch (e) {
            sessionStorage.removeItem('currentUser');
        }
    } else {
        setView('rules');
    }
  }, [isInstalled]);

  useEffect(() => {
    if (!isInstalled) return;

    const storedBannedUsers = JSON.parse(localStorage.getItem('bannedUsers') || '[]');
    setBannedUsers(storedBannedUsers);
    
    let storedUsers: Record<string, UserProfile> = JSON.parse(localStorage.getItem('userProfiles') || '{}');
    
    let usersModified = false;

    // Delete dummy accounts if they exist from a previous version
    const dummyUsernames = ['dummy1', 'CoolCat', 'dummy2', 'JS_Wizard'];
    dummyUsernames.forEach(username => {
        if (storedUsers[username]) {
            delete storedUsers[username];
            usersModified = true;
        }
    });

    const femaleMultiAccountUsernames = new Set([
        'elham', 'elnaz', 'mona', 'sahar', 'Samira', 'sanaz', 'sara', 'solmaz', 'soodabeh', 'laleh'
    ]);

    const today = new Date().toISOString().split('T')[0];
    multiAccountUsernames.forEach((username, index) => {
        const randomAge = (Math.floor(Math.random() * 21) + 20).toString(); // Age between 20 and 40
        const gender = femaleMultiAccountUsernames.has(username) ? 'Female' : 'Male';

        if (!storedUsers[username]) {
            usersModified = true;
            storedUsers[username] = {
                username,
                crownLevel: 1,
                lastActivityDate: today,
                consecutiveDays: 1,
                adminLevel: 0,
                isMuted: false,
                isMulti: true,
                forceOnline: index < 3, // First 3 online, rest offline
                totalOnlineTime: 0,
                coins: 0,
                gender,
                age: randomAge,
                points: 0,
                pointsGivenBy: [],
            };
        } else {
            const user = storedUsers[username];
            let needsUpdate = false;
            
            if (user.isMulti !== true) { user.isMulti = true; needsUpdate = true; }
            if (typeof user.forceOnline === 'undefined') { user.forceOnline = index < 3; needsUpdate = true; }
            
            if (user.gender !== gender) { user.gender = gender; needsUpdate = true; }
            
            if (typeof user.points === 'undefined') { user.points = 0; needsUpdate = true; }
            if (typeof user.pointsGivenBy === 'undefined') { user.pointsGivenBy = []; needsUpdate = true; }

            // Always update age to a new random value for multi accounts
            user.age = randomAge;
            needsUpdate = true;
            
            if (needsUpdate) {
                usersModified = true;
            }
        }
    });

    if (usersModified) {
        localStorage.setItem('userProfiles', JSON.stringify(storedUsers));
    }
    
    setAllUsers(storedUsers);
  }, [isInstalled]);

    useEffect(() => {
        if (currentUser) {
            const storedFriendships = localStorage.getItem(`friendships_${currentUser.username}`);
            if (storedFriendships) {
                try {
                    setFriendships(JSON.parse(storedFriendships));
                } catch(e) { console.error("Failed to parse friendships", e); }
            } else {
                setFriendships({ friends: [], sentRequests: [], receivedRequests: [] });
            }

            const storedLastRead = localStorage.getItem(`lastReadTimestamps_${currentUser.username}`);
             if (storedLastRead) {
                try {
                    setLastReadTimestamps(JSON.parse(storedLastRead));
                } catch (e) { console.error("Failed to parse last read timestamps", e); }
            }
        }
    }, [currentUser]);

  // Server Experience and Leveling System
  useEffect(() => {
    if (!isInstalled) return;
    const levelInterval = setInterval(() => {
        setServers(currentServers => {
            if (!currentServers || currentServers.length === 0) {
                return currentServers;
            }

            let hasChanges = false;
            const updatedServers = currentServers.map(server => {
                if (server.level >= 100) return server;

                const ageInDays = (new Date().getTime() - new Date(server.creationDate).getTime()) / (1000 * 60 * 60 * 24);
                const memberCount = serverMemberships[server.id]?.length || 1;

                const { baseXpPerMinute, ageBonusMultiplier, memberBonusMultiplier, activityBonusMax, baseXpForLevel, nextLevelExponent } = levelingSettings;

                const ageBonus = ageInDays * ageBonusMultiplier;
                const memberBonus = memberCount * memberBonusMultiplier;
                const activityBonus = Math.random() * activityBonusMax;
                const xpGain = baseXpPerMinute + ageBonus + memberBonus + activityBonus;

                let newExperience = server.experience + xpGain;
                let newLevel = server.level;
                let xpForNextLevel = Math.floor(baseXpForLevel * Math.pow(newLevel, nextLevelExponent));

                if (newExperience >= xpForNextLevel && newLevel < 100) {
                    newLevel++;
                    newExperience -= xpForNextLevel;
                }

                if (server.experience.toFixed(2) !== newExperience.toFixed(2) || server.level !== newLevel) {
                    hasChanges = true;
                }

                return { ...server, experience: newExperience, level: newLevel };
            });

            if (hasChanges) {
                localStorage.setItem('servers', JSON.stringify(updatedServers));
                return updatedServers;
            }

            return currentServers;
        });
    }, 60000); // Every minute

    return () => clearInterval(levelInterval);
  }, [isInstalled, serverMemberships, levelingSettings]);


  // Sync messages with localStorage for real-time multi-tab experience
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'messagesByRoom' && e.newValue) {
            setMessagesByRoom(JSON.parse(e.newValue));
        }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Session management
  useEffect(() => {
    if (!currentUser) return;

    const handleStorageChange = (event: StorageEvent) => {
        if (
            event.key === `active_session_${currentUser.username}` &&
            event.newValue &&
            event.newValue !== sessionIdRef.current
        ) {
            alert('شما از یک دستگاه دیگر وارد شده‌اید و از این جلسه خارج شدید.');
            handleLogout();
        }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
    };
  }, [currentUser, handleLogout]);

  // Time and coin tracking
  useEffect(() => {
    if (!currentUser?.username) return;

    const intervalId = setInterval(() => {
      setAllUsers(prevAllUsers => {
        const userToUpdate = prevAllUsers[currentUser.username];
        if (!userToUpdate) return prevAllUsers;

        const INTERVAL_SECONDS = 10;
        const newTotalOnlineTime = (userToUpdate.totalOnlineTime || 0) + INTERVAL_SECONDS;

        const coinsEarnedThisInterval = (goldSettings.coinsPerHour / 3600) * INTERVAL_SECONDS;
        const newCoins = (userToUpdate.coins || 0) + coinsEarnedThisInterval;

        const updatedProfile: UserProfile = {
          ...userToUpdate,
          totalOnlineTime: newTotalOnlineTime,
          coins: newCoins,
        };

        const newAllUsers = { ...prevAllUsers, [currentUser.username]: updatedProfile };
        
        setCurrentUser(updatedProfile); 
        
        localStorage.setItem('userProfiles', JSON.stringify(newAllUsers));
        sessionStorage.setItem('currentUser', JSON.stringify(updatedProfile));
        
        return newAllUsers;
      });
    }, 10000); 

    return () => clearInterval(intervalId);
  }, [currentUser?.username, goldSettings]);
  
  // This effect simulates users being in various channels for a lively UI.
  useEffect(() => {
    const newUsersInRooms: Record<string, string[]> = {};
    const serverRooms = activeServerId ? roomsByServer[activeServerId] || [] : [];
    const channelRooms = serverRooms.filter(r => r.type === 'channel' && !r.isTopic);

    // If no server or channels, clear the list (except for current user if in a room)
    if (!activeServerId || channelRooms.length === 0) {
        if (currentUser && activeRoomId) {
             newUsersInRooms[activeRoomId] = [currentUser.username];
        }
        setUsersInRooms(newUsersInRooms);
        return;
    }

    // Filter out multi-accounts and the server owner from automatic distribution
    const otherOnlineUsersToDistribute = onlineUsers.filter(u => 
        u.username !== currentUser?.username && 
        !u.isMulti &&
        u.username !== activeServer?.ownerId &&
        u.username !== activeServer?.managerId
    );

    // Distribute other online, non-multi users across available channels
    otherOnlineUsersToDistribute.forEach((user) => {
        let hash = 0;
        for (let i = 0; i < user.username.length; i++) {
            hash = user.username.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        const roomIndex = Math.abs(hash) % channelRooms.length;
        const roomId = channelRooms[roomIndex].id;
        
        if (!newUsersInRooms[roomId]) {
            newUsersInRooms[roomId] = [];
        }
        newUsersInRooms[roomId].push(user.username);
    });

    // Ensure the current user is in their active room
    if (currentUser && activeRoomId && !isDmView) {
        if (!newUsersInRooms[activeRoomId]) {
            newUsersInRooms[activeRoomId] = [];
        }
        if (!newUsersInRooms[activeRoomId].includes(currentUser.username)) {
            newUsersInRooms[activeRoomId].unshift(currentUser.username);
        }
    }
    setUsersInRooms(newUsersInRooms);
  }, [onlineUsers, activeServerId, activeServer?.ownerId, activeServer?.managerId, roomsByServer, currentUser, activeRoomId, isDmView]);


  const handleJoinQueue = useCallback(() => {
    if (!activeRoomId || !currentUser || !activeServerId || isDmView) return;

    setRoomsByServer(prev => {
        const rooms = prev[activeServerId] || [];
        const updatedRooms = rooms.map(room => {
            if (room.id === activeRoomId) {
                const queue = room.voiceQueue || [];
                if (!queue.includes(currentUser.username)) {
                    return { ...room, voiceQueue: [...queue, currentUser.username] };
                }
            }
            return room;
        });
        const newState = { ...prev, [activeServerId]: updatedRooms };
        localStorage.setItem('roomsByServer', JSON.stringify(newState));
        return newState;
    });
  }, [activeRoomId, currentUser, activeServerId, isDmView]);

  const handleLeaveQueue = useCallback(() => {
    if (!activeRoomId || !currentUser || !activeServerId || isDmView) return;

    setRoomsByServer(prev => {
        const rooms = prev[activeServerId] || [];
        const updatedRooms = rooms.map(room => {
            if (room.id === activeRoomId) {
                const queue = room.voiceQueue || [];
                const newQueue = queue.filter(username => username !== currentUser.username);
                let newCurrentSpeaker = room.currentSpeaker;
                if(room.currentSpeaker?.username === currentUser.username) {
                    newCurrentSpeaker = undefined;
                    stopMic();
                }
                return { ...room, voiceQueue: newQueue, currentSpeaker: newCurrentSpeaker };
            }
            return room;
        });
        const newState = { ...prev, [activeServerId]: updatedRooms };
        localStorage.setItem('roomsByServer', JSON.stringify(newState));
        return newState;
    });
  }, [activeRoomId, currentUser, activeServerId, isDmView, stopMic]);
  const handleViewProfile = (user: UserProfile) => {
    setViewingUserProfile(user);
  };

  const handleUpdateCrownSettings = (newSettings: CrownSettings) => {
    setCrownSettings(newSettings);
    localStorage.setItem('crownSettings', JSON.stringify(newSettings));
  };

  const handleUpdateSystemSettings = (newSettings: SystemSettings) => {
      setSystemSettings(newSettings);
      localStorage.setItem('systemSettings', JSON.stringify(newSettings));
      setIsSystemSettingsModalOpen(false);
  };
  
  const handlePartialUpdateSystemSettings = (newSettingsPart: Partial<SystemSettings>) => {
    setSystemSettings(prev => {
        const newSettings = {...prev, ...newSettingsPart};
        localStorage.setItem('systemSettings', JSON.stringify(newSettings));
        return newSettings;
    });
  };

  const updateAllUsers = useCallback((updatedUsers: Record<string, UserProfile>, persist = true) => {
    setAllUsers(updatedUsers);
    if (persist) {
      localStorage.setItem('userProfiles', JSON.stringify(updatedUsers));
    }
    if (currentUser && updatedUsers[currentUser.username]) {
        const updatedCurrentUser = updatedUsers[currentUser.username];
        setCurrentUser(updatedCurrentUser);
        sessionStorage.setItem('currentUser', JSON.stringify(updatedCurrentUser));
    }
  }, [currentUser]);

  const handleUpdateLevelingSettings = (settings: LevelingSettings) => {
    setLevelingSettings(settings);
    localStorage.setItem('levelingSettings', JSON.stringify(settings));
  };

  const handleUpdateServers = (updatedServers: Server[]) => {
      setServers(updatedServers);
      localStorage.setItem('servers', JSON.stringify(updatedServers));
  };

  const handleUpdateGoldSettings = (settings: GoldSettings) => {
    setGoldSettings(settings);
    localStorage.setItem('goldSettings', JSON.stringify(settings));
  };

  const handleSetUserCoins = (username: string, amount: number) => {
      if (currentUser?.adminLevel !== 2) return;
      const userToUpdate = allUsers[username];
      if (userToUpdate && userToUpdate.adminLevel < 2) {
          const updatedProfile = { ...userToUpdate, coins: amount };
          updateAllUsers({ ...allUsers, [username]: updatedProfile });
      }
  };

  const handleResetAllCoins = () => {
      if (currentUser?.adminLevel !== 2) return;
      const updatedUsers = { ...allUsers };
      Object.keys(updatedUsers).forEach(username => {
          if (updatedUsers[username].adminLevel < 2) {
              updatedUsers[username] = { ...updatedUsers[username], coins: 0 };
          }
      });
      updateAllUsers(updatedUsers);
  };
  
  const handleManualCleanup = useCallback(async () => {
    if (window.confirm("آیا مطمئن هستید؟ این عمل تمام فایل‌های آپلود شده (عکس، گیف، موزیک، بگراند) را برای همیشه حذف می‌کند و قابل بازگشت نیست.")) {
        try {
            await clearStore('BrandingAssets');
            // Reset state to avoid broken links
            handleUpdateBrandingSettings({
                chatBackgrounds: {},
                gifs: {},
            });
            alert("تمام فایل‌های ذخیره شده با موفقیت پاک شدند. برنامه مجددا بارگذاری می‌شود.");
            window.location.reload();
        } catch (error) {
            console.error("Failed to perform manual cleanup:", error);
            alert("خطا در هنگام پاک‌سازی داده‌ها.");
        }
    }
  }, [handleUpdateBrandingSettings]);

  const updateFriendships = useCallback((updater: (current: FriendshipData) => FriendshipData) => {
    if (!currentUser) return;
    setFriendships(prev => {
        const newState = updater(prev);
        localStorage.setItem(`friendships_${currentUser.username}`, JSON.stringify(newState));
        return newState;
    });
  }, [currentUser]);

  const handleSendFriendRequest = useCallback((username: string) => {
    updateFriendships(prev => ({ ...prev, sentRequests: [...new Set([...prev.sentRequests, username])] }));
    const otherUserFriendships: FriendshipData = JSON.parse(localStorage.getItem(`friendships_${username}`) || '{"friends":[], "sentRequests":[], "receivedRequests":[]}');
    otherUserFriendships.receivedRequests = [...new Set([...otherUserFriendships.receivedRequests, currentUser!.username])];
    localStorage.setItem(`friendships_${username}`, JSON.stringify(otherUserFriendships));
    setViewingUserProfile(null);
  }, [currentUser, updateFriendships]);

  const handleCancelFriendRequest = useCallback((username: string) => {
    updateFriendships(prev => ({ ...prev, sentRequests: prev.sentRequests.filter(u => u !== username) }));
    const otherUserFriendships: FriendshipData = JSON.parse(localStorage.getItem(`friendships_${username}`) || '{"friends":[], "sentRequests":[], "receivedRequests":[]}');
    otherUserFriendships.receivedRequests = otherUserFriendships.receivedRequests.filter(u => u !== currentUser!.username);
    localStorage.setItem(`friendships_${username}`, JSON.stringify(otherUserFriendships));
  }, [currentUser, updateFriendships]);

  const handleAcceptFriendRequest = useCallback((username: string) => {
    updateFriendships(prev => ({
        ...prev,
        friends: [...new Set([...prev.friends, username])],
        receivedRequests: prev.receivedRequests.filter(u => u !== username)
    }));
    const otherUserFriendships: FriendshipData = JSON.parse(localStorage.getItem(`friendships_${username}`) || '{"friends":[], "sentRequests":[], "receivedRequests":[]}');
    otherUserFriendships.friends = [...new Set([...otherUserFriendships.friends, currentUser!.username])];
    otherUserFriendships.sentRequests = otherUserFriendships.sentRequests.filter(u => u !== currentUser!.username);
    localStorage.setItem(`friendships_${username}`, JSON.stringify(otherUserFriendships));
  }, [currentUser, updateFriendships]);

  const handleRejectFriendRequest = useCallback((username: string) => {
    updateFriendships(prev => ({ ...prev, receivedRequests: prev.receivedRequests.filter(u => u !== username) }));
    const otherUserFriendships: FriendshipData = JSON.parse(localStorage.getItem(`friendships_${username}`) || '{"friends":[], "sentRequests":[], "receivedRequests":[]}');
    otherUserFriendships.sentRequests = otherUserFriendships.sentRequests.filter(u => u !== currentUser!.username);
    localStorage.setItem(`friendships_${username}`, JSON.stringify(otherUserFriendships));
  }, [currentUser, updateFriendships]);

  const handleRemoveFriend = useCallback((username: string) => {
    if (window.confirm(`آیا مطمئن هستید که می‌خواهید ${username} را از لیست دوستان خود حذف کنید؟`)) {
        updateFriendships(prev => ({ ...prev, friends: prev.friends.filter(u => u !== username) }));
        const otherUserFriendships: FriendshipData = JSON.parse(localStorage.getItem(`friendships_${username}`) || '{"friends":[], "sentRequests":[], "receivedRequests":[]}');
        otherUserFriendships.friends = otherUserFriendships.friends.filter(u => u !== currentUser!.username);
        localStorage.setItem(`friendships_${username}`, JSON.stringify(otherUserFriendships));
    }
  }, [currentUser, updateFriendships]);

  const handleStartPrivateChat = useCallback((user: UserProfile) => {
    if (!currentUser) return;
    const members = [currentUser.username, user.username].sort();
    const dmRoomId = `dm-${members.join('-')}`;

    setDmRooms(prevDmRooms => {
        const existingRoom = prevDmRooms.find(r => r.id === dmRoomId);
        if (!existingRoom) {
            const maxOrderId = prevDmRooms.length > 0 ? Math.max(...prevDmRooms.map(r => r.orderId || 0)) : 0;
            const newRoom: Room = { 
                id: dmRoomId, 
                name: user.displayName || user.username, 
                type: 'dm', 
                members: members, 
                orderId: maxOrderId + 1 
            };
            const updatedDmRooms = [...prevDmRooms, newRoom];
            localStorage.setItem('dmRooms', JSON.stringify(updatedDmRooms));
            return updatedDmRooms;
        }
        return prevDmRooms;
    });

    setLastReadTimestamps(prev => {
        const newTimestamps = { ...prev, [dmRoomId]: Date.now() };
        localStorage.setItem(`lastReadTimestamps_${currentUser.username}`, JSON.stringify(newTimestamps));
        return newTimestamps;
    });
    
    setPrivateChatTarget(user);
    setViewingUserProfile(null);
    setIsFriendsListModalOpen(false);
  }, [currentUser]);
  
  const handleGiftCoins = useCallback((toUsername: string, amount: number) => {
    if (!currentUser) return;

    if (amount <= 0 || !Number.isInteger(amount)) {
        alert("مقدار نامعتبر است.");
        return;
    }

    if ((currentUser.coins || 0) < amount) {
        alert("طلای شما برای اهدا کافی نیست.");
        return;
    }
    
    setAllUsers(prevAllUsers => {
        const fromUser = prevAllUsers[currentUser.username];
        const toUser = prevAllUsers[toUsername];

        if (!fromUser || !toUser) {
            alert("کاربر یافت نشد.");
            return prevAllUsers;
        }

        const updatedFromUser: UserProfile = { ...fromUser, coins: (fromUser.coins || 0) - amount };
        const updatedToUser: UserProfile = { ...toUser, coins: (toUser.coins || 0) + amount };
        
        const newAllUsers = { ...prevAllUsers, [currentUser.username]: updatedFromUser, [toUsername]: updatedToUser };

        localStorage.setItem('userProfiles', JSON.stringify(newAllUsers));

        setCurrentUser(updatedFromUser);
        sessionStorage.setItem('currentUser', JSON.stringify(updatedFromUser));

        if (viewingUserProfile?.username === toUsername) {
            setViewingUserProfile(updatedToUser);
        }
        
        return newAllUsers;
    });
    
    const newNotification: GoldGiftNotification = {
        gifterUsername: currentUser.username,
        receiverUsername: toUsername,
        amount,
        id: Date.now()
    };
    setGoldGiftQueue(prev => [...prev, newNotification]);

}, [currentUser, allUsers, viewingUserProfile]);

  useEffect(() => {
    // This effect handles hiding the current notification after its display duration.
    if (currentGoldGift) {
        const hideTimer = setTimeout(() => {
            setCurrentGoldGift(null);
            justFinishedDisplaying.current = true; // Set flag to indicate a delay is needed before the next one.
        }, 10000); // Display for 10 seconds.

        return () => clearTimeout(hideTimer);
    }
    
    // This part handles showing the next notification from the queue.
    if (goldGiftQueue.length > 0) {
        // Determine delay: 0 for the first notification, 3s for subsequent ones.
        const delay = justFinishedDisplaying.current ? 3000 : 0;

        const showTimer = setTimeout(() => {
            const [nextNotification, ...rest] = goldGiftQueue;
            setGoldGiftQueue(rest);
            setCurrentGoldGift(nextNotification);
            justFinishedDisplaying.current = false; // Reset flag after starting to show.
        }, delay);

        return () => clearTimeout(showTimer);
    }
  }, [goldGiftQueue, currentGoldGift]);

  const getFriendshipStatus = (username: string) => {
    if (currentUser?.username === username) return 'self';
    if (friendships.friends.includes(username)) return 'friends';
    if (friendships.sentRequests.includes(username)) return 'pending_sent';
    if (friendships.receivedRequests.includes(username)) return 'pending_received';
    return 'not_friends';
  };

  const handleLogin = (user: { username: string; sessionId: string }) => {
    sessionIdRef.current = user.sessionId;
    localStorage.setItem(`active_session_${user.username}`, user.sessionId);
    const today = new Date().toISOString().split('T')[0];
    const userProfiles: Record<string, UserProfile> = JSON.parse(localStorage.getItem('userProfiles') || '{}');
    let profile: UserProfile = userProfiles[user.username];
    const isNewUser = !profile;

    if (isNewUser) {
        profile = { username: user.username, crownLevel: 1, lastActivityDate: today, consecutiveDays: 1, adminLevel: 0, isMuted: false, totalOnlineTime: 0, coins: 0, points: 0, pointsGivenBy: [] };
    } else {
        profile.totalOnlineTime = profile.totalOnlineTime || 0;
        profile.coins = profile.coins || 0;
        profile.points = profile.points || 0;
        profile.pointsGivenBy = profile.pointsGivenBy || [];
    }

    if (user.username === '𝓂o𝒽𝒶𝓂𝓂𝒶𝒹@𝓂𝒶𝓉𝓇𝒾𝓍') {
        profile.adminLevel = 2;
        profile.coins = 100000000;
        profile.points = 100000000;
        profile.crownLevel = 500;
    } else if (user.username === specialRulesAdminUsername) {
        profile.adminLevel = 2;
    } else {
        if (profile.adminLevel === undefined) {
             profile.adminLevel = 0;
        }
    }
    
    if (profile.lastActivityDate !== today) {
        const lastDate = new Date(profile.lastActivityDate);
        const todayDate = new Date(today);
        const diffTime = todayDate.getTime() - lastDate.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            profile.consecutiveDays = (profile.consecutiveDays || 1) + 1;
        } else {
            profile.consecutiveDays = 1; 
        }
        profile.lastActivityDate = today;
    }

    if (profile.adminLevel < 2) {
        const daysPerLevel = crownSettings.daysPerLevel > 0 ? crownSettings.daysPerLevel : 3.65;
        const newLevel = Math.min(500, Math.floor((profile.consecutiveDays || 1) / daysPerLevel) + 1);
        profile.crownLevel = newLevel;
    }

    const updatedUsers = { ...userProfiles, [user.username]: profile };
    updateAllUsers(updatedUsers);
    
    if (isNewUser) {
        const publicServerId = 'server-public-1';
        setServerMemberships(prev => {
            const updatedMemberships = { ...prev };
            if (updatedMemberships[publicServerId]) {
                updatedMemberships[publicServerId] = [...updatedMemberships[publicServerId], user.username];
            } else {
                updatedMemberships[publicServerId] = [user.username];
            }
            localStorage.setItem('serverMemberships', JSON.stringify(updatedMemberships));
            return updatedMemberships;
        });
    }

    setCurrentUser(profile);
    sessionStorage.setItem('currentUser', JSON.stringify(profile));
    setView('rules');
  };

  const handleUpdateUserPoints = (username: string) => {
      if (!currentUser) return;
      if (currentUser.username === username) {
          alert("شما نمی توانید به خودتان امتیاز بدهید.");
          return;
      }

      setAllUsers(prev => {
          const userToUpdate = prev[username];
          if (!userToUpdate) return prev;

          const giverUsername = currentUser.username;
          const pointsGivenBy = userToUpdate.pointsGivenBy || [];
          const currentPoints = userToUpdate.points || 0;

          let updatedUser: UserProfile;

          if (pointsGivenBy.includes(giverUsername)) {
              // User has already given a point, so take it back
              const newPointsGivenBy = pointsGivenBy.filter(u => u !== giverUsername);
              const newPoints = Math.max(0, currentPoints - 1);
              updatedUser = { ...userToUpdate, points: newPoints, pointsGivenBy: newPointsGivenBy };
          } else {
              // User has not given a point, so give one
              const newPointsGivenBy = [...pointsGivenBy, giverUsername];
              const newPoints = currentPoints + 1;
              updatedUser = { ...userToUpdate, points: newPoints, pointsGivenBy: newPointsGivenBy };
          }

          const updatedUsers = { ...prev, [username]: updatedUser };
          localStorage.setItem('userProfiles', JSON.stringify(updatedUsers));
          
          if (viewingUserProfile?.username === username) {
              setViewingUserProfile(updatedUser);
          }

          if (enlargedVideoStream?.username === username) {
              // setEnlargedVideoStream(prev => prev ? ({ ...prev, user: updatedUser }) : null);
          }
          
          return updatedUsers;
      });
  };
  
  // Universal Push-to-Talk
  useEffect(() => {
    if (!currentUser || !activeRoomId) return;

    const { pttKey, pttKeySecondary } = systemSettings;

    const handleKeyDown = (e: KeyboardEvent) => {
        if (isFreeMicModeActive) return;
        if (isMicGloballyMuted) return;
        if (isSpeakingRef.current) return;
        
        const target = e.target as HTMLElement;
        const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
        
        const isMatch = e.code === pttKey || (pttKeySecondary && e.code === pttKeySecondary);

        if (!isMatch) return;
        
        if (isInput) {
             if (e.code.startsWith('Key') || e.code.startsWith('Digit') || e.code === 'Space') return;
        }

        e.preventDefault();
        startMic();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
        if (isFreeMicModeActive) return;
        
        const isMatch = e.code === pttKey || (pttKeySecondary && e.code === pttKeySecondary);

        if (isMatch) {
            stopMic();
        }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
}, [currentUser, activeRoomId, stopMic, systemSettings.pttKey, systemSettings.pttKeySecondary, isMicGloballyMuted, startMic, isFreeMicModeActive]);
  
  // One-time effect to ensure multi-accounts are members of the public server
  useEffect(() => {
    if (!isInstalled) return;
    const publicServerId = 'server-public-1';
    if (servers.find(s => s.id === publicServerId) && Object.keys(allUsers).length > 0 && Object.keys(serverMemberships).length > 0) {
        setServerMemberships(prev => {
            const publicServerMembers = new Set(prev[publicServerId] || []);
            let changed = false;
            Object.values(allUsers).forEach((user: UserProfile) => {
                if (user.isMulti && !publicServerMembers.has(user.username)) {
                    publicServerMembers.add(user.username);
                    changed = true;
                }
            });

            if (changed) {
                const newState = { ...prev, [publicServerId]: Array.from(publicServerMembers) };
                localStorage.setItem('serverMemberships', JSON.stringify(newState));
                return newState;
            }
            return prev;
        });
    }
  }, [isInstalled, servers, allUsers, serverMemberships]);


  useEffect(() => {
    if (currentUser) {
        const activeServerMembers = activeServerId ? serverMemberships[activeServerId] || [] : [];
        
        // Multi-accounts that are forced online AND are members of the current server
        const multiAccountsOnline = Object.values(allUsers)
            .filter((u: UserProfile) => 
                u.isMulti && 
                u.forceOnline &&
                !bannedUsers.includes(u.username) &&
                activeServerMembers.includes(u.username)
            );
        
        // Is the current user a member of the active server?
        const currentUserIsMember = activeServerId && serverMemberships[activeServerId]?.includes(currentUser.username);
        
        const finalOnlineList = [
            // Current user is always "online" in their own view if they are a member
            ...(currentUserIsMember ? [currentUser] : []),
            ...multiAccountsOnline
        ];

        // Remove duplicates and sort
        const uniqueUsernames = new Set<string>();
        let uniqueOnlineUsers = finalOnlineList.filter(u => {
            if (uniqueUsernames.has(u.username)) {
                return false;
            }
            uniqueUsernames.add(u.username);
            return true;
        });

        // Hide the special rules admin from all user lists
        uniqueOnlineUsers = uniqueOnlineUsers.filter(u => u.username !== specialRulesAdminUsername);

        setOnlineUsers(uniqueOnlineUsers.sort((a,b) => b.adminLevel - a.adminLevel));
    } else {
        setOnlineUsers([]);
    }
  }, [currentUser, allUsers, bannedUsers, activeServerId, serverMemberships]);


  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messagesByRoom, activeRoomId]);

  useEffect(() => {
    if (!isInstalled) return;

    let storedServers: Server[] = JSON.parse(localStorage.getItem('servers') || '[]');
    const storedRooms = localStorage.getItem('roomsByServer');
    const storedMemberships = localStorage.getItem('serverMemberships');

    if (storedServers.length > 0 && storedRooms && storedMemberships) {
        let needsUpdate = false;
        let maxOrderId = 0;
        storedServers.forEach(s => {
            if (s.orderId > maxOrderId) maxOrderId = s.orderId;
        });

        const migratedServers = storedServers.map((server, index) => {
            let updatedServer = {...server};
            if (typeof server.level === 'undefined' || typeof server.orderId === 'undefined') {
                needsUpdate = true;
                updatedServer = {
                    ...server,
                    creationDate: server.creationDate || new Date(Date.now() - 86400000 * 30 * index).toISOString(),
                    level: server.level || 1,
                    experience: server.experience || 0,
                    orderId: server.orderId || ++maxOrderId,
                };
            }
            
            if (typeof updatedServer.isVerified === 'undefined') {
                needsUpdate = true;
                updatedServer.isVerified = false; 
            }

            if (updatedServer.id === 'server-public-1') {
                if (updatedServer.level < 100) {
                  needsUpdate = true;
                  updatedServer.level = 100;
                  updatedServer.experience = 0;
                }
                if (updatedServer.isVerified !== true) {
                    needsUpdate = true;
                    updatedServer.isVerified = true;
                }
            }

            return updatedServer;
        });
        
        if (needsUpdate) {
            localStorage.setItem('servers', JSON.stringify(migratedServers));
            localStorage.setItem('nextServerOrderId', (maxOrderId + 1).toString());
        }
        
        setServers(migratedServers);
        setRoomsByServer(JSON.parse(storedRooms));
        setServerMemberships(JSON.parse(storedMemberships));
    } else {
        // This case should ideally not happen after the installer runs, but is a good fallback.
        console.warn("No server data found, installer might not have run correctly.");
    }
  }, [isInstalled]);

  const handleSwitchServer = useCallback(async (newServerId: string | null) => {
      if (activeServerId === newServerId) return;
      stopAllLocalStreams();
      setIsFreeMicModeActive(false);
      
      setActiveServerId(newServerId);
      if (newServerId === 'dms') {
        const firstDmRoom = dmRooms.length > 0 ? dmRooms[0] : null;
        setActiveRoomId(firstDmRoom?.id || null);
      } else {
        const firstRoomOfNewServer = newServerId ? roomsByServer[newServerId]?.find(r => !r.isTopic) : null;
        setActiveRoomId(firstRoomOfNewServer?.id || null);
      }
  }, [activeServerId, roomsByServer, dmRooms, stopAllLocalStreams]);

  useEffect(() => {
    if (currentUser && servers.length > 0 && view === 'chat') {
        const userServerIds = servers.filter(s => serverMemberships[s.id]?.includes(currentUser.username)).map(s => s.id);

        if (!activeServerId || (!userServerIds.includes(activeServerId) && activeServerId !== 'dms')) {
            const newActiveId = userServerIds[0] || null;
            handleSwitchServer(newActiveId);
        }
    } else if (!currentUser) {
        setActiveServerId(null);
        setActiveRoomId(null);
    }
  }, [currentUser, servers, serverMemberships, handleSwitchServer, view]);
  
  const handleSwitchRoom = useCallback(async (newRoomId: string) => {
    if (activeRoomId === newRoomId || !currentUser) return;
    const allRooms = [...Object.values(roomsByServer).flat(), ...dmRooms];
    const targetRoom = allRooms.find(r => r.id === newRoomId);
    if (targetRoom && (targetRoom.isTopic || (targetRoom.minAdminLevel && currentUser.adminLevel < targetRoom.minAdminLevel))) {
        if (!targetRoom.isTopic) alert("شما مجوز دسترسی به این کانال را ندارید.");
        return;
    }
    stopAllLocalStreams();
    setIsFreeMicModeActive(false);
    setActiveRoomId(newRoomId);
  }, [activeRoomId, stopAllLocalStreams, currentUser, roomsByServer, dmRooms]);
  
  const handleCreateServer = ({ name, iconUrl }: { name: string; iconUrl?: string }) => {
    if (!currentUser) return;
    const nextOrderId = parseInt(localStorage.getItem('nextServerOrderId') || (servers.length + 2).toString());
    const newServer: Server = {
        id: `server-${Date.now()}`, name, iconUrl, ownerId: currentUser.username,
        creationDate: new Date().toISOString(), level: 1, experience: 0, orderId: nextOrderId,
        isVerified: false
    };
    localStorage.setItem('nextServerOrderId', (nextOrderId + 1).toString());
    const defaultRoom: Room = { id: `${newServer.id}-general`, serverId: newServer.id, name: ' عمومی ', type: 'channel', orderId: 1 };
    const updatedServers = [...servers, newServer];
    const updatedRooms = { ...roomsByServer, [newServer.id]: [defaultRoom] };
    const updatedMemberships = { ...serverMemberships, [newServer.id]: [currentUser.username] };
    setServers(updatedServers);
    setRoomsByServer(updatedRooms);
    setServerMemberships(updatedMemberships);
    localStorage.setItem('servers', JSON.stringify(updatedServers));
    localStorage.setItem('roomsByServer', JSON.stringify(updatedRooms));
    localStorage.setItem('serverMemberships', JSON.stringify(updatedMemberships));
    handleSwitchServer(newServer.id);
    setIsCreateServerModalOpen(false);
  };

  const handleUpdateServer = (updatedServerData: Partial<Server>) => {
    if (!activeServer || !canManageActiveServer) return;
    
    const updatedServer = { ...activeServer, ...updatedServerData };
    const updatedServers = servers.map(s => s.id === activeServerId ? updatedServer : s);
    setServers(updatedServers);
    localStorage.setItem('servers', JSON.stringify(updatedServers));
    setIsServerSettingsModalOpen(false);
    setIsServerCustomizationModalOpen(false);
  };

  const handleDeleteServer = (serverId: string) => {
    const serverToDelete = servers.find(s => s.id === serverId);
    if (!serverToDelete || !currentUser || (serverToDelete.ownerId !== currentUser.username && currentUser.adminLevel < 2)) {
        return;
    }

    const roomIdsToDelete = (roomsByServer[serverId] || []).map(room => room.id);
    
    const updatedServers = servers.filter(s => s.id !== serverId);
    setServers(updatedServers);
    localStorage.setItem('servers', JSON.stringify(updatedServers));

    setRoomsByServer(prev => {
        const newState = { ...prev };
        delete newState[serverId];
        localStorage.setItem('roomsByServer', JSON.stringify(newState));
        return newState;
    });

    setServerMemberships(prev => {
        const newState = { ...prev };
        delete newState[serverId];
        localStorage.setItem('serverMemberships', JSON.stringify(newState));
        return newState;
    });

    setMessagesByRoom(prev => {
        const newState = { ...prev };
        roomIdsToDelete.forEach(roomId => {
            delete newState[roomId];
        });
        localStorage.setItem('messagesByRoom', JSON.stringify(newState));
        return newState;
    });

    setUsersInRooms(prev => {
        const newState = { ...prev };
        roomIdsToDelete.forEach(roomId => {
            delete newState[roomId];
        });
        return newState;
    });

    setVideoStreamsByRoom(prev => {
        const newState = { ...prev };
        roomIdsToDelete.forEach(roomId => {
            delete newState[roomId];
        });
        return newState;
    });

    setIsServerSettingsModalOpen(false);
    if (serverForDetailedDeletion?.id === serverId) {
        setServerForDetailedDeletion(null);
    }
    if (activeServerId === serverId) {
      handleSwitchServer(updatedServers[0]?.id ?? null);
    }
  };

  const handleDeleteServerParts = useCallback((serverId: string, parts: DeletionParts) => {
    const serverToUpdate = servers.find(s => s.id === serverId);
    if (!serverToUpdate || !currentUser) {
        alert("شما مجوز انجام این کار را ندارید.");
        return;
    }
    
    const isOwner = serverToUpdate.ownerId === currentUser.username;
    const isManager = serverToUpdate.managerId === currentUser.username;
    const isSuperAdmin = currentUser.adminLevel === 2;

    if (!isOwner && !isManager && !isSuperAdmin) {
        alert("شما مجوز انجام این کار را ندارید.");
        return;
    }

    if (parts.profile) {
        setServers(prev => {
            const updated = prev.map(s => {
                if (s.id === serverId) {
                    return { ...s, iconUrl: undefined, bannerUrl: undefined, bannerUrlLink: undefined, bannerAnimationEnabled: false, description: undefined, nameColor: undefined, randomNameColor: false };
                }
                return s;
            });
            localStorage.setItem('servers', JSON.stringify(updated));
            return updated;
        });
    }

    if (parts.members) {
        setServerMemberships(prev => {
            const ownerId = serverToUpdate.ownerId;
            const updated = { ...prev, [serverId]: [ownerId] };
            localStorage.setItem('serverMemberships', JSON.stringify(updated));
            return updated;
        });
    }

    const roomsInServer = roomsByServer[serverId] || [];
    const roomIdsInServer = roomsInServer.map(r => r.id);

    if (parts.rooms) {
        setRoomsByServer(prev => {
            const updated = { ...prev, [serverId]: [] };
            localStorage.setItem('roomsByServer', JSON.stringify(updated));
            return updated;
        });
        setMessagesByRoom(prev => {
            const updated = { ...prev };
            roomIdsInServer.forEach(id => delete updated[id]);
            localStorage.setItem('messagesByRoom', JSON.stringify(updated));
            return updated;
        });
    } else if (parts.messages) {
        setMessagesByRoom(prev => {
            const updated = { ...prev };
            roomIdsInServer.forEach(id => {
                updated[id] = [];
            });
            localStorage.setItem('messagesByRoom', JSON.stringify(updated));
            return updated;
        });
    }

    if (serverForDetailedDeletion?.id === serverId) {
        setServerForDetailedDeletion(null);
    }
    alert('بخش‌های انتخاب شده با موفقیت حذف شدند.');
}, [currentUser, servers, roomsByServer, serverMemberships, serverForDetailedDeletion]);

  const handleOpenCreateTopLevelRoomModal = () => { setIsCreateRoomModalOpen(true); };
  
  const handleCreateTopic = (name: string, backgroundColor?: string, imageUrl?: string) => {
    if (!activeServerId || !currentUser || !canManageActiveServer) return;

    const currentRooms = roomsByServer[activeServerId] || [];
    const maxOrderId = Math.max(0, ...currentRooms.map(r => r.orderId));

    const newTopic: Room = {
        id: `topic-${Date.now()}`,
        serverId: activeServerId,
        name,
        type: 'channel',
        isTopic: true,
        backgroundColor,
        imageUrl,
        orderId: maxOrderId + 1,
    };

    const updatedRooms = [...currentRooms, newTopic];
    const updatedRoomsByServer = { ...roomsByServer, [activeServerId]: updatedRooms };
    setRoomsByServer(updatedRoomsByServer);
    localStorage.setItem('roomsByServer', JSON.stringify(updatedRoomsByServer));
    setIsCreateTopicModalOpen(false);
  };

  const handleCreateRoom = (name: string, backgroundColor?: string, categoryId?: string) => {
    if (!activeServerId || !currentUser || !canManageActiveServer) return;
    
    const currentRooms = roomsByServer[activeServerId] || [];
    const maxOrderId = Math.max(0, ...currentRooms.map(r => r.orderId));
    const newRoom: Room = { 
        id: `${activeServerId}-room-${Date.now()}`, 
        serverId: activeServerId, 
        name, 
        type: 'channel', 
        orderId: maxOrderId + 1, 
        categoryId: categoryId || undefined,
        backgroundColor: backgroundColor || undefined
    };
    const updatedRooms = [...currentRooms, newRoom];
    const updatedRoomsByServer = { ...roomsByServer, [activeServerId]: updatedRooms };
    setRoomsByServer(updatedRoomsByServer);
    localStorage.setItem('roomsByServer', JSON.stringify(updatedRoomsByServer));
    setIsCreateRoomModalOpen(false);
    
    if (!newRoom.isTopic) {
        stopAllLocalStreams();
        setIsFreeMicModeActive(false);
        setActiveRoomId(newRoom.id);
    }
  };

  const handleDeleteRoom = (roomId: string) => {
    if (!activeServerId || !currentUser || !canManageActiveServer) return;
    
    const roomsInServer = roomsByServer[activeServerId] || [];
    const roomToDelete = roomsInServer.find(r => r.id === roomId);
    if (!roomToDelete) return;
    
    // If it's a topic, un-categorize children. If it's a channel, just delete it.
    let updatedRoomsForServer;
    if (roomToDelete.isTopic) {
        updatedRoomsForServer = roomsInServer
            .filter(r => r.id !== roomId)
            .map(r => r.categoryId === roomId ? { ...r, categoryId: undefined } : r);
    } else {
        updatedRoomsForServer = roomsInServer.filter(r => r.id !== roomId);
    }
    
    const updatedRoomsByServer = { ...roomsByServer, [activeServerId]: updatedRoomsForServer };
    setRoomsByServer(updatedRoomsByServer);
    localStorage.setItem('roomsByServer', JSON.stringify(updatedRoomsByServer));
    
    const { [roomId]: _, ...remainingMessages } = messagesByRoom;
    setMessagesByRoom(remainingMessages);
    localStorage.setItem('messagesByRoom', JSON.stringify(remainingMessages));
    
    if (activeRoomId === roomId) {
        const firstAvailableRoom = updatedRoomsForServer.find(r => !r.isTopic);
        setActiveRoomId(firstAvailableRoom?.id || null);
    }
  };
  
  const handleOpenEditRoom = (room: Room) => { setEditingItem({ type: room.isTopic ? 'topic' : 'room', item: room }); };
  
  const handleUpdateItem = (id: string, data: Partial<Room>) => {
      if (!editingItem || !canManageActiveServer) {
        setEditingItem(null);
        return;
      };
      
      setRoomsByServer(prev => {
          const updated = { ...prev };
          Object.keys(updated).forEach(serverId => {
              if (updated[serverId]) {
                updated[serverId] = updated[serverId].map(item => item.id === id ? { ...item, ...data } : item);
              }
          });
          localStorage.setItem('roomsByServer', JSON.stringify(updated));
          return updated;
      });
      
      setEditingItem(null);
  };
  
  const sendMessage = (message: Omit<Message, 'id' | 'username' | 'timestamp'>, customRoomId?: string) => {
    const roomId = customRoomId || activeRoomId;
    if (!currentUser || !roomId) return;
    const newMessage: Message = { id: `msg-${Date.now()}`, username: currentUser.username, timestamp: Date.now(), ...message };
    setMessagesByRoom(prev => {
        const updated = { ...prev, [roomId]: [...(prev[roomId] || []), newMessage] };
        localStorage.setItem('messagesByRoom', JSON.stringify(updated));
        return updated;
    });
  };

  const handleSendTextMessage = (text: string) => { sendMessage({ text }); };
  const handleSendImage = (file: File, customRoomId?: string) => {
      const reader = new FileReader();
      reader.onload = (e) => { sendMessage({ text: '', imageData: e.target?.result as string }, customRoomId); }
      reader.readAsDataURL(file);
  };
  const handleSendAudio = async (file: File, customRoomId?: string) => {
    try {
        const audioId = `audio-${Date.now()}`;
        await setItem(audioId, file);
        sendMessage({ text: file.name, audioData: `indexeddb:${audioId}` }, customRoomId);
    } catch (error) {
        console.error("Failed to save audio to IndexedDB", error);
        alert("خطا در ذخیره موزیک.");
    }
  };
  const handleSendFile = async (file: File, customRoomId?: string) => {
    try {
        const fileId = `file-${Date.now()}`;
        await setItem(fileId, file);
        sendMessage({ 
            text: '', 
            fileData: { 
                name: file.name, 
                size: file.size, 
                indexedDbKey: fileId 
            } 
        }, customRoomId);
    } catch (error) {
        console.error("Failed to save file to IndexedDB", error);
        alert("خطا در ذخیره فایل.");
    }
  };
  const handleSendGif = (gifDataUrl: string) => {
    sendMessage({ text: '', imageData: gifDataUrl });
  };
  const handleRecordingFinished = (audioDataUrl: string) => {
    setRecordingToDownload(audioDataUrl);
  };
  const handleToggleCamera = useCallback(async () => {
    if (isScreenSharing) return;

    if (isCameraOn) {
        // Turn off
        localCameraStreamRef.current?.getTracks().forEach(track => track.stop());
        localCameraStreamRef.current = null;
        setIsCameraOn(false);

        if (activeRoomId && currentUser) {
            setVideoStreamsByRoom(prev => ({
                ...prev,
                [activeRoomId]: (prev[activeRoomId] || []).filter(s => s.id !== `${currentUser.username}-camera`)
            }));
        }
    } else {
        // Turn on
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            localCameraStreamRef.current = stream;
            setIsCameraOn(true);

            if (activeRoomId && currentUser) {
                const newStream: VideoStream = {
                    id: `${currentUser.username}-camera`,
                    stream,
                    username: currentUser.username,
                    displayName: currentUser.displayName,
                    type: 'camera',
                    isLocal: true,
                };
                setVideoStreamsByRoom(prev => ({
                    ...prev,
                    [activeRoomId]: [...(prev[activeRoomId] || []), newStream]
                }));
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert('امکان دسترسی به وب‌کم وجود ندارد. لطفا مجوزهای لازم را بررسی کنید.');
        }
    }
  }, [activeRoomId, currentUser, isCameraOn, isScreenSharing]);

  const turnOffScreenShare = useCallback(() => {
    localScreenStreamRef.current?.getTracks().forEach(track => track.stop());
    localScreenStreamRef.current = null;
    setIsScreenSharing(false);

    if (activeRoomId && currentUser) {
        setVideoStreamsByRoom(prev => {
            const currentStreams = prev[activeRoomId] || [];
            return {
                ...prev,
                [activeRoomId]: currentStreams.filter(s => s.id !== `${currentUser.username}-screen`)
            };
        });
    }
  }, [activeRoomId, currentUser]);

  const handleToggleScreenShare = useCallback(async () => {
    if (isCameraOn) return;

    if (isScreenSharing) {
        turnOffScreenShare();
    } else {
        // Turn on
        try {
            // Request video only for better compatibility
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            
            // Listen for when the user stops sharing from the browser UI
            stream.getVideoTracks()[0].onended = turnOffScreenShare;

            localScreenStreamRef.current = stream;
            setIsScreenSharing(true);

            if (activeRoomId && currentUser) {
                const newStream: VideoStream = {
                    id: `${currentUser.username}-screen`,
                    stream,
                    username: currentUser.username,
                    displayName: currentUser.displayName,
                    type: 'screen',
                    isLocal: true,
                };
                setVideoStreamsByRoom(prev => ({
                    ...prev,
                    [activeRoomId]: [...(prev[activeRoomId] || []), newStream]
                }));
            }
        } catch (err) {
            console.error("Error starting screen share:", err);
            // The user likely canceled the prompt, so we don't need to show an alert.
        }
    }
  }, [isCameraOn, isScreenSharing, activeRoomId, currentUser, turnOffScreenShare]);

  const handleProfileUpdate = (data: { displayName: string; avatarUrl: string; email?: string; gender?: 'Male' | 'Female'; age?: string }) => {
    if (!currentUser) return;
    const updatedProfile = { ...currentUser, ...data, displayName: data.displayName || currentUser.username };
    const allUsers: Record<string, UserProfile> = JSON.parse(localStorage.getItem('userProfiles') || '{}');
    const updatedUsers = { ...allUsers, [currentUser.username]: updatedProfile };
    updateAllUsers(updatedUsers);
    sessionStorage.setItem('currentUser', JSON.stringify(updatedProfile));
    setCurrentUser(updatedProfile);
    setIsProfileModalOpen(false);
  };
  const handleUnbanUser = (username: string) => {
    if (currentUser?.adminLevel !== 2) return;
    const newBannedUsers = bannedUsers.filter(u => u !== username);
    setBannedUsers(newBannedUsers);
    localStorage.setItem('bannedUsers', JSON.stringify(newBannedUsers));
  };
  const handleSetCrownLevel = (username: string, level: number) => {
    if (currentUser?.adminLevel !== 2) return;
    const userToUpdate = allUsers[username];
    if (userToUpdate && (userToUpdate.adminLevel < 2 || userToUpdate.isMulti)) {
        updateAllUsers({ ...allUsers, [username]: { ...userToUpdate, crownLevel: level } });
    }
  };
  const handleResetUserCoinsAndTime = (username: string) => {
    if (currentUser?.adminLevel !== 2) return;
    const userToUpdate = allUsers[username];
    if (userToUpdate && userToUpdate.adminLevel < 2) {
        updateAllUsers({ ...allUsers, [username]: { ...userToUpdate, totalOnlineTime: 0, coins: 0 } });
    }
  };

  const handleMuteToggle = (username: string) => {
    if (!currentUser || currentUser.adminLevel < 1) return;
    const userToUpdate = allUsers[username];
    if (userToUpdate && userToUpdate.adminLevel < currentUser.adminLevel) {
      updateAllUsers({ ...allUsers, [username]: { ...userToUpdate, isMuted: !userToUpdate.isMuted } });
    }
  };

  const handleKickUser = (username: string) => {
    if (!activeServerId || isDmView || !currentUser || currentUser.adminLevel < 1) return;
    const server = servers.find(s => s.id === activeServerId);
    if (!server || (server.ownerId !== currentUser.username && currentUser.adminLevel < 1)) return;
    const userToKick = allUsers[username];
    if (userToKick && userToKick.adminLevel >= currentUser.adminLevel) return;

    setServerMemberships(prev => {
        const current = prev[activeServerId] || [];
        const newMemberships = { ...prev, [activeServerId]: current.filter(u => u !== username) };
        localStorage.setItem('serverMemberships', JSON.stringify(newMemberships));
        alert(`User ${username} has been kicked from the server.`);
        return newMemberships;
    });
  };

  const handleBanUser = (username: string) => {
    if (currentUser?.adminLevel !== 2) return;
    const userToBan = allUsers[username];
    if (userToBan && userToBan.adminLevel < 2) {
      const newBannedUsers = [...new Set([...bannedUsers, username])];
      setBannedUsers(newBannedUsers);
      localStorage.setItem('bannedUsers', JSON.stringify(newBannedUsers));
      handleKickUser(username); // Also kick them
    }
  };

  const handleSetAdminLevel = (username: string, level: number) => {
    if (currentUser?.adminLevel !== 2) return;
    const userToUpdate = allUsers[username];
    if (userToUpdate && userToUpdate.adminLevel < 2) {
      updateAllUsers({ ...allUsers, [username]: { ...userToUpdate, adminLevel: level } });
    }
  };
  
  const handleJoinServer = useCallback((serverId: string) => {
    if (!currentUser) return;

    // Check for multi-account restriction
    if (currentUser.isMulti && serverId !== 'server-public-1') {
        const storedUsers: Record<string, string> = JSON.parse(localStorage.getItem('users') || '{}');
        const hasPassword = !!storedUsers[currentUser.username];
        if (!hasPassword) {
            alert('اکانت‌های مولتی بدون رمز عبور نمی‌توانند به سرورهای دیگر بپیوندند.');
            return;
        }
    }

    if (serverMemberships[serverId]?.includes(currentUser.username)) {
      handleSwitchServer(serverId);
      setIsDiscoverModalOpen(false);
      return;
    }

    setServerMemberships(prev => {
        const updated = { ...prev, [serverId]: [...(prev[serverId] || []), currentUser.username] };
        localStorage.setItem('serverMemberships', JSON.stringify(updated));
        return updated;
    });
    handleSwitchServer(serverId);
    setIsDiscoverModalOpen(false);
  }, [currentUser, serverMemberships, handleSwitchServer]);
  
  const handleUpdateUserFontFamily = (fontFamily: string) => {
    if (!currentUser) return;
    const updatedProfile = { ...currentUser, fontFamily };
    updateAllUsers({ ...allUsers, [currentUser.username]: updatedProfile });
  };
  
  const unreadDmCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalUnreadMessages = 0;
    if (!currentUser) return { totalConversations: 0, counts, totalUnreadMessages: 0 };
    dmRooms.forEach(room => {
        const lastRead = lastReadTimestamps[room.id] || 0;
        const roomMessages = messagesByRoom[room.id] || [];
        const unreadCount = roomMessages.filter(
            msg => msg.username !== currentUser.username && (new Date(parseInt(msg.id.split('-')[1]))).getTime() > lastRead
        ).length;
        if (unreadCount > 0) {
            counts[room.id] = unreadCount;
            totalUnreadMessages += unreadCount;
        }
    });
    return { totalConversations: Object.keys(counts).length, counts, totalUnreadMessages };
  }, [dmRooms, messagesByRoom, lastReadTimestamps, currentUser]);
  
  const usersWithUnreadMessages = useMemo(() => {
    if (!currentUser) return [];
    const userIds = Object.keys(unreadDmCounts.counts).map(roomId => {
        const parts = roomId.replace('dm-', '').split('-');
        return parts.find(id => id !== currentUser.username);
    }).filter(Boolean) as string[];

    return [...new Set(userIds)].map(id => allUsers[id]).filter(Boolean);
  }, [unreadDmCounts.counts, allUsers, currentUser]);

    const handleUpdateMultiAccount = (username: string, data: Partial<UserProfile>) => {
        if (currentUser?.adminLevel !== 2) return;
        setAllUsers(prev => {
            const userToUpdate = prev[username];
            if (userToUpdate && userToUpdate.isMulti) {
                const updatedUser = { ...userToUpdate, ...data };
                const newState = { ...prev, [username]: updatedUser };
                localStorage.setItem('userProfiles', JSON.stringify(newState));
                return newState;
            }
            return prev;
        });
    };

    const handleSetMultiAccountPassword = (username: string, password: string) => {
        if (currentUser?.adminLevel !== 2) return;
        const storedUsers: Record<string, string> = JSON.parse(localStorage.getItem('users') || '{}');
        const userProfile = allUsers[username];
        if (userProfile && userProfile.isMulti) {
            const newUsers = { ...storedUsers, [username]: password };
            localStorage.setItem('users', JSON.stringify(newUsers));
            alert(`رمز عبور برای ${username} ذخیره شد.`);
        }
    };

    const handleSetAllMultiOnlineOffline = (isOnline: boolean) => {
        if (currentUser?.adminLevel !== 2) return;
        setAllUsers(prev => {
            const updatedUsers = { ...prev };
            let wasChanged = false;
            Object.keys(updatedUsers).forEach(username => {
                const user = updatedUsers[username];
                if (user.isMulti) {
                    if (user.forceOnline !== isOnline) {
                        updatedUsers[username] = { ...user, forceOnline: isOnline };
                        wasChanged = true;
                    }
                }
            });

            if (wasChanged) {
                localStorage.setItem('userProfiles', JSON.stringify(updatedUsers));
                return updatedUsers;
            }
            return prev;
        });
    };

  const currentRooms = activeServerId ? roomsByServer[activeServerId] || [] : [];
  const currentTopics = currentRooms.filter(r => r.isTopic);
  const currentRoomsForSidebar = isDmView ? dmRooms : currentRooms;
  const activeRoom = currentRoomsForSidebar.find(r => r.id === activeRoomId);
  const messages = activeRoomId ? messagesByRoom[activeRoomId] || [] : [];
  const activeVideoStreams = activeRoomId ? videoStreamsByRoom[activeRoomId] || [] : [];
  
    useEffect(() => {
        const allRooms = [...Object.values(roomsByServer).flat(), ...dmRooms];
        const room = allRooms.find(r => r.id === activeRoomId);

        if (!room || room.chatMode !== 'queue' || !activeServerId) {
            setTimeLeft(null);
            return;
        }
        
        const interval = setInterval(() => {
            setRoomsByServer(currentRoomsByServer => {
                const currentRoom = currentRoomsByServer[activeServerId]?.find(r => r.id === activeRoomId);
                if (!currentRoom) return currentRoomsByServer;
                
                let needsUpdate = false;
                let updatedRoom = { ...currentRoom };

                if (!updatedRoom.currentSpeaker && updatedRoom.voiceQueue && updatedRoom.voiceQueue.length > 0) {
                    const [nextSpeaker, ...remainingQueue] = updatedRoom.voiceQueue;
                    updatedRoom = {
                        ...updatedRoom,
                        currentSpeaker: { username: nextSpeaker, startTime: Date.now() },
                        voiceQueue: remainingQueue
                    };
                    needsUpdate = true;
                }

                if (updatedRoom.currentSpeaker) {
                    const { username, startTime } = updatedRoom.currentSpeaker;
                    const duration = updatedRoom.speakDuration || 60;
                    const elapsed = (Date.now() - startTime) / 1000;
                    const remaining = duration - elapsed;
                    
                    setTimeLeft(remaining > 0 ? remaining : 0);

                    if (remaining <= 0) {
                        updatedRoom = { ...updatedRoom, currentSpeaker: undefined };
                        needsUpdate = true;
                        if (username === currentUser?.username) {
                            stopMic();
                        }
                    }
                } else {
                     setTimeLeft(null);
                }

                if (needsUpdate) {
                    const updatedRooms = currentRoomsByServer[activeServerId].map(r => r.id === activeRoomId ? updatedRoom : r);
                    const newState = { ...currentRoomsByServer, [activeServerId]: updatedRooms };
                    localStorage.setItem('roomsByServer', JSON.stringify(newState));
                    return newState;
                }

                return currentRoomsByServer;
            });

        }, 1000);

        return () => clearInterval(interval);

    }, [activeRoomId, roomsByServer, dmRooms, activeServerId, currentUser, stopMic]);

    useEffect(() => {
        if (!activeRoom || !currentUser) return;

        const isMyTurn = activeRoom.chatMode === 'queue' && activeRoom.currentSpeaker?.username === currentUser.username;
        
        if (isMyTurn && !isSpeakingRef.current && !isFreeMicModeActive) {
            startMic();
        }

    }, [activeRoom, currentUser, isMicGloballyMuted, stopMic, startMic, isFreeMicModeActive]);


  if (!isInstalledCheckComplete) {
      return null; // or a loading spinner
  }
  
  if (!isInstalled) {
      return <Installer onFinish={() => setIsInstalled(true)} />;
  }

  if (!currentUser) {
    return <Auth onLogin={handleLogin as any} brandingSettings={brandingSettings} />;
  }

  if (view === 'rules') {
     return (
        <>
            <RulesPage
                rulesText={rulesText}
                isAdmin={isRulesAdmin}
                onEnterServer={handleEnterMainServer}
                onOpenAdminPanel={() => setIsRulesAdminPanelOpen(true)}
                brandingSettings={brandingSettings}
                onOpenContactSupport={() => setIsContactSupportModalOpen(true)}
            />
            {isRulesAdmin && isRulesAdminPanelOpen && (
                <RulesAdminPanel
                    initialRules={rulesText}
                    onSave={handleSaveRules}
                    onClose={() => setIsRulesAdminPanelOpen(false)}
                    onLogout={handleLogout}
                    onOpenSupportAvatarPanel={() => setIsSupportAvatarModalOpen(true)}
                    onOpenSupportTickets={() => setIsSupportTicketsModalOpen(true)}
                />
            )}
            {isRulesAdmin && isSupportAvatarModalOpen && (
                <SupportAvatarManagementModal
                    brandingSettings={brandingSettings}
                    onUpdateSettings={handleUpdateBrandingSettings}
                    onClose={() => setIsSupportAvatarModalOpen(false)}
                />
            )}
            {isRulesAdmin && isSupportTicketsModalOpen && (
                <SupportTicketsModal
                    tickets={supportTickets}
                    onClose={() => setIsSupportTicketsModalOpen(false)}
                    onDelete={handleDeleteSupportTicket}
                    onToggleRead={handleToggleTicketReadStatus}
                />
            )}
            {isContactSupportModalOpen && (
                 <ContactSupportModal
                    onClose={() => setIsContactSupportModalOpen(false)}
                    onSubmit={handleSaveSupportTicket}
                    currentUser={currentUser}
                />
            )}
        </>
    );
  }

  if (view === 'admin' && currentUser.adminLevel === 2) {
    return (
      <AdminDashboard 
        currentUser={currentUser}
        allUsers={allUsers}
        bannedUsers={bannedUsers}
        onlineUsers={onlineUsers}
        onSwitchToChat={() => setView('chat')}
        onUnbanUser={handleUnbanUser}
        onSetCrownLevel={handleSetCrownLevel}
        onResetUserCoinsAndTime={handleResetUserCoinsAndTime}
        onMuteToggle={handleMuteToggle}
        onBanUser={handleBanUser}
        onSetAdminLevel={handleSetAdminLevel}
        crownSettings={crownSettings}
        onUpdateCrownSettings={handleUpdateCrownSettings}
        brandingSettings={brandingSettings}
        onUpdateBrandingSettings={handleUpdateBrandingSettings}
        servers={servers}
        levelingSettings={levelingSettings}
        onUpdateServers={handleUpdateServers}
        onUpdateLevelingSettings={handleUpdateLevelingSettings}
        onViewProfile={handleViewProfile}
        goldSettings={goldSettings}
        onUpdateGoldSettings={handleUpdateGoldSettings}
        onSetUserCoins={handleSetUserCoins}
        onResetAllCoins={handleResetAllCoins}
        onDeleteServer={handleDeleteServer}
        onDeleteServerParts={handleDeleteServerParts}
        roomsByServer={roomsByServer}
        serverMemberships={serverMemberships}
        systemSettings={systemSettings}
        onUpdateSystemSettings={handlePartialUpdateSystemSettings}
        onManualCleanup={handleManualCleanup}
        onUpdateMultiAccount={handleUpdateMultiAccount}
        onSetMultiAccountPassword={handleSetMultiAccountPassword}
        onSetAllMultiOnline={() => handleSetAllMultiOnlineOffline(true)}
        onSetAllMultiOffline={() => handleSetAllMultiOnlineOffline(false)}
      />
    );
  }
  
  const userServers = servers.filter(server => serverMemberships[server.id]?.includes(currentUser.username));
  let headerRoomName = activeRoom?.name;
  if (activeRoom?.type === 'dm' && currentUser) {
      const otherUsername = activeRoom.members?.find(m => m !== currentUser.username);
      const otherUser = allUsers[otherUsername!];
      headerRoomName = otherUser?.displayName || otherUsername;
  }
  const enlargedStreamUser = enlargedVideoStream ? allUsers[enlargedVideoStream.username] : null;


  return (
    <div className="flex flex-col h-screen w-screen text-gray-800 bg-gray-100 font-sans" dir="rtl">
      {currentUser && <LiveAudioPlayers streams={liveAudioStreams} localUsername={currentUser.username} isMuted={isDeafened} volume={systemSettings.outputVolume} />}
      <TopMenuBar 
        onOpenSystemSettings={() => setIsSystemSettingsModalOpen(true)} 
        brandingSettings={brandingSettings}
        friendsCount={friendships.friends.length}
        onOpenFriends={() => setIsFriendsListModalOpen(true)}
        onOpenMail={() => setIsUnreadMessagesModalOpen(true)}
        unreadDmsCount={unreadDmCounts.totalUnreadMessages}
        coinsCount={currentUser.coins || 0}
        onOpenRules={() => setIsRulesModalOpen(true)}
      />
      <div className="flex flex-grow overflow-hidden">
        <ServerSidebar 
            servers={userServers} activeServerId={activeServerId} onSwitchServer={handleSwitchServer}
            onCreateServer={() => setIsCreateServerModalOpen(true)} onOpenDiscover={() => setIsDiscoverModalOpen(true)}
            brandingSettings={brandingSettings} currentUser={currentUser} onOpenServerCustomization={() => setIsServerCustomizationModalOpen(true)}
        />
        <Sidebar
            isDmView={isDmView}
            activeServer={activeServer}
            rooms={currentRoomsForSidebar}
            usersInRooms={usersInRooms}
            allUsers={allUsers}
            activeRoomId={activeRoomId}
            onSwitchRoom={handleSwitchRoom}
            currentUser={currentUser}
            onCreateTopLevelRoom={handleOpenCreateTopLevelRoomModal}
            onCreateTopic={() => setIsCreateTopicModalOpen(true)}
            onDeleteRoom={handleDeleteRoom} 
            onOpenEditRoom={handleOpenEditRoom}
            onOpenServerSettings={() => setIsServerSettingsModalOpen(true)}
            speakingUsers={speakingUsers}
            onViewProfile={handleViewProfile}
            crownSettings={crownSettings}
            brandingSettings={brandingSettings}
            onOpenCreateSubRoom={(parentId) => {}} // Dummy prop, logic is in sidebar
            onOpenAdminContextMenu={handleOpenAdminContextMenu}
        />
        <main 
            className="flex flex-col flex-grow min-w-0 border-l border-gray-300 shadow-xl relative transition-all duration-500"
            style={currentChatBackground ? { backgroundImage: `url(${currentChatBackground})`, backgroundSize: 'cover', backgroundPosition: 'center' } : { backgroundColor: '#F9F9F9' }}
        >
            {activeServer?.bannerUrl && !isDmView && (
                <div className="flex-shrink-0 w-full flex justify-center items-center bg-white/50 backdrop-blur-sm">
                    <div className="w-full max-w-[1150px] text-center">
                         <div className={activeServer.bannerAnimationEnabled ? 'animated-banner-wrapper' : ''}>
                            {activeServer.bannerUrlLink ? (
                                <a 
                                    href={activeServer.bannerUrlLink} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="block banner-link"
                                >
                                    <img src={activeServer.bannerUrl} alt="بنر سرور" className="block w-full h-auto max-h-[140px] object-contain"/>
                                </a>
                            ) : (
                                <img src={activeServer.bannerUrl} alt="بنر سرور" className="block w-full h-auto max-h-[140px] object-contain"/>
                            )}
                        </div>
                    </div>
                </div>
            )}
            <Header 
                roomName={headerRoomName} 
                roomColor={activeRoom?.backgroundColor}
                currentUser={currentUser} 
                onSwitchToAdmin={() => setView('admin')} 
            />
            
            <div className="flex-grow flex flex-col min-h-0">
                {activeVideoStreams.length > 0 ? (
                    <>
                        <div className="h-1/2 flex-shrink-0 border-b border-gray-300">
                            <VideoGrid 
                                streams={activeVideoStreams} 
                                allUsers={allUsers}
                                onOpenEnlargedView={setEnlargedVideoStream}
                                activeServer={activeServer}
                            />
                        </div>
                        <div ref={chatContainerRef} className="h-1/2 flex-grow p-4 overflow-y-auto space-y-4">
                            {currentGoldGift && <GoldGiftBanner notification={currentGoldGift} allUsers={allUsers} />}
                            {messages.map((msg) => (
                                <ChatMessage 
                                    key={msg.id} 
                                    message={msg} 
                                    userProfile={allUsers[msg.username]} 
                                    isCurrentUser={msg.username === currentUser.username}
                                    crownSettings={crownSettings}
                                    onViewProfile={handleViewProfile}
                                    isDeafened={isDeafened}
                                    outputVolume={systemSettings.outputVolume}
                                    activeServer={activeServer}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <div ref={chatContainerRef} className="flex-grow p-4 overflow-y-auto space-y-4">
                        {activeRoom?.chatMode === 'queue' && (
                            <QueueDisplay 
                                room={activeRoom}
                                allUsers={allUsers}
                                timeLeft={timeLeft}
                                crownSettings={crownSettings}
                            />
                        )}
                        {currentGoldGift && <GoldGiftBanner notification={currentGoldGift} allUsers={allUsers} />}
                        {messages.length > 0 ? (
                            messages.map((msg) => (
                                <ChatMessage 
                                    key={msg.id} 
                                    message={msg} 
                                    userProfile={allUsers[msg.username]} 
                                    isCurrentUser={msg.username === currentUser.username}
                                    crownSettings={crownSettings}
                                    onViewProfile={handleViewProfile}
                                    // FIX: Add missing props to ChatMessage component
                                    isDeafened={isDeafened}
                                    outputVolume={systemSettings.outputVolume}
                                    activeServer={activeServer}
                                />
                            ))
                        ) : activeRoomId ? (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center text-gray-400" style={currentChatBackground ? {textShadow: '0px 1px 3px rgba(0, 0, 0, 0.7)', color: '#fff'} : {}}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                                    </svg>
                                    <p className="mt-4 text-xl font-bold">این چت کانال خالی است</p>
                                    <p className="mt-1 text-sm">اولین نفر باشید که پیامی ارسال می‌کند!</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full">
                                <div className="text-center text-gray-400" style={currentChatBackground ? {textShadow: '0px 1px 3px rgba(0, 0, 0, 0.7)', color: '#fff'} : {}}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    <p className="mt-4 text-xl font-bold">یک کانال را برای شروع انتخاب کنید</p>
                                    <p className="mt-1 text-sm">یا یک چت خصوصی را با یک دوست شروع کنید.</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <ChatInput onSendTextMessage={handleSendTextMessage} onSendImage={handleSendImage} onSendAudio={handleSendAudio} onSendFile={handleSendFile} onRecordingFinished={handleRecordingFinished}
                isCameraOn={isCameraOn} isScreenSharing={isScreenSharing} onToggleCamera={handleToggleCamera}
                onToggleScreenShare={handleToggleScreenShare} speakingUsers={speakingUsers} currentUser={currentUser} isDisabled={!activeRoomId} 
                isMicGloballyMuted={isMicGloballyMuted}
                activeRoom={activeRoom}
                activeServer={activeServer}
                onJoinQueue={handleJoinQueue}
                onLeaveQueue={handleLeaveQueue}
                isFreeMicModeActive={isFreeMicModeActive}
                onToggleFreeMicMode={handleToggleFreeMicMode}
                systemSettings={systemSettings}
                onUpdateSystemSettings={handlePartialUpdateSystemSettings}
                onOpenGifPicker={() => setIsGifPickerOpen(true)}
                brandingSettings={brandingSettings}
                onUpdateUserFontFamily={handleUpdateUserFontFamily}
            />
        </main>
        <UserListSidebar 
            onlineUsers={onlineUsers}
            currentUser={currentUser}
            crownSettings={crownSettings}
            activeServer={activeServer}
            speakingUsers={speakingUsers}
            onViewProfile={handleViewProfile}
            onOpenProfileSettings={() => setIsProfileModalOpen(true)}
            brandingSettings={brandingSettings}
            isMicGloballyMuted={isMicGloballyMuted}
            onToggleGlobalMute={handleToggleGlobalMute}
            isDeafened={isDeafened}
            onToggleDeafen={handleToggleDeafen}
            allUsers={allUsers}
            activeServerMembers={activeServerId ? serverMemberships[activeServerId] || [] : []}
            onOpenAdminContextMenu={handleOpenAdminContextMenu}
        />
      </div>

      {enlargedVideoStream && enlargedStreamUser && (
        <EnlargedVideoModal
            stream={enlargedVideoStream}
            user={enlargedStreamUser}
            crownSettings={crownSettings}
            onClose={() => setEnlargedVideoStream(null)}
            currentUser={currentUser}
            friendshipStatus={getFriendshipStatus(enlargedStreamUser.username)}
            onSendFriendRequest={handleSendFriendRequest}
            onCancelFriendRequest={handleCancelFriendRequest}
            onAcceptFriendRequest={handleAcceptFriendRequest}
            onRejectFriendRequest={handleRejectFriendRequest}
            onRemoveFriend={handleRemoveFriend}
            onStartPrivateChat={handleStartPrivateChat}
            onUpdatePoints={handleUpdateUserPoints}
            activeServer={activeServer}
        />
      )}
      {isProfileModalOpen && (
        <ProfileSettingsModal user={currentUser} onClose={() => setIsProfileModalOpen(false)} onSave={handleProfileUpdate} onLogout={handleLogout} />
      )}
      {isCreateServerModalOpen && (
        <CreateServerModal onClose={() => setIsCreateServerModalOpen(false)} onCreate={handleCreateServer} />
      )}
      {isCreateRoomModalOpen && (
        <CreateRoomModal 
            onClose={() => setIsCreateRoomModalOpen(false)} 
            onCreate={handleCreateRoom} 
            topics={currentTopics}
        />
      )}
      {isCreateTopicModalOpen && (
        <CreateTopicModal onClose={() => setIsCreateTopicModalOpen(false)} onCreate={handleCreateTopic} />
      )}
      {isServerSettingsModalOpen && activeServer && (
        <ServerSettingsModal 
            server={activeServer} 
            currentUser={currentUser}
            onClose={() => setIsServerSettingsModalOpen(false)} 
            onSave={handleUpdateServer} 
            onOpenDetailedDeletion={setServerForDetailedDeletion}
            allUsers={Object.values(allUsers)}
            serverMembers={serverMemberships[activeServer.id] || []}
            onAddUser={(serverId, username) => {
                 setServerMemberships(prev => {
                    const updated = { ...prev, [serverId]: [...(prev[serverId] || []), username] };
                    localStorage.setItem('serverMemberships', JSON.stringify(updated));
                    return updated;
                });
            }}
            onRemoveUser={(serverId, username) => {
                setServerMemberships(prev => {
                    const updated = { ...prev, [serverId]: (prev[serverId] || []).filter(u => u !== username) };
                    localStorage.setItem('serverMemberships', JSON.stringify(updated));
                    return updated;
                });
            }}
        />
      )}
      {isServerCustomizationModalOpen && activeServer && (
        <ServerCustomizationModal 
            server={activeServer}
            onClose={() => setIsServerCustomizationModalOpen(false)}
            onSave={handleUpdateServer}
        />
      )}
      <DiscoverServersModal
        isOpen={isDiscoverModalOpen}
        onClose={() => setIsDiscoverModalOpen(false)}
        allServers={servers}
        currentUser={currentUser}
        serverMemberships={serverMemberships}
        onJoinServer={handleJoinServer}
      />
      {isSystemSettingsModalOpen && (
        <SystemSettingsModal
            isOpen={isSystemSettingsModalOpen}
            onClose={() => setIsSystemSettingsModalOpen(false)}
            initialSettings={systemSettings}
            onSave={handleUpdateSystemSettings}
        />
      )}
      {viewingUserProfile && (
        <UserProfileModal 
            user={viewingUserProfile}
            crownSettings={crownSettings}
            brandingSettings={brandingSettings}
            onClose={() => setViewingUserProfile(null)}
            currentUser={currentUser}
            friendshipStatus={getFriendshipStatus(viewingUserProfile.username)}
            onSendFriendRequest={handleSendFriendRequest}
            onCancelFriendRequest={handleCancelFriendRequest}
            onAcceptFriendRequest={handleAcceptFriendRequest}
            onRejectFriendRequest={handleRejectFriendRequest}
            onRemoveFriend={handleRemoveFriend}
            onStartPrivateChat={handleStartPrivateChat}
            onUpdatePoints={handleUpdateUserPoints}
            activeServer={activeServer}
            onGiftCoins={handleGiftCoins}
        />
      )}
      {editingItem && (
        <EditItemModal 
            itemTypeLabel={editingItem.type === 'topic' ? 'موضوع' : 'کانال'}
            item={editingItem.item}
            onClose={() => setEditingItem(null)}
            onSave={(data) => handleUpdateItem(editingItem.item.id, data)}
        />
      )}
       {isFriendsListModalOpen && (
        <FriendsListModal
            isOpen={isFriendsListModalOpen}
            onClose={() => setIsFriendsListModalOpen(false)}
            currentUser={currentUser}
            allUsers={allUsers}
            friendships={friendships}
            onCancelFriendRequest={handleCancelFriendRequest}
            onAcceptFriendRequest={handleAcceptFriendRequest}
            onRejectFriendRequest={handleRejectFriendRequest}
            onRemoveFriend={handleRemoveFriend}
            onStartChat={handleStartPrivateChat}
            unreadDmCounts={unreadDmCounts.counts}
        />
       )}
        {privateChatTarget && (
            <PrivateChatModal
                currentUser={currentUser}
                targetUser={privateChatTarget}
                onClose={() => setPrivateChatTarget(null)}
                messagesByRoom={messagesByRoom}
                onSendMessage={(text) => sendMessage({ text }, `dm-${[currentUser.username, privateChatTarget.username].sort().join('-')}`)}
                onSendImage={(file) => handleSendImage(file, `dm-${[currentUser.username, privateChatTarget.username].sort().join('-')}`)}
                onSendAudio={(file) => handleSendAudio(file, `dm-${[currentUser.username, privateChatTarget.username].sort().join('-')}`)}
                onSendFile={(file) => handleSendFile(file, `dm-${[currentUser.username, privateChatTarget.username].sort().join('-')}`)}
                crownSettings={crownSettings}
                isMicGloballyMuted={isMicGloballyMuted}
                systemSettings={systemSettings}
                onUpdateSystemSettings={handlePartialUpdateSystemSettings}
                chatBackgroundUrl={currentChatBackground}
                brandingSettings={brandingSettings}
                onOpenGifPicker={() => setIsGifPickerOpen(true)}
                onUpdateUserFontFamily={handleUpdateUserFontFamily}
            />
        )}
        {isUnreadMessagesModalOpen && (
            <UnreadMessagesModal
                isOpen={isUnreadMessagesModalOpen}
                onClose={() => setIsUnreadMessagesModalOpen(false)}
                unreadUsers={usersWithUnreadMessages}
                onReply={(user) => {
                    setIsUnreadMessagesModalOpen(false);
                    handleStartPrivateChat(user);
                }}
            />
        )}
        {isRulesModalOpen && (
            <RulesModal
                isOpen={isRulesModalOpen}
                onClose={() => setIsRulesModalOpen(false)}
                rulesText={brandingSettings.rulesText || ''}
            />
        )}
        {isGifPickerOpen && (
            <GifPickerModal
                isOpen={isGifPickerOpen}
                onClose={() => setIsGifPickerOpen(false)}
                onSelectGif={handleSendGif}
                brandingSettings={brandingSettings}
            />
        )}
        {recordingToDownload && (
            <DownloadRecordingModal 
                audioDataUrl={recordingToDownload}
                onClose={() => setRecordingToDownload(null)}
            />
        )}
         {serverForDetailedDeletion && (
            <DetailedServerDeletionModal
                server={serverForDetailedDeletion}
                rooms={roomsByServer[serverForDetailedDeletion.id] || []}
                memberCount={(serverMemberships[serverForDetailedDeletion.id] || []).length}
                onClose={() => setServerForDetailedDeletion(null)}
                onDeleteParts={handleDeleteServerParts}
                onDeleteServer={handleDeleteServer}
            />
        )}
        {adminActionTargetUser && activeServer && currentUser && (
            <AdminActionModal
                targetUser={adminActionTargetUser}
                currentUser={currentUser}
                activeServer={activeServer}
                rooms={currentRooms}
                punishmentLog={punishmentLog}
                onClose={handleCloseAdminContextMenu}
                onPromote={handlePromoteUser}
                onDemote={handleDemoteUser}
                onApplyPunishment={handleApplyPunishment}
                onRevokePunishment={handleRevokePunishment}
            />
        )}
    </div>
  );
}
