import React, { useRef, useEffect, useState } from 'react';
import type { Message, UserProfile, CrownSettings, Server } from '../types';
import CrownIcon from './CrownIcon';
import { getItem } from '../utils/audioUtils';

interface ChatMessageProps {
  message: Message;
  userProfile?: UserProfile;
  isCurrentUser: boolean;
  crownSettings: CrownSettings;
  onViewProfile: (user: UserProfile) => void;
  isDeafened: boolean;
  outputVolume: number;
  activeServer?: Server | null;
}

const UserIcon: React.FC<{userProfile: UserProfile}> = ({userProfile}) => {
    if (userProfile.avatarUrl) {
      return (
        <div className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-110">
          <img src={userProfile.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full object-cover" />
        </div>
      );
    }
  
    return (
      <div className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-110">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-blue-500`}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
          </div>
      </div>
    );
};

const AudioPlayer: React.FC<{ audioData: string; isMuted: boolean; volume: number }> = ({ audioData, isMuted, volume }) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [audioSrc, setAudioSrc] = useState<string>('');
    const objectUrlRef = useRef<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        const loadAudio = async () => {
            if (audioData.startsWith('indexeddb:')) {
                try {
                    const key = audioData.split(':')[1];
                    const blob = await getItem(key);
                    if (blob && isMounted) {
                        const url = URL.createObjectURL(blob);
                        objectUrlRef.current = url;
                        setAudioSrc(url);
                    }
                } catch (error) {
                    console.error("Failed to load audio from IndexedDB", error);
                    if (isMounted) {
                        setAudioSrc(''); // Or some error state
                    }
                }
            } else {
                // It's a regular data URL or external URL
                setAudioSrc(audioData);
            }
        };

        loadAudio();

        return () => {
            isMounted = false;
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
                objectUrlRef.current = null;
            }
        };
    }, [audioData]);


    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = isMuted;
            audioRef.current.volume = volume / 100;
        }
    }, [isMuted, volume]);

    if (!audioSrc) {
        return <div className="text-sm text-gray-500">در حال بارگذاری موزیک...</div>;
    }

    return (
        <audio ref={audioRef} controls src={audioSrc} className="max-w-xs" />
    );
};


const ChatMessage: React.FC<ChatMessageProps> = ({ message, userProfile, isCurrentUser, crownSettings, onViewProfile, isDeafened, outputVolume, activeServer }) => {
  if (!userProfile) {
    return null; // Don't render message if user profile is not found
  }

  const name = userProfile.displayName || userProfile.username || 'User';
  
  const isManagerOfActiveServer = activeServer?.managerId === userProfile.username;
  const isSuperAdmin = userProfile.adminLevel === 2;
  const isModerator = userProfile.adminLevel === 1;

  let nameClasses = 'font-bold text-sm';
  const nameStyles: React.CSSProperties = isSuperAdmin ? { textShadow: '0 1px 2px rgba(0,0,0,0.8)' } : {};

  if (isSuperAdmin) {
      nameClasses += ' text-red-500';
  } else if (isManagerOfActiveServer) {
      nameClasses += ' server-manager-name';
  } else if (isModerator) {
      nameClasses += ' text-red-600';
  } else if (isCurrentUser) {
      nameClasses += ' text-blue-600';
  } else {
      nameClasses += ' text-purple-600';
  }

  const containerClasses = isSuperAdmin
    ? `flex items-start gap-4 py-3 px-4`
    : `flex items-start gap-4 py-3 px-4 rounded-lg transition-colors bg-white/70 hover:bg-white/90 backdrop-blur-sm shadow-sm`;
  
  const textStyles: React.CSSProperties = {
      ...(isSuperAdmin ? { textShadow: '0 1px 3px rgba(0,0,0,0.9), 0 0 1px rgba(0,0,0,0.9)' } : {}),
      ...(userProfile.fontFamily ? { fontFamily: userProfile.fontFamily } : {})
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileDownload = async () => {
    if (!message.fileData) return;
    try {
        const blob = await getItem(message.fileData.indexedDbKey);
        if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = message.fileData.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } else {
            alert('فایل پیدا نشد. ممکن است منقضی شده باشد.');
        }
    } catch (error) {
        console.error("Error downloading file from IndexedDB", error);
        alert('خطا در هنگام دانلود فایل.');
    }
  };


  return (
    <div className={`${containerClasses} group`}>
      {/* FIX: Make avatar clickable to view profile */}
      <button onClick={() => onViewProfile(userProfile)} className="shrink-0">
        <UserIcon userProfile={userProfile} />
      </button>
      <div className="flex-grow pt-1">
          <div className="flex items-center">
            {/* FIX: Make name clickable to view profile */}
            <button onClick={() => onViewProfile(userProfile)} className="flex items-center">
                <p className={nameClasses} style={nameStyles}>{name}</p>
                <div className="mr-1 shrink-0 flex items-center justify-center">
                  <CrownIcon level={userProfile.crownLevel} adminLevel={userProfile.adminLevel} settings={crownSettings} />
                </div>
            </button>
          </div>
          <div className={`leading-relaxed whitespace-pre-wrap mt-1 space-y-2 text-base ${isSuperAdmin ? 'text-white' : 'text-gray-800'}`}>
            {message.text.trim() && <p style={textStyles}>{message.text}</p>}
            {message.imageData && (
                <div className="relative mt-2 max-w-sm group">
                    <img src={message.imageData} alt="Uploaded content" className="rounded-lg border border-gray-200 max-h-80 object-contain" />
                    <a
                        href={message.imageData}
                        download={`matrix-image-${message.id}.png`}
                        className="absolute top-2 right-2 p-1.5 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100"
                        title="دانلود عکس"
                        aria-label="دانلود عکس"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </a>
                </div>
            )}
            {message.audioData && <AudioPlayer audioData={message.audioData} isMuted={isDeafened} volume={outputVolume} />}
            {message.fileData && (
                <div className="mt-2 p-3 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-between max-w-sm">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-gray-200 rounded-lg">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                           </svg>
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">{message.fileData.name}</p>
                            <p className="text-xs text-gray-500">{formatFileSize(message.fileData.size)}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleFileDownload}
                        className="p-2 bg-gray-200 rounded-full text-gray-600 hover:bg-gray-300 transition-colors"
                        title="دانلود فایل"
                        aria-label="دانلود فایل"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            )}
          </div>
      </div>
    </div>
  );
};

export default ChatMessage;