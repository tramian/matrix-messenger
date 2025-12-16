
import React, { useState, useMemo } from 'react';
import type { UserProfile, GoldSettings } from '../types';

interface GoldManagementProps {
    allUsers: Record<string, UserProfile>;
    goldSettings: GoldSettings;
    onUpdateGoldSettings: (settings: GoldSettings) => void;
    onSetUserCoins: (username: string, amount: number) => void;
    onResetAllCoins: () => void;
}

const GoldManagement: React.FC<GoldManagementProps> = ({
    allUsers,
    goldSettings,
    onUpdateGoldSettings,
    onSetUserCoins,
    onResetAllCoins,
}) => {
    const [localSettings, setLocalSettings] = useState(goldSettings);
    const [searchTerm, setSearchTerm] = useState('');
    const [userCoinInputs, setUserCoinInputs] = useState<Record<string, string>>({});
    const [showSuccess, setShowSuccess] = useState(false);

    const filteredUsers = useMemo(() => {
        return Object.values(allUsers)
            .filter((user: UserProfile) =>
                user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (user.displayName || '').toLowerCase().includes(searchTerm.toLowerCase())
            )
            .sort((a: UserProfile, b: UserProfile) => (b.coins || 0) - (a.coins || 0));
    }, [allUsers, searchTerm]);

    const handleSaveSettings = () => {
        onUpdateGoldSettings(localSettings);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleResetAll = () => {
        if (window.confirm('آیا مطمئن هستید که می‌خواهید طلای تمام کاربران را صفر کنید؟ این عمل غیرقابل بازگشت است.')) {
            onResetAllCoins();
        }
    };

    const handleUserCoinInputChange = (username: string, value: string) => {
        setUserCoinInputs(prev => ({ ...prev, [username]: value }));
    };

    const handleSaveUserCoins = (username: string) => {
        const amountStr = userCoinInputs[username];
        const amount = parseInt(amountStr, 10);
        if (!isNaN(amount) && amount >= 0) {
            onSetUserCoins(username, amount);
        } else {
            alert('لطفاً یک عدد معتبر وارد کنید.');
        }
    };
    
    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">مدیریت طلا</h2>

            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">تنظیمات ماین طلا</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    مشخص کنید که کاربران به ازای هر ساعت آنلاین بودن در مسنجر چه تعداد سکه طلا دریافت کنند.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                    <label htmlFor="coinsPerHour" className="text-gray-700 font-medium">
                        سکه طلا به ازای هر ساعت:
                    </label>
                    <input
                        id="coinsPerHour"
                        type="number"
                        min="0"
                        value={localSettings.coinsPerHour}
                        onChange={(e) => setLocalSettings(prev => ({...prev, coinsPerHour: parseInt(e.target.value, 10) || 0}))}
                        className="w-24 bg-gray-100 text-gray-900 rounded-md p-1.5 border border-gray-300 text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                <div className="mt-6">
                    <button
                        onClick={handleSaveSettings}
                        className="px-5 py-2 font-semibold text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                    >
                        ذخیره تنظیمات
                    </button>
                    {showSuccess && <span className="mr-4 text-green-600 text-sm animate-fade-in">تنظیمات با موفقیت ذخیره شد!</span>}
                </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                    <h2 className="text-xl font-bold text-gray-900">لیست طلای کاربران</h2>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <input
                            type="text"
                            placeholder="جستجوی کاربر..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full sm:w-64 bg-gray-100 text-gray-900 rounded-md p-2 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <button
                            onClick={handleResetAll}
                            className="px-3 py-2 text-xs font-bold text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors shrink-0"
                        >
                            ریست کلی طلاها
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto max-h-[500px]">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">کاربر</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">طلای موجود</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">تنظیم دستی</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredUsers.map((user) => (
                                <tr key={user.username}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="text-sm font-medium text-gray-900">{user.displayName || user.username}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">{Math.floor(user.coins || 0).toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                placeholder="مقدار جدید..."
                                                value={userCoinInputs[user.username] ?? ''}
                                                onChange={(e) => handleUserCoinInputChange(user.username, e.target.value)}
                                                className="w-24 bg-gray-100 text-gray-900 rounded-md p-1 border border-gray-300 text-center"
                                            />
                                            <button 
                                                onClick={() => handleSaveUserCoins(user.username)}
                                                className="px-2 py-1 text-xs text-white bg-blue-500 rounded hover:bg-blue-600"
                                            >
                                                ذخیره
                                            </button>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <button 
                                            onClick={() => {
                                                if (window.confirm(`آیا از صفر کردن طلای کاربر ${user.username} مطمئن هستید؟`)) {
                                                    onSetUserCoins(user.username, 0);
                                                }
                                            }}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            ریست
                                        </button>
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

export default GoldManagement;
