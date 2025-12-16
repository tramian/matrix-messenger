
import React, { useState, useMemo } from 'react';
import type { UserProfile, CrownSettings } from '../types';
import CrownIcon from './CrownIcon';

interface MultiAccountManagementProps {
    allUsers: Record<string, UserProfile>;
    crownSettings: CrownSettings;
    onSetCrownLevel: (username: string, level: number) => void;
    onUpdateMultiAccount: (username: string, data: Partial<UserProfile>) => void;
    onSetMultiAccountPassword: (username: string, password: string) => void;
    onSetAllMultiOnline: () => void;
    onSetAllMultiOffline: () => void;
}

const MultiAccountManagement: React.FC<MultiAccountManagementProps> = ({
    allUsers,
    crownSettings,
    onSetCrownLevel,
    onUpdateMultiAccount,
    onSetMultiAccountPassword,
    onSetAllMultiOnline,
    onSetAllMultiOffline,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [passwords, setPasswords] = useState<Record<string, string>>({});

    const multiAccounts = useMemo(() => {
        return Object.values(allUsers)
            .filter((user: UserProfile) => user.isMulti && 
                (user.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
                 (user.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()))
            )
            .sort((a: UserProfile, b: UserProfile) => a.username.localeCompare(b.username));
    }, [allUsers, searchTerm]);

    const handleCrownLevelChange = (e: React.FocusEvent<HTMLInputElement> | React.KeyboardEvent<HTMLInputElement>, user: UserProfile) => {
        if (e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') return;
        const newLevel = parseInt(e.currentTarget.value, 10);
        if (!isNaN(newLevel) && newLevel >= 1 && newLevel <= 500) {
            onSetCrownLevel(user.username, newLevel);
        } else {
            e.currentTarget.value = user.crownLevel.toString();
        }
        if (e.type === 'keydown') e.currentTarget.blur();
    };

    const handlePasswordChange = (username: string, value: string) => {
        setPasswords(prev => ({ ...prev, [username]: value }));
    };

    const handleSavePassword = (username: string) => {
        const password = passwords[username];
        if (password && password.trim()) {
            onSetMultiAccountPassword(username, password.trim());
            setPasswords(prev => ({ ...prev, [username]: '' })); // Clear input after save
        }
    };
    
    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">مدیریت اکانت‌های مولتی</h2>
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-2">
                    <h3 className="text-lg font-semibold text-gray-900">لیست اکانت‌ها</h3>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                            onClick={onSetAllMultiOnline}
                            className="px-3 py-2 text-xs font-bold text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
                        >
                            آنلاین کردن همه
                        </button>
                        <button
                            onClick={onSetAllMultiOffline}
                            className="px-3 py-2 text-xs font-bold text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
                        >
                            آفلاین کردن همه
                        </button>
                        <input
                            type="text"
                            placeholder="جستجوی اکانت..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full sm:w-56 bg-gray-100 text-gray-900 rounded-md p-2 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                </div>
                <div className="overflow-x-auto max-h-[600px]">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">کاربر</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">وضعیت</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">سطح تاج</th>
                                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">رمز عبور</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {multiAccounts.map(user => (
                                <tr key={user.username}>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <button
                                            onClick={() => onUpdateMultiAccount(user.username, { forceOnline: !user.forceOnline })}
                                            className={`px-3 py-1 text-xs font-bold rounded-full ${
                                                user.forceOnline ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-800'
                                            }`}
                                        >
                                            {user.forceOnline ? 'آنلاین' : 'آفلاین'}
                                        </button>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <CrownIcon level={user.crownLevel} adminLevel={user.adminLevel} settings={crownSettings} />
                                            <input
                                                type="number"
                                                defaultValue={user.crownLevel}
                                                onBlur={(e) => handleCrownLevelChange(e, user)}
                                                onKeyDown={(e) => handleCrownLevelChange(e, user)}
                                                className="w-16 ml-2 bg-gray-100 text-gray-900 rounded-md p-1 border border-gray-300 text-center"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="password"
                                                placeholder="رمز جدید..."
                                                value={passwords[user.username] || ''}
                                                onChange={(e) => handlePasswordChange(user.username, e.target.value)}
                                                className="w-32 bg-gray-100 text-gray-900 rounded-md p-1 border border-gray-300"
                                            />
                                            <button
                                                onClick={() => handleSavePassword(user.username)}
                                                className="px-2 py-1 text-xs text-white bg-blue-500 rounded hover:bg-blue-600"
                                            >
                                                ذخیره
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default MultiAccountManagement;
