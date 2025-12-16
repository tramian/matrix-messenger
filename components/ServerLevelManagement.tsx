
import React, { useState } from 'react';
import type { Server, LevelingSettings } from '../types';

interface ServerLevelManagementProps {
    servers: Server[];
    levelingSettings: LevelingSettings;
    onUpdateServers: (updatedServers: Server[]) => void;
    onUpdateLevelingSettings: (settings: LevelingSettings) => void;
}

const ServerLevelManagement: React.FC<ServerLevelManagementProps> = ({ servers, levelingSettings, onUpdateServers, onUpdateLevelingSettings }) => {
    const [localSettings, setLocalSettings] = useState(levelingSettings);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSettingsChange = (field: keyof LevelingSettings, value: string) => {
        setLocalSettings(prev => ({ ...prev, [field]: parseFloat(value) || 0 }));
    };

    const handleSaveSettings = () => {
        onUpdateLevelingSettings(localSettings);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleLevelChange = (serverId: string, newLevel: number) => {
        const updatedServers = servers.map(server => {
            if (server.id === serverId) {
                return { ...server, level: Math.max(1, Math.min(100, newLevel)), experience: 0 };
            }
            return server;
        });
        onUpdateServers(updatedServers);
    };

    const sortedServers = [...servers].sort((a, b) => a.orderId - b.orderId);

    const SettingInput: React.FC<{ label: string; field: keyof LevelingSettings; description: string; }> = ({ label, field, description }) => (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
                <label htmlFor={field} className="text-gray-700 font-medium">{label}</label>
                <p className="text-xs text-gray-500">{description}</p>
            </div>
            <input
                id={field}
                type="number"
                step="0.01"
                value={localSettings[field]}
                onChange={(e) => handleSettingsChange(field, e.target.value)}
                className="w-full sm:w-32 mt-1 sm:mt-0 bg-gray-100 text-gray-900 rounded-md p-1.5 border border-gray-300 text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
        </div>
    );

    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">تنظیمات سطح‌بندی سرور (LVL)</h2>

            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">تنظیمات کلی سیستم XP</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    این مقادیر نحوه کسب تجربه (XP) توسط سرورها در هر دقیقه را کنترل می‌کنند. فرمول نهایی: XP پایه + (سن * ضریب سن) + (اعضا * ضریب اعضا) + (جایزه فعالیت).
                </p>
                <div className="space-y-4">
                    <SettingInput label="XP پایه در دقیقه" field="baseXpPerMinute" description="مقدار پایه XP که هر سرور در دقیقه دریافت می‌کند." />
                    <SettingInput label="ضریب جایزه سن (روزانه)" field="ageBonusMultiplier" description="به ازای هر روز از عمر سرور، این مقدار به XP اضافه می‌شود." />
                    <SettingInput label="ضریب جایزه اعضا" field="memberBonusMultiplier" description="به ازای هر عضو در سرور، این مقدار به XP اضافه می‌شود." />
                    <SettingInput label="حداکثر جایزه فعالیت" field="activityBonusMax" description="یک مقدار تصادفی بین 0 و این عدد برای شبیه‌سازی فعالیت به XP اضافه می‌شود." />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-2">فرمول سطح بعدی</h3>
                 <p className="text-gray-600 leading-relaxed mb-4">
                    این مقادیر میزان XP مورد نیاز برای رسیدن به سطح بعدی را تعیین می‌کنند. فرمول: XP پایه برای سطح * (سطح فعلی ^ توان سطح بعدی)
                </p>
                 <div className="space-y-4">
                    <SettingInput label="XP پایه برای سطح" field="baseXpForLevel" description="عدد پایه برای محاسبه XP مورد نیاز." />
                    <SettingInput label="توان سطح بعدی" field="nextLevelExponent" description="هر چه این عدد بزرگتر باشد، سطح‌بندی سخت‌تر می‌شود." />
                </div>
                <div className="mt-6">
                    <button
                        onClick={handleSaveSettings}
                        className="px-5 py-2 font-semibold text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white"
                    >
                        ذخیره تنظیمات XP
                    </button>
                    {showSuccess && <span className="mr-4 text-green-600 text-sm animate-fade-in">تنظیمات با موفقیت ذخیره شد!</span>}
                </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">مدیریت سطح سرورها</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">نام سرور</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">سطح فعلی</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">نوار تجربه</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">تنظیم سطح</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {sortedServers.map(server => {
                                const xpForNextLevel = server.level >= 100 ? Infinity : Math.floor(localSettings.baseXpForLevel * Math.pow(server.level, localSettings.nextLevelExponent));
                                const progress = server.level >= 100 ? 100 : (server.experience / xpForNextLevel) * 100;
                                return (
                                    <tr key={server.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{server.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-mono">{server.level}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="w-full bg-gray-200 rounded-full h-2.5" title={`${Math.floor(server.experience)} / ${xpForNextLevel} XP`}>
                                                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center space-x-2 space-x-reverse">
                                                <button onClick={() => handleLevelChange(server.id, server.level - 1)} className="px-2 py-1 bg-red-100 text-red-700 rounded">-</button>
                                                <input
                                                    type="number"
                                                    defaultValue={server.level}
                                                    onBlur={(e) => handleLevelChange(server.id, parseInt(e.target.value, 10))}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleLevelChange(server.id, parseInt(e.currentTarget.value, 10))}
                                                    className="w-16 bg-gray-100 text-gray-900 rounded-md p-1 border border-gray-300 text-center"
                                                />
                                                <button onClick={() => handleLevelChange(server.id, server.level + 1)} className="px-2 py-1 bg-green-100 text-green-700 rounded">+</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ServerLevelManagement;
