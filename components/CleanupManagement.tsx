import React, { useState, useEffect } from 'react';
import type { SystemSettings } from '../types';
import { calculateStoreSize } from '../utils/audioUtils';

interface CleanupManagementProps {
    systemSettings: SystemSettings;
    onUpdateSystemSettings: (settings: Partial<SystemSettings>) => void;
    onManualCleanup: () => void;
}

const CleanupManagement: React.FC<CleanupManagementProps> = ({
    systemSettings,
    onUpdateSystemSettings,
    onManualCleanup
}) => {
    const [autoCleanupEnabled, setAutoCleanupEnabled] = useState(systemSettings.autoCleanupEnabled || false);
    const [cleanupIntervalHours, setCleanupIntervalHours] = useState(systemSettings.cleanupIntervalHours || 24);
    const [totalSize, setTotalSize] = useState<number | null>(null);
    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        const fetchSize = async () => {
            try {
                const size = await calculateStoreSize('BrandingAssets');
                setTotalSize(size);
            } catch (e) {
                console.error("Failed to calculate store size", e);
                setTotalSize(0);
            }
        };
        fetchSize();
    }, []);

    const formatSize = (bytes: number | null) => {
        if (bytes === null) return 'در حال محاسبه...';
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleSaveSettings = () => {
        onUpdateSystemSettings({
            autoCleanupEnabled,
            cleanupIntervalHours,
        });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">پاک کردن اطلاعات</h2>

            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">وضعیت حافظه</h3>
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-md">
                    <p className="text-sm font-medium text-gray-600">حجم کل فایل‌های آپلود شده (عکس، موزیک، فایل):</p>
                    <p className="text-lg font-bold text-blue-600 font-mono">{formatSize(totalSize)}</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg border border-red-200/50 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 text-red-600">پاک‌سازی دستی (منطقه خطرناک)</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    این عمل تمام فایل‌های آپلود شده در مسنجر را به صورت دائمی حذف می‌کند. این شامل تمام تصاویر، فایل‌های صوتی، گیف‌ها و بگراندهای آپلود شده توسط مدیران و کاربران می‌شود. این عمل غیرقابل بازگشت است.
                </p>
                <button
                    onClick={onManualCleanup}
                    className="px-5 py-2 font-semibold text-sm text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-white"
                >
                    حذف تمام فایل‌های آپلود شده
                </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">زمان‌بندی پاک‌سازی خودکار</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    سیستم به صورت خودکار فایل‌های رسانه‌ای (عکس، موزیک، فایل) قدیمی‌تر از بازه زمانی مشخص شده را از تاریخچه چت‌ها پاک می‌کند تا از مصرف بیش از حد حافظه جلوگیری شود.
                </p>
                <div className="space-y-4">
                    <label className="flex items-center space-x-3 space-x-reverse cursor-pointer">
                        <input
                            type="checkbox"
                            checked={autoCleanupEnabled}
                            onChange={(e) => setAutoCleanupEnabled(e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-gray-700 font-medium">فعال‌سازی پاک‌سازی خودکار</span>
                    </label>

                    <div className={`flex flex-wrap items-center gap-4 transition-opacity ${autoCleanupEnabled ? 'opacity-100' : 'opacity-50'}`}>
                        <label htmlFor="cleanupInterval" className="text-gray-700 font-medium">
                           پاک کردن فایل‌های قدیمی‌تر از:
                        </label>
                        <input
                            id="cleanupInterval"
                            type="number"
                            min="1"
                            value={cleanupIntervalHours}
                            onChange={(e) => setCleanupIntervalHours(parseInt(e.target.value, 10) || 1)}
                            className="w-24 bg-gray-100 text-gray-900 rounded-md p-1.5 border border-gray-300 text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            disabled={!autoCleanupEnabled}
                        />
                        <span className="text-gray-700 font-medium">ساعت</span>
                    </div>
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
        </div>
    );
};

export default CleanupManagement;
