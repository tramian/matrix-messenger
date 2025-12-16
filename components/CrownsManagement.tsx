



import React, { useState, useEffect } from 'react';
import CrownIcon from './CrownIcon';
import type { CrownSettings } from '../types';

interface CrownsManagementProps {
    crownSettings: CrownSettings;
    onUpdateSettings: (settings: CrownSettings) => void;
}

const CrownsManagement: React.FC<CrownsManagementProps> = ({ crownSettings, onUpdateSettings }) => {
    const [localSettings, setLocalSettings] = useState(crownSettings);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        setLocalSettings(crownSettings);
    }, [crownSettings]);
    
    const handleSettingsChange = (field: keyof Omit<CrownSettings, 'crownImages' | 'superAdminCrownUrl' | 'infinityBadgeUrl'>, value: number) => {
        setLocalSettings(prev => ({...prev, [field]: value}));
    };

    const handleSave = () => {
        onUpdateSettings(localSettings);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleImageUpload = (level: number, file: File | undefined) => {
        if (!file || !file.type.startsWith('image/')) {
            // If the user cancels the file dialog, do nothing
            if (file === undefined) return;
            alert("لطفا یک فایل عکس معتبر انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target?.result as string;
            const newImages = { ...localSettings.crownImages, [level]: base64 };
            // Update immediately for a responsive feel
            setLocalSettings(prev => ({...prev, crownImages: newImages}));
            onUpdateSettings({ ...localSettings, crownImages: newImages });
        };
        reader.readAsDataURL(file);
    };

    const handleSpecialImageUpload = (field: 'superAdminCrownUrl' | 'infinityBadgeUrl', file: File | undefined) => {
        if (!file || !file.type.startsWith('image/')) {
            if (file === undefined) return;
            alert("لطفا یک فایل عکس معتبر انتخاب کنید.");
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target?.result as string;
            setLocalSettings(prev => ({...prev, [field]: base64}));
            onUpdateSettings({ ...localSettings, [field]: base64 });
        };
        reader.readAsDataURL(file);
    };
    
    const levels = Array.from({ length: 100 }, (_, i) => i + 1);

    return (
        <div className="animate-fade-in">
             <h2 className="text-2xl font-bold text-gray-900 mb-6">مدیریت تاج‌ها</h2>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">تنظیمات عمومی تاج</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    این تنظیمات بر نرخ افزایش سطح خودکار تاج‌ها و اندازه نمایش آن‌ها در سراسر برنامه تأثیر می‌گذارد. هر تاج دارای 5 زیرسطح است.
                </p>
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <label htmlFor="daysPerLevel" className="text-gray-700 font-medium">
                           روزهای مورد نیاز برای هر زیرسطح:
                        </label>
                        <input
                            id="daysPerLevel"
                            type="number"
                            step="0.1"
                            min="1"
                            value={localSettings.daysPerLevel}
                            onChange={(e) => handleSettingsChange('daysPerLevel', parseFloat(e.target.value) || 1)}
                            className="w-24 bg-gray-100 text-gray-900 rounded-md p-1.5 border border-gray-300 text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                     <div className="flex flex-wrap items-center gap-4">
                        <label htmlFor="crownSize" className="text-gray-700 font-medium">
                            اندازه آیکون تاج (عمومی): <span className="font-mono">{localSettings.crownSize}px</span>
                        </label>
                        <input
                            id="crownSize"
                            type="range"
                            min="16"
                            max="40"
                            step="1"
                            value={localSettings.crownSize}
                            onChange={(e) => handleSettingsChange('crownSize', parseInt(e.target.value, 10))}
                            className="w-48 h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                </div>
                <div className="mt-6">
                     <button
                        onClick={handleSave}
                        className="px-5 py-2 font-semibold text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white"
                    >
                        ذخیره تنظیمات عمومی
                    </button>
                    {showSuccess && <span className="ml-4 text-green-600 text-sm animate-fade-in">تنظیمات با موفقیت ذخیره شد!</span>}
                </div>
             </div>

            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">آیکون‌های ویژه</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                    {/* Super Admin Crown Upload */}
                    <div className="space-y-2">
                        <h4 className="text-base font-medium text-gray-800">تاج مالک مسنجر</h4>
                        <p className="text-xs text-gray-500">این آیکون جایگزین تاج پیش‌فرض برای کاربران با سطح دسترسی "مدیر مسنجر" می‌شود.</p>
                        <label className="cursor-pointer group flex flex-col items-center justify-center w-full h-28 bg-gray-100 rounded-md border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors">
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleSpecialImageUpload('superAdminCrownUrl', e.target.files?.[0])}
                            />
                            <div className="flex items-center justify-center w-full h-full p-2 relative">
                                {localSettings.superAdminCrownUrl ? (
                                    <img src={localSettings.superAdminCrownUrl} alt="Super Admin Crown Preview" className="max-h-full max-w-full object-contain" />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <svg className="mx-auto h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                        <span className="text-xs mt-1 block">آپلود تاج ادمین</span>
                                    </div>
                                )}
                            </div>
                        </label>
                    </div>

                    {/* Infinity Badge Upload */}
                    <div className="space-y-2">
                        <h4 className="text-base font-medium text-gray-800">علامت بی‌نهایت</h4>
                        <p className="text-xs text-gray-500">این علامت جایگزین عدد کنار تاج برای مالک و بالاترین سطح (100) می‌شود.</p>
                        <label className="cursor-pointer group flex flex-col items-center justify-center w-full h-28 bg-gray-100 rounded-md border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors">
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleSpecialImageUpload('infinityBadgeUrl', e.target.files?.[0])}
                            />
                            <div className="flex items-center justify-center w-full h-full p-2 relative">
                                {localSettings.infinityBadgeUrl ? (
                                    <img src={localSettings.infinityBadgeUrl} alt="Infinity Badge Preview" className="max-h-12 max-w-full object-contain" />
                                ) : (
                                    <div className="text-center text-gray-400">
                                        <svg className="mx-auto h-8 w-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                        <span className="text-xs mt-1 block">آپلود علامت بی‌نهایت</span>
                                    </div>
                                )}
                            </div>
                        </label>
                    </div>

                    {/* Super Admin Crown Size */}
                    <div className="space-y-2 mt-2">
                        <label htmlFor="superAdminCrownSize" className="text-sm font-medium text-gray-700">
                            اندازه تاج مالک: <span className="font-mono">{localSettings.superAdminCrownSize || 40}px</span>
                        </label>
                        <input
                            id="superAdminCrownSize"
                            type="range"
                            min="20"
                            max="60"
                            value={localSettings.superAdminCrownSize || 40}
                            onChange={(e) => handleSettingsChange('superAdminCrownSize', parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    {/* Infinity Badge Size */}
                    <div className="space-y-2 mt-2">
                        <label htmlFor="infinityBadgeSize" className="text-sm font-medium text-gray-700">
                            اندازه علامت بی‌نهایت: <span className="font-mono">{localSettings.infinityBadgeSize || 20}px</span>
                        </label>
                        <input
                            id="infinityBadgeSize"
                            type="range"
                            min="10"
                            max="40"
                            value={localSettings.infinityBadgeSize || 20}
                            onChange={(e) => handleSettingsChange('infinityBadgeSize', parseInt(e.target.value, 10))}
                            className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                </div>
            </div>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">آپلود آیکون‌های سفارشی تاج (100 نوع)</h3>
                 <p className="text-gray-600 leading-relaxed mb-4">
                    برای هر نوع تاج یک آیکون سفارشی آپلود کنید. هر تاج شامل 5 سطح پیشرفت است که به صورت خودکار نمایش داده می‌شود.
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-4">
                    {levels.map(crownTypeIndex => (
                        <div key={crownTypeIndex} className="aspect-square">
                           <label className="cursor-pointer group flex flex-col items-center justify-center w-full h-full bg-gray-100 rounded-md border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors">
                               <input
                                   type="file"
                                   accept="image/*"
                                   className="hidden"
                                   onChange={(e) => handleImageUpload(crownTypeIndex, e.target.files?.[0])}
                               />
                               <div className="flex items-center justify-center w-full h-full p-1 relative">
                                   {/* We pass 'crownTypeIndex * 5' so the CrownIcon interprets it as full level for that crown type, 
                                       but we hide the badge for a cleaner preview of the asset itself */}
                                   <CrownIcon level={crownTypeIndex * 5} adminLevel={0} settings={localSettings} hideBadge={true} />
                                   <span className="absolute bottom-1 right-1 text-[10px] font-mono bg-black/50 text-white px-1 rounded-sm">{crownTypeIndex}</span>
                                   <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                                          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                        </svg>
                                   </div>
                               </div>
                           </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CrownsManagement;