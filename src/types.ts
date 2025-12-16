
export type Message = {
  id: string;
  username: string;
  text: string;
  audioData?: string; // base64 encoded audio data URL
  imageData?: string; // base64 encoded image data URL
  fileData?: {
    name: string;
    size: number; // in bytes
    indexedDbKey: string;
  };
  // FIX: Add timestamp property to support message expiration logic.
  timestamp?: number;
};

export type IconSetting = {
  url: string;
  size: number; // in pixels
};

export type BrandingSettings = {
  customLogoUrl: string; // base64 image URL
  assistantLogoUrl?: string; // base64 image URL
  assistantLogoVersion?: number;
  serverBannerUrl?: string; // base64 image URL
  topBarLogoUrl?: string; // base64 image URL for top menu bar
  topBarBackgroundUrl?: string; // base64 image URL for top menu bar background
  loginLogoUrl?: string; // Large logo for login screen
  chatBackgrounds?: Record<string, boolean>; // Slot '1' to '30' -> true if set in IndexedDB
  backgroundRotationInterval?: number; // in hours
  icons?: {
    settings?: IconSetting;
    goldCoin?: IconSetting;
    friends?: IconSetting;
    mail?: IconSetting;
    addServer?: IconSetting;
    discover?: IconSetting;
    // FIX: Add verifiedServer icon type.
    verifiedServer?: IconSetting;
    // FIX: Add animatedSmileys for GIF picker icon
    animatedSmileys?: IconSetting;
    uploadImage?: IconSetting;
    uploadFile?: IconSetting;
  };
  // FIX: Add missing rulesText property to BrandingSettings type.
  rulesText?: string;
  // FIX: Add gifs property for GIF picker feature
  gifs?: Record<string, boolean>;
  // FIX: Add supportAvatar property for the new feature.
  supportAvatar?: {
    defaultUrl?: string;
    hoverUrl?: string;
  };
};


export type Server = {
  id: string;
  name: string;
  ownerId: string; // username of owner
  iconUrl?: string; // base64 image URL
  bannerUrl?: string; // base64 image URL for discover page
  bannerUrlLink?: string;
  description?: string;
  creationDate: string;
  level: number;
  experience: number;
  orderId: number;
  nameColor?: string;
  randomNameColor?: boolean;
  bannerAnimationEnabled?: boolean;
  // FIX: Add isVerified property for server verification status.
  isVerified?: boolean;
  // FIX: Add managerId property to support server manager role.
  managerId?: string;
};

export type Room = {
  id: string;
  name:string;
  serverId?: string;
  parentId?: string;
  categoryId?: string;
  isTopic?: boolean;
  type?: 'channel' | 'dm';
  members?: string[];
  minAdminLevel?: number;
  imageUrl?: string; // base64 image URL for channel banner
  orderId: number;
  backgroundColor?: string;
  // FIX: Add missing properties for queue and lock features
  isLocked?: boolean;
  password?: string;
  chatMode?: 'free' | 'queue';
  speakDuration?: number; // in seconds
  voiceQueue?: string[];
  currentSpeaker?: {
    username: string;
    startTime: number; // timestamp
  };
};

export type UserRole = 'channelManager' | 'presenter';

export type PunishmentType = 'MUTE_VOICE' | 'MUTE_CHAT' | 'BAN_FROM_CHANNEL' | 'KICK_FROM_SERVER' | 'BAN_WEBCAM' | 'BAN_SCREENSHARE' | 'REMOVE_FROM_QUEUE' | 'MOVE_USER';

export type PunishmentLogEntry = {
    id: string;
    targetUsername: string;
    adminUsername: string;
    action: PunishmentType;
    serverId: string;
    timestamp: number;
    channelId?: string; // for channel-specific actions
    details?: string; // e.g., target channel for MOVE_USER
    revoked: boolean;
};


export type UserProfile = {
  username: string; // Login ID, immutable
  displayName?: string; // Mutable display name
  crownLevel: number;
  lastActivityDate: string; // ISO string format
  consecutiveDays: number;
  adminLevel: number; // 0: user, 1: moderator, 2: admin
  isMuted?: boolean;
  avatarUrl?: string;
  totalOnlineTime?: number; // Total online time in seconds
  coins?: number;
  email?: string;
  gender?: 'Male' | 'Female';
  age?: string;
  fontFamily?: string;
  forceOnline?: boolean;
  isMulti?: boolean;
  points?: number;
  pointsGivenBy?: string[];
  serverRoles?: Record<string, UserRole | null>; // key is serverId
  // FIX: Add missing properties for user ban statuses to resolve type errors in ChatInput.tsx.
  isChatBanned?: boolean;
  isWebcamBanned?: boolean;
  isScreenshareBanned?: boolean;
  bannedFromChannels?: string[]; // array of room IDs
  bannedFromServers?: string[]; // array of server IDs
  isBannedFromQueue?: boolean;
};

export type CrownSettings = {
  daysPerLevel: number;
  crownSize: number;
  crownImages: Record<string, string>; // Maps level number to base64 image URL
  superAdminCrownUrl?: string;
  infinityBadgeUrl?: string;
  superAdminCrownSize?: number;
  infinityBadgeSize?: number;
};

export type VideoStream = {
  id: string; // e.g., `${username}-camera`
  stream: MediaStream;
  username: string;
  displayName?: string;
  type: 'camera' | 'screen';
  isLocal: boolean;
};

export type LiveAudioStream = {
  username: string;
  stream: MediaStream;
};

export type SystemSettings = {
  // General
  autoSignIn: boolean;
  startOnStartup: boolean;
  alwaysOnTop: boolean;
  disableAutoVolume: boolean;
  enableAwayTimer: boolean;
  awayAfterMinutes: number;
  busyOnFullScreen: boolean;
  closeAction: 'minimize' | 'exit';
  
  // Audio
  inputDevice: string;
  outputDevice: string;
  inputVolume: number;
  outputVolume: number;
  
  // Voice
  chatMode: 'free' | 'ptt' | 'queue';
  pttKey: string;
  // FIX: Add pttKeySecondary to SystemSettings type.
  pttKeySecondary?: string;
  noiseSuppression: boolean;
  echoCancellation: boolean;
  // FIX: Add micSensitivity to SystemSettings type.
  micSensitivity: number;
  
  // Privacy
  allowStrangerDms: boolean;
  showOnlineStatus: boolean;
  
  // Sounds
  disableAllSounds: boolean;
  
  // Overlay
  enableOverlay: boolean;
  showFps: boolean;

  // Facebook
  facebookConnected: boolean;

  // Cleanup
  // FIX: Add missing properties for cleanup settings to resolve type errors.
  autoCleanupEnabled: boolean;
  cleanupIntervalHours: number;
};

export type LevelingSettings = {
  baseXpPerMinute: number;
  ageBonusMultiplier: number; // per day
  memberBonusMultiplier: number; // per member
  activityBonusMax: number;
  nextLevelExponent: number; // base * level^exponent
  baseXpForLevel: number;
};

export type GoldSettings = {
  coinsPerHour: number;
};

export interface DeletionParts {
    profile?: boolean;
    members?: boolean;
    rooms?: boolean;
    messages?: boolean;
}

export type SupportTicket = {
  id: string;
  timestamp: number;
  read: boolean;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  message: string;
};
