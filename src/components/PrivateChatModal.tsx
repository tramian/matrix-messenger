
import React, { useState, useEffect, useRef } from 'react';
import type { UserProfile, Message, CrownSettings, SystemSettings, BrandingSettings } from '../types';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

interface PrivateChatModalProps {
    currentUser: UserProfile;
    targetUser: UserProfile;
    onClose: () => void;
    messagesByRoom: Record<string, Message[]>;
    onSendMessage: (text: string) => void;
    onSendAudio: (file: File) => void;
    onSendImage: (file: File) => void;
    onSendFile: (file: File) => void;
    crownSettings: CrownSettings;
    isMicGloballyMuted: boolean;
    systemSettings: SystemSettings;
    onUpdateSystemSettings: (settings: Partial<SystemSettings>) => void;
    chatBackgroundUrl: string | null;
    brandingSettings: BrandingSettings;
    onOpenGifPicker: () => void;
    onUpdateUserFontFamily: (font: string) => void;
}

const PrivateChatModal: React.FC<PrivateChatModalProps> = ({
    currentUser, targetUser, onClose, messagesByRoom, onSendMessage, onSendAudio, onSendImage, onSendFile, crownSettings, isMicGloballyMuted, systemSettings, onUpdateSystemSettings,
    chatBackgroundUrl,
    brandingSettings,
    onOpenGifPicker,
    onUpdateUserFontFamily
}) => {
    const [dmRoomId, setDmRoomId] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const members = [currentUser.username, targetUser.username].sort();
        setDmRoomId(`dm-${members.join('-')}`);
    }, [currentUser.username, targetUser.username]);

    const messages = dmRoomId ? messagesByRoom[dmRoomId] || [] : [];
    const allUsers = { [currentUser.username]: currentUser, [targetUser.username]: targetUser };

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);
    
    const handleSend = (text: string) => {
        if (dmRoomId) {
            onSendMessage(text);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] animate-fade-in"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-[600px] h-[600px] flex flex-col"
                onClick={e => e.stopPropagation()}
                dir="rtl"
            >
                <div className="p-3 border-b border-gray-200 flex items-center justify-between shrink-0 bg-gray-50 rounded-t-lg">
                    <div className="flex items-center gap-3">
                        <img
                            src={targetUser.avatarUrl || `https://ui-avatars.com/api/?name=${targetUser.displayName || targetUser.username}&background=random`}
                            alt={targetUser.displayName || targetUser.username}
                            className="w-10 h-10 rounded-full object-cover"
                        />
                        <h2 className="text-md font-bold text-gray-800">{targetUser.displayName || targetUser.username}</h2>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                
                <div 
                    ref={chatContainerRef} 
                    className={`flex-grow p-4 overflow-y-auto space-y-4 relative ${!chatBackgroundUrl && 'bg-gray-50'}`}
                    style={chatBackgroundUrl ? { backgroundImage: `url(${chatBackgroundUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}
                >
                    {messages.map((msg) => (
                        <ChatMessage
                            key={msg.id}
                            message={msg}
                            userProfile={allUsers[msg.username]}
                            isCurrentUser={msg.username === currentUser.username}
                            crownSettings={crownSettings}
                            onViewProfile={() => {}}
                            isDeafened={false}
                            outputVolume={systemSettings.outputVolume}
                            activeServer={null}
                        />
                    ))}
                </div>

                <div className="flex-shrink-0">
                    <ChatInput
                        onSendTextMessage={handleSend}
                        onSendImage={onSendImage}
                        onSendAudio={onSendAudio}
                        onSendFile={onSendFile}
                        onRecordingFinished={() => alert("ارسال صدا در چت خصوصی هنوز فعال نشده است.")}
                        isCameraOn={false}
                        isScreenSharing={false}
                        onToggleCamera={() => {}}
                        onToggleScreenShare={() => {}}
                        currentUser={currentUser}
                        isMicGloballyMuted={isMicGloballyMuted}
                        activeRoom={null}
                        activeServer={null}
                        onJoinQueue={() => {}}
                        onLeaveQueue={() => {}}
                        isFreeMicModeActive={false}
                        onToggleFreeMicMode={() => {}}
                        systemSettings={systemSettings}
                        onUpdateSystemSettings={onUpdateSystemSettings}
                        onOpenGifPicker={onOpenGifPicker}
                        brandingSettings={brandingSettings}
                        onUpdateUserFontFamily={onUpdateUserFontFamily}
                    />
                </div>
            </div>
        </div>
    );
};

export default PrivateChatModal;
