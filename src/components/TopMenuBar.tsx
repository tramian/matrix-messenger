import React, { useEffect, useState } from 'react';
import type { BrandingSettings } from '../types';
import { getItem } from '../utils/audioUtils';
import PingIndicator from './PingIndicator';

interface TopMenuBarProps {
    onOpenSystemSettings?: () => void;
    brandingSettings: BrandingSettings;
    friendsCount: number;
    onOpenFriends: () => void;
    onOpenMail: () => void;
    unreadDmsCount: number;
    coinsCount: number;
    onOpenRules: () => void;
}

const TopMenuBar: React.FC<TopMenuBarProps> = ({ onOpenSystemSettings, brandingSettings, friendsCount, onOpenFriends, onOpenMail, unreadDmsCount, coinsCount, onOpenRules }) => {
  const [bgImage, setBgImage] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | undefined;

    const loadBg = async () => {
        if (brandingSettings.topBarBackgroundUrl?.startsWith('indexeddb')) {
            try {
                const blob = await getItem('topBarBackground');
                if (blob) {
                    objectUrl = URL.createObjectURL(blob);
                    setBgImage(objectUrl);
                }
            } catch (e) {
                console.error("Failed to load top bar background from DB", e);
            }
        } 
        else if (brandingSettings.topBarBackgroundUrl) {
            setBgImage(brandingSettings.topBarBackgroundUrl);
        } else {
            setBgImage(null);
        }
    };

    loadBg();

    return () => {
        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }
    };
  }, [brandingSettings.topBarBackgroundUrl]);

  const bgStyle = bgImage 
    ? { backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : {};
  
  const bgClass = bgImage
    ? 'bg-no-repeat bg-[#2F71D3]' 
    : 'bg-gradient-to-b from-[#7FB2F0] to-[#2F71D3]';

    const friendsIcon = brandingSettings.icons?.friends;
    const mailIcon = brandingSettings.icons?.mail;
    const goldCoinIcon = brandingSettings.icons?.goldCoin;
    const settingsIcon = brandingSettings.icons?.settings;

  return (
    <div className={`h-[34px] ${bgClass} flex items-end justify-between px-2 shadow-sm border-b border-[#1E5095] select-none z-50 relative shrink-0`} style={bgStyle} dir="ltr">
        <div className="flex items-end h-full">
            <div className="flex items-center mb-1 ml-4">
                 {brandingSettings.topBarLogoUrl ? (
                     <img src={brandingSettings.topBarLogoUrl} className="h-5 object-contain drop-shadow-sm" alt="App Logo" />
                 ) : (
                     <div className="flex items-center">
                        <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center mr-1 shadow-sm border border-white">
                            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        </div>
                        <span className="font-sans font-bold text-white text-sm shadow-black drop-shadow-sm">Matrix Messenger</span>
                     </div>
                 )}
            </div>
             <button onClick={onOpenFriends} className="flex items-center mb-1 ml-4 h-[25px] px-3 bg-black/20 rounded-t-md border-b-2 border-transparent hover:border-white/50 transition-all">
                {friendsIcon?.url ? (
                    <img src={friendsIcon.url} alt="Friends" style={{ height: `${friendsIcon.size}px`, width: `${friendsIcon.size}px`}} />
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
                    </svg>
                )}
                <span className="text-white text-xs font-bold mx-2">دوستان من</span>
                <span className="bg-blue-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">{friendsCount}</span>
            </button>
            <button onClick={onOpenMail} className="flex items-center mb-1 ml-2 h-[25px] px-3 bg-black/20 rounded-t-md border-b-2 border-transparent hover:border-white/50 transition-all">
                {mailIcon?.url ? (
                    <img src={mailIcon.url} alt="Mail" style={{ height: `${mailIcon.size}px`, width: `${mailIcon.size}px`}} />
                ) : (
                    <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>
                )}
                <span className="text-white text-xs font-bold mx-2">نامه های من</span>
                <span className={`${unreadDmsCount > 0 ? 'bg-red-600' : 'bg-blue-500'} text-white text-xs font-bold px-1.5 py-0.5 rounded-full`}>
                    {unreadDmsCount}
                </span>
            </button>
        </div>

        <div className="flex items-end h-full">
            <button className="flex items-center mb-1 ml-4 h-[25px] px-3 bg-black/20 rounded-t-md border-b-2 border-transparent hover:border-white/50 transition-all">
                {goldCoinIcon?.url ? (
                    <img src={goldCoinIcon.url} alt="Gold Coin" style={{ height: `${goldCoinIcon.size}px`, width: `${goldCoinIcon.size}px`}} />
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-300" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M8.433 7.418c.158-.103.346-.195.574-.277a6.213 6.213 0 014.223.376c.24.1.47.248.67.433.1.093.187.202.25.324a3.18 3.18 0 01.325 1.076c.03.244.017.496-.028.742a5.412 5.412 0 01-.264 1.258c-.1.25-.23.488-.388.71a4.23 4.23 0 01-.904 1.01c-.24.21-.504.39-.78.537a6.213 6.213 0 01-4.223-.376c-.24-.1-.47-.248-.67-.433-.1-.093-.187-.202-.25-.324a3.18 3.18 0 01-.325-1.076c-.03-.244-.017-.496.028-.742a5.412 5.412 0 01.264-1.258c.1-.25.23-.488-.388-.71a4.23 4.23 0 01.904-1.01c.24-.21.504.39.78-.537z" />
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.685 5.075A7.001 7.001 0 0110 3a7.001 7.001 0 015.315 2.075l-1.079.888A5.002 5.002 0 0010 5a5.002 5.002 0 00-4.236.963l-1.079-.888zM5.764 13.037a5.002 5.002 0 004.236.963 5.002 5.002 0 004.236-.963l1.079.888A7.001 7.001 0 0110 17a7.001 7.001 0 01-5.315-2.075l1.079-.888z" clipRule="evenodd" />
                    </svg>
                )}
                <span className="text-white text-xs font-bold mx-2">سکه های ماین شده</span>
                <span className="bg-yellow-500 text-black text-xs font-bold px-1.5 py-0.5 rounded-full">{Math.floor(coinsCount)}</span>
            </button>
            <button 
                onClick={onOpenSystemSettings}
                className="flex items-center mb-1.5 ml-2 p-1 bg-black/20 rounded-md border border-white/20 hover:bg-black/40 transition-colors"
                title="تنظیمات سیستم"
            >
                {settingsIcon?.url ? (
                    <img 
                        src={settingsIcon.url} 
                        alt="Settings" 
                        className="object-contain" 
                        style={{ height: `${settingsIcon.size}px`, width: `${settingsIcon.size}px` }} 
                    />
                ) : (
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                )}
            </button>
            <div className="flex items-center mb-1.5 bg-black/10 backdrop-blur-sm rounded-md px-2 py-0.5 border border-white/20">
                <PingIndicator />
            </div>
        </div>
    </div>
  );
};

export default TopMenuBar;
