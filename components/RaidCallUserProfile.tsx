
import React from 'react';
import type { UserProfile, CrownSettings, Server } from '../types';
import CrownIcon from './CrownIcon';

interface RaidCallUserProfileProps {
    currentUser: UserProfile;
    crownSettings: CrownSettings;
    activeServer?: Server | null;
}

const RaidCallUserProfile: React.FC<RaidCallUserProfileProps> = ({ currentUser, crownSettings, activeServer }) => {
    let levelProgress = ((currentUser.crownLevel - 1) % 5) * 20;
    if (currentUser.crownLevel >= 100 * 5) levelProgress = 100;

    let genderLabel = currentUser.gender === 'Male' ? 'مرد' : (currentUser.gender === 'Female' ? 'زن' : 'نامشخص');
    if (currentUser.adminLevel === 2 && !currentUser.gender) {
        genderLabel = 'مرد';
    }
    
    const isManager = activeServer?.managerId === currentUser.username;

    return (
        <div className="flex items-start p-3 bg-white border-b border-gray-300 h-36 shrink-0" dir="rtl">
            {/* Avatar Section */}
            <div className="w-24 h-24 ml-4 shrink-0 relative">
                {currentUser.avatarUrl ? (
                    <img 
                        src={currentUser.avatarUrl} 
                        alt="Profile" 
                        className="w-full h-full object-cover border-2 border-white shadow-md"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-700 to-black flex items-center justify-center border-2 border-white shadow-md text-white font-orbitron text-3xl">
                        {currentUser.username.charAt(0).toUpperCase()}
                    </div>
                )}
                {/* Online Status Dot */}
                <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
            </div>

            {/* Info Section */}
            <div className="flex-grow flex flex-col justify-between h-full py-1">
                <div>
                    <div className="flex items-center mb-1">
                        <span className="text-gray-500 text-sm font-bold ml-1">نام مستعار:</span>
                        <span className="text-black font-bold text-sm tracking-wide">{currentUser.displayName || currentUser.username}</span>
                        <div className="mr-2">
                             <CrownIcon level={currentUser.crownLevel} adminLevel={currentUser.adminLevel} settings={crownSettings} />
                        </div>
                    </div>
                    
                    <div className="flex items-center mb-1">
                        <span className="text-gray-500 text-sm font-bold ml-1">درجه:</span>
                        {currentUser.adminLevel === 2 ? (
                            <span className="text-xs font-bold animate-pulse-red">مالک مسنجر</span>
                        ) : isManager ? (
                            <span className="text-xs font-bold server-manager-name">مدیر سرور</span>
                        ) : currentUser.adminLevel === 1 ? (
                            <span className="text-xs font-bold text-red-600">مدیر</span>
                        ) : (
                            <span className="text-gray-800 text-xs italic">کاربر</span>
                        )}
                    </div>
                    
                    <div className="flex items-center space-x-3 space-x-reverse text-xs text-gray-700">
                        <div>
                            <span className="font-bold text-gray-500">جنسیت: </span>
                            <span>{genderLabel}</span>
                        </div>
                        {currentUser.age && (
                            <div>
                                <span className="font-bold text-gray-500">سن: </span>
                                <span>{currentUser.age}</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-1 mt-2">
                    {/* Points Row */}
                    <div className="flex items-center">
                        <span className="text-gray-600 text-xs font-bold w-12 text-left ml-2">ماین طلا:</span>
                        <span className="text-blue-800 font-bold text-sm ml-1">{Math.floor(currentUser.coins || 0).toLocaleString()}</span>
                        <div className="flex space-x-0.5 space-x-reverse">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M8.433 7.418c.158-.103.346-.195.574-.277a6.213 6.213 0 014.223.376c.24.1.47.248.67.433.1.093.187.202.25.324a3.18 3.18 0 01.325 1.076c.03.244.017.496-.028.742a5.412 5.412 0 01-.264 1.258c-.1.25-.23.488-.388.71a4.23 4.23 0 01-.904 1.01c-.24.21-.504.39-.78.537a6.213 6.213 0 01-4.223-.376c-.24-.1-.47-.248-.67-.433-.1-.093-.187-.202-.25-.324a3.18 3.18 0 01-.325-1.076c-.03-.244-.017-.496.028-.742a5.412 5.412 0 01.264-1.258c.1-.25.23-.488-.388-.71a4.23 4.23 0 01.904-1.01c.24-.21.504.39.78-.537z" />
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.685 5.075A7.001 7.001 0 0110 3a7.001 7.001 0 015.315 2.075l-1.079.888A5.002 5.002 0 0010 5a5.002 5.002 0 00-4.236.963l-1.079-.888zM5.764 13.037a5.002 5.002 0 004.236.963 5.002 5.002 0 004.236-.963l1.079.888A7.001 7.001 0 0110 17a7.001 7.001 0 01-5.315-2.075l1.079-.888z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>

                    {/* Level Row */}
                    <div className="flex items-center">
                        <span className="text-gray-600 text-xs font-bold w-12 text-left ml-2">سطح:</span>
                        <span className="text-gray-800 text-xs font-bold ml-2">{currentUser.crownLevel}</span>
                        {/* Progress Bar */}
                        <div className="w-32 h-3 bg-gray-200 rounded-full border border-gray-300 overflow-hidden relative shadow-inner">
                            <div 
                                className="h-full bg-gradient-to-b from-green-400 to-green-600" 
                                style={{ width: `${levelProgress}%` }}
                            ></div>
                            {/* Gloss effect */}
                            <div className="absolute top-0 left-0 w-full h-1.5 bg-white/30 rounded-t-full"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RaidCallUserProfile;
