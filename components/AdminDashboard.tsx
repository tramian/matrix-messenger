

import React, { useState, useMemo } from 'react';
import type { UserProfile, CrownSettings, BrandingSettings, Server, LevelingSettings, GoldSettings, Room, DeletionParts, SystemSettings } from '../types';
import CrownIcon from './CrownIcon';
import CrownsManagement from './CrownsManagement';
import BrandingManagement from './BrandingManagement';
import BackgroundsManagement from './BackgroundsManagement';
import ServerLevelManagement from './ServerLevelManagement';
import GoldManagement from './GoldManagement';
import IconManagement from './IconManagement';
import VerificationManagement from './VerificationManagement';
import ServerDeletionManagement from './ServerDeletionManagement';
import GifManagement from './GifManagement';
import CleanupManagement from './CleanupManagement';
import MultiAccountManagement from './MultiAccountManagement';
import ServerManagerManagement from './ServerManagerManagement';

interface AdminDashboardProps {
    currentUser: UserProfile;
    allUsers: Record<string, UserProfile>;
    bannedUsers: string[];
    onlineUsers: UserProfile[];
    onSwitchToChat: () => void;
    onUnbanUser: (username: string) => void;
    onSetCrownLevel: (username: string, level: number) => void;
    onResetUserCoinsAndTime: (username: string) => void;
    crownSettings: CrownSettings;
    onUpdateCrownSettings: (settings: CrownSettings) => void;
    brandingSettings: BrandingSettings;
    onUpdateBrandingSettings: (settings: Partial<BrandingSettings>) => void;
    servers: Server[];
    levelingSettings: LevelingSettings;
    onUpdateServers: (updatedServers: Server[]) => void;
    onUpdateLevelingSettings: (settings: LevelingSettings) => void;
    onViewProfile: (user: UserProfile) => void;
    goldSettings: GoldSettings;
    onUpdateGoldSettings: (settings: GoldSettings) => void;
    onSetUserCoins: (username: string, amount: number) => void;
    onResetAllCoins: () => void;
    onMuteToggle: (username: string) => void;
    onBanUser: (username: string) => void;
    onSetAdminLevel: (username: string, level: number) => void;
    onDeleteServer: (serverId: string) => void;
    onDeleteServerParts: (serverId: string, parts: DeletionParts) => void;
    roomsByServer: Record<string, Room[]>;
    serverMemberships: Record<string, string[]>;
    systemSettings: SystemSettings;
    onUpdateSystemSettings: (settings: Partial<SystemSettings>) => void;
    onManualCleanup: () => void;
    // FIX: Add missing 'onUpdateMultiAccount' prop to AdminDashboardProps interface.
    onUpdateMultiAccount: (username: string, data: Partial<UserProfile>) => void;
    onSetMultiAccountPassword: (username: string, password: string) => void;
    onSetAllMultiOnline: () => void;
    onSetAllMultiOffline: () => void;
}

const StatCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-white p-6 rounded-lg shadow-lg flex items-center space-x-4 border border-gray-200">
        <div className="p-3 bg-gray-100 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

const AdminDashboard: React.FC<AdminDashboardProps> = ({
    currentUser,
    allUsers,
    bannedUsers,
    onlineUsers,
    onSwitchToChat,
    onUnbanUser,
    onSetCrownLevel,
    onResetUserCoinsAndTime,
    crownSettings,
    onUpdateCrownSettings,
    brandingSettings,
    onUpdateBrandingSettings,
    servers,
    levelingSettings,
    onUpdateServers,
    onUpdateLevelingSettings,
    onViewProfile,
    goldSettings,
    onUpdateGoldSettings,
    onSetUserCoins,
    onResetAllCoins,
    onMuteToggle,
    onBanUser,
    onSetAdminLevel,
    onDeleteServer,
    onDeleteServerParts,
    roomsByServer,
    serverMemberships,
    systemSettings,
    onUpdateSystemSettings,
    onManualCleanup,
    onUpdateMultiAccount,
    onSetMultiAccountPassword,
    onSetAllMultiOnline,
    onSetAllMultiOffline,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [adminView, setAdminView] = useState<'users' | 'crowns' | 'branding' | 'backgrounds' | 'lvl' | 'gold' | 'icons' | 'verified' | 'delete' | 'gif' | 'clearData' | 'multi' | 'manager'>('users');

    const filteredUsers = useMemo(() => {
        return Object.values(allUsers).filter((user: UserProfile) =>
            user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.displayName || '').toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a: UserProfile, b: UserProfile) => b.adminLevel - a.adminLevel);
    }, [allUsers, searchTerm]);

    const getAdminLevelName = (level: number) => {
        if (level === 2) return 'مالک مسنجر';
        if (level === 1) return 'مدیر';
        return 'کاربر';
    };

    const handleCrownLevelChange = (e: React.FocusEvent<HTMLInputElement> | React.KeyboardEvent<HTMLInputElement>, user: UserProfile) => {
        if (e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') {
            return;
        }

        const newLevel = parseInt(e.currentTarget.value, 10);

        if (!isNaN(newLevel) && newLevel >= 1 && newLevel <= 500) {
            if (user.crownLevel !== newLevel) {
                onSetCrownLevel(user.username, newLevel);
            }
        } else {
            e.currentTarget.value = user.crownLevel.toString();
        }
        
        if (e.type === 'keydown') {
            e.currentTarget.blur();
        }
    };

    const navButtonStyle = (view: typeof adminView) =>
    `px-4 py-2 rounded-md font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-100 ${
      adminView === view
        ? 'bg-blue-600 text-white'
        : 'bg-white text-gray-700 hover:bg-gray-200'
    }`;


    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="flex flex-col sm:flex-row justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-4 sm:mb-0">پنل کنترل مدیریت</h1>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                        <span className="text-red-600 font-bold font-serif text-sm sm:text-base animate-pulse text-center sm:text-right" style={{ textShadow: '0 0 1px rgba(220, 38, 38, 0.3)' }}>
                            برنامه نویسی شده توسط مهندس محمد عزیز حسینی نقوی
                        </span>
                        <button
                            onClick={onSwitchToChat}
                            className="px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-2 shrink-0"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                            </svg>
                            <span>رفتن به چت</span>
                        </button>
                    </div>
                </header>
                
                <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-gray-200 pb-4">
                    <button onClick={() => setAdminView('users')} className={navButtonStyle('users')}>
                        مدیریت کاربران
                    </button>
                    <button onClick={() => setAdminView('manager')} className={navButtonStyle('manager')}>
                        مدیر سرور
                    </button>
                    <button onClick={() => setAdminView('multi')} className={navButtonStyle('multi')}>
                        مولتی
                    </button>
                    <button onClick={() => setAdminView('crowns')} className={navButtonStyle('crowns')}>
                        مدیریت تاج‌ها
                    </button>
                    <button onClick={() => setAdminView('branding')} className={navButtonStyle('branding')}>
                        مدیریت برندینگ
                    </button>
                    <button onClick={() => setAdminView('backgrounds')} className={navButtonStyle('backgrounds')}>
                        بگراند
                    </button>
                    <button onClick={() => setAdminView('lvl')} className={navButtonStyle('lvl')}>
                        LVL
                    </button>
                    <button onClick={() => setAdminView('gold')} className={navButtonStyle('gold')}>
                        طلا
                    </button>
                     <button onClick={() => setAdminView('icons')} className={navButtonStyle('icons')}>
                        آیکن‌ها
                    </button>
                    <button onClick={() => setAdminView('verified')} className={navButtonStyle('verified')}>
                        تیک
                    </button>
                    <button onClick={() => setAdminView('delete')} className={navButtonStyle('delete')}>
                        حذف
                    </button>
                    <button onClick={() => setAdminView('gif')} className={navButtonStyle('gif')}>
                        گیف
                    </button>
                    <button onClick={() => setAdminView('clearData')} className={navButtonStyle('clearData')}>
                        پاک کردن اطلاعات
                    </button>
                </div>

                {adminView === 'users' && (
                  <div className="animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <StatCard title="کل کاربران" value={Object.keys(allUsers).length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                        <StatCard title="کاربران آنلاین" value={onlineUsers.length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-2.829a5 5 0 010-7.07m7.072 0a5 5 0 010 7.07M12 12h.01" /></svg>} />
                        <StatCard title="کاربران مسدود" value={bannedUsers.length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.367zM14.89 13.477L6.524 5.11A6 6 0 0114.89 13.477zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" /></svg>} />
                    </div>
                    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                        <div className="flex flex-col sm:flex-row justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-gray-900 mb-3 sm:mb-0">لیست کاربران</h2>
                            <input
                                type="text"
                                placeholder="جستجوی کاربر..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full sm:w-64 bg-gray-100 text-gray-900 rounded-md p-2 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            />
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">کاربر</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">سطح تاج</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">وضعیت</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredUsers.map((user) => (
                                        <tr 
                                            key={user.username}
                                            onClick={() => onViewProfile(user)}
                                            className="cursor-pointer hover:bg-gray-50 transition-colors"
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="shrink-0 h-10 w-10">
                                                        <div className="h-10 w-10 rounded-full flex items-center justify-center bg-blue-600 text-white font-bold">{user.username.charAt(0).toUpperCase()}</div>
                                                    </div>
                                                    <div className="mr-4">
                                                        <div className={`text-sm font-medium ${user.adminLevel === 2 ? 'text-red-600 font-bold' : (user.adminLevel === 1 ? 'text-red-600 font-bold' : 'text-gray-900')}`}>
                                                            {user.displayName || user.username}
                                                        </div>
                                                        <div className="text-sm text-gray-500">{user.username}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
                                                     <CrownIcon level={user.crownLevel} adminLevel={user.adminLevel} settings={crownSettings} />
                                                     <input 
                                                        type="number" 
                                                        defaultValue={user.crownLevel}
                                                        min={1} max={500}
                                                        onBlur={(e) => handleCrownLevelChange(e, user)}
                                                        onKeyDown={(e) => handleCrownLevelChange(e, user)}
                                                        className="w-16 ml-2 bg-gray-100 text-gray-900 rounded-md p-1 border border-gray-300 text-center"
                                                        disabled={user.adminLevel === 2}
                                                     />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                {onlineUsers.some(onlineUser => onlineUser.username === user.username) ? (
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                        آنلاین
                                                    </span>
                                                ) : (
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                                        آفلاین
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {bannedUsers.map(username => (
                                         <tr key={username} className="bg-red-50">
                                             <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500">{username}</td>
                                             <td colSpan={2} className="px-6 py-4 whitespace-nowrap text-sm text-red-600 text-right">
                                                این کاربر مسدود شده است.
                                                <button onClick={() => onUnbanUser(username)} className="text-green-600 hover:text-green-800 mr-4 font-bold">لغو مسدودیت</button>
                                             </td>
                                         </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                  </div>
                )}
                 {adminView === 'manager' && (
                    <ServerManagerManagement
                        servers={servers}
                        allUsers={Object.values(allUsers)}
                        onUpdateServers={onUpdateServers}
                    />
                 )}
                 {adminView === 'multi' && (
                    <MultiAccountManagement
                        allUsers={allUsers}
                        crownSettings={crownSettings}
                        onSetCrownLevel={onSetCrownLevel}
                        onUpdateMultiAccount={onUpdateMultiAccount}
                        onSetMultiAccountPassword={onSetMultiAccountPassword}
                        onSetAllMultiOnline={onSetAllMultiOnline}
                        onSetAllMultiOffline={onSetAllMultiOffline}
                    />
                 )}
                 {adminView === 'crowns' && (
                    <CrownsManagement 
                        crownSettings={crownSettings}
                        onUpdateSettings={onUpdateCrownSettings}
                    />
                 )}
                 {adminView === 'branding' && (
                    <BrandingManagement 
                        brandingSettings={brandingSettings}
                        onUpdateSettings={onUpdateBrandingSettings}
                    />
                 )}
                 {adminView === 'backgrounds' && (
                    <BackgroundsManagement 
                        brandingSettings={brandingSettings}
                        onUpdateSettings={onUpdateBrandingSettings}
                    />
                 )}
                 {adminView === 'lvl' && (
                    <ServerLevelManagement
                        servers={servers}
                        levelingSettings={levelingSettings}
                        onUpdateServers={onUpdateServers}
                        onUpdateLevelingSettings={onUpdateLevelingSettings}
                    />
                 )}
                 {adminView === 'gold' && (
                    <GoldManagement
                        allUsers={allUsers}
                        goldSettings={goldSettings}
                        onUpdateGoldSettings={onUpdateGoldSettings}
                        onSetUserCoins={onSetUserCoins}
                        onResetAllCoins={onResetAllCoins}
                    />
                 )}
                 {adminView === 'icons' && (
                    <IconManagement
                        brandingSettings={brandingSettings}
                        onUpdateSettings={onUpdateBrandingSettings}
                    />
                 )}
                 {adminView === 'verified' && (
                    <VerificationManagement
                        servers={servers}
                        onUpdateServers={onUpdateServers}
                    />
                 )}
                 {adminView === 'delete' && (
                    <ServerDeletionManagement
                        servers={servers}
                        allUsers={allUsers}
                        onDeleteServer={onDeleteServer}
                        roomsByServer={roomsByServer}
                        serverMemberships={serverMemberships}
                        onDeleteServerParts={onDeleteServerParts}
                    />
                 )}
                 {adminView === 'gif' && (
                    <GifManagement
                        brandingSettings={brandingSettings}
                        onUpdateSettings={onUpdateBrandingSettings}
                    />
                 )}
                 {adminView === 'clearData' && (
                    <CleanupManagement
                        systemSettings={systemSettings}
                        onUpdateSystemSettings={onUpdateSystemSettings}
                        onManualCleanup={onManualCleanup}
                    />
                 )}
            </div>
        </div>
    );
};

export default AdminDashboard;