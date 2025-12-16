import React, { useState, useEffect } from 'react';
import { getItem } from '../utils/audioUtils';
import type { BrandingSettings } from '../types';

interface RulesPageProps {
    rulesText: string;
    isAdmin: boolean;
    onEnterServer: () => void;
    onOpenAdminPanel: () => void;
    brandingSettings: BrandingSettings;
    onOpenContactSupport: () => void;
}

const RulesPage: React.FC<RulesPageProps> = ({ rulesText, isAdmin, onEnterServer, onOpenAdminPanel, brandingSettings, onOpenContactSupport }) => {
    const [backgroundUrl, setBackgroundUrl] = useState<string | null>(null);

    useEffect(() => {
        let objectUrl: string | null = null;
        const loadBackground = async () => {
            try {
                const blob = await getItem('rulesPageBackground');
                if (blob) {
                    objectUrl = URL.createObjectURL(blob);
                    setBackgroundUrl(objectUrl);
                }
            } catch (e) {
                console.error("Failed to load rules page background", e);
            }
        };
        loadBackground();
        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, []);

    const titleClassName = `text-3xl sm:text-4xl font-bold mb-6 font-vazirmatn animated-gradient-text`;
    const titleStyle = backgroundUrl ? { textShadow: '0 2px 5px rgba(0,0,0,0.7)' } : {};
    const supportAvatar = brandingSettings.supportAvatar;

    return (
        <div 
            className="min-h-screen bg-white flex flex-col items-center p-4 sm:p-8 relative"
            dir="rtl"
            style={backgroundUrl ? { backgroundImage: `url(${backgroundUrl})`, backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' } : {}}
        >
            {backgroundUrl && <div className="absolute inset-0 bg-black/20"></div>}

            {(supportAvatar?.defaultUrl || supportAvatar?.hoverUrl) && (
                <button onClick={onOpenContactSupport} className="fixed top-5 left-5 z-20 flex flex-col items-center text-center focus:outline-none">
                    <h2 className="text-base font-bold support-text-animation mb-2">پشتیبانی ماتریکس مسنجر</h2>
                    <div className="support-avatar-container">
                        {supportAvatar.defaultUrl && (
                            <img src={supportAvatar.defaultUrl} alt="پشتیبانی" className="avatar-default" />
                        )}
                        {supportAvatar.hoverUrl && (
                            <img src={supportAvatar.hoverUrl} alt="پشتیبانی" className="avatar-hover" />
                        )}
                    </div>
                </button>
            )}

            <div className="relative z-10 w-full flex flex-col items-center">
                <h1 className={titleClassName} style={titleStyle}>
                    قوانین و اخبار ماتریکس مسنجر
                </h1>

                <div className="w-full max-w-4xl max-h-[22.5rem] bg-white p-6 rounded-lg border border-gray-200 shadow-sm overflow-y-auto">
                    <div
                        className="prose prose-sm max-w-none text-gray-800 font-vazirmatn"
                        dangerouslySetInnerHTML={{ __html: rulesText || "<p>هنوز قانونی تنظیم نشده است.</p>" }}
                    />
                </div>

                <div className="w-full max-w-4xl mt-6 flex justify-center">
                    {!isAdmin && (
                        <button 
                            onClick={onEnterServer}
                            className="px-8 py-3 text-lg font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-blue-300"
                        >
                            ورود به سرور اصلی
                        </button>
                    )}
                </div>
            </div>

            {isAdmin && (
                <div className="fixed bottom-5 right-5 z-20">
                    <button 
                        onClick={onOpenAdminPanel}
                        className="w-14 h-14 bg-gray-700 rounded-full flex items-center justify-center shadow-lg hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 animate-spin"
                        style={{ animationDuration: '10s' }}
                        aria-label="Open rules admin panel"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
};

export default RulesPage;
