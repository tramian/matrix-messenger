import React, { useState, useEffect } from 'react';
import { setItem, getItem, deleteItem } from '../utils/audioUtils';

interface RulesAdminPanelProps {
    initialRules: string;
    onSave: (rulesText: string) => void;
    onClose: () => void;
    onLogout: () => void;
    onOpenSupportAvatarPanel: () => void;
    onOpenSupportTickets: () => void;
}

const RulesAdminPanel: React.FC<RulesAdminPanelProps> = ({ initialRules, onSave, onClose, onLogout, onOpenSupportAvatarPanel, onOpenSupportTickets }) => {
    const [rules, setRules] = useState(initialRules);
    const [backgroundPreview, setBackgroundPreview] = useState<string | null>(null);

    useEffect(() => {
        let objectUrl: string | null = null;
        const loadPreview = async () => {
            try {
                const blob = await getItem('rulesPageBackground');
                if (blob) {
                    objectUrl = URL.createObjectURL(blob);
                    setBackgroundPreview(objectUrl);
                }
            } catch(e) { console.error("Could not load background preview", e); }
        };
        loadPreview();
        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, []);

    const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/png', 'image/jpeg', 'image/gif'].includes(file.type)) {
            alert('لطفا یک فایل PNG, JPG, or GIF انتخاب کنید.');
            return;
        }
        try {
            await setItem('rulesPageBackground', file);
            if (backgroundPreview) {
                URL.revokeObjectURL(backgroundPreview);
            }
            setBackgroundPreview(URL.createObjectURL(file));
            alert('پس‌زمینه با موفقیت آپلود شد.');
        } catch (error) {
            console.error('Failed to save background', error);
            alert('خطا در ذخیره پس‌زمینه.');
        }
    };

    const handleRemoveBackground = async () => {
        if (window.confirm('آیا از حذف پس‌زمینه مطمئن هستید؟')) {
            try {
                await deleteItem('rulesPageBackground');
                if (backgroundPreview) {
                    URL.revokeObjectURL(backgroundPreview);
                }
                setBackgroundPreview(null);
                alert('پس‌زمینه حذف شد.');
            } catch (error) {
                console.error('Failed to remove background', error);
                alert('خطا در حذف پس‌زمینه.');
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-gray-900/80 z-[100] flex flex-col p-4 sm:p-8" dir="rtl">
            <div className="w-full max-w-5xl mx-auto flex flex-col flex-grow bg-white rounded-lg shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">پنل مدیریت قوانین</h2>
                    <div className="flex items-center gap-2">
                         <button onClick={onOpenSupportTickets} className="px-4 py-2 text-xs font-bold text-purple-600 bg-purple-100 rounded-md hover:bg-purple-200 transition-colors">
                            نامه های کاربران
                        </button>
                         <button onClick={onOpenSupportAvatarPanel} className="px-4 py-2 text-xs font-bold text-blue-600 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors">
                            آپلود آواتار پشتیبانی
                        </button>
                         <button onClick={onLogout} className="px-4 py-2 text-xs font-bold text-red-600 bg-red-100 rounded-md hover:bg-red-200 transition-colors">
                            خروج از حساب
                        </button>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="بستن پنل">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-grow p-4 flex flex-col sm:flex-row gap-4 overflow-hidden">
                    <div className="flex-grow flex flex-col">
                        <label htmlFor="rules-editor" className="text-sm font-semibold text-gray-700 mb-1">
                            توضیحات صفحه قوانین (پشتیبانی از HTML)
                        </label>
                        <p className="text-xs text-gray-500 mb-2">می‌توانید از تگ‌های HTML مانند &lt;b&gt;، &lt;i&gt;، &lt;br&gt; و &lt;p&gt; برای قالب‌بندی متن استفاده کنید.</p>
                        <textarea
                            id="rules-editor"
                            value={rules}
                            onChange={(e) => setRules(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none font-vazirmatn text-sm flex-grow"
                            placeholder="قوانین و اخبار را اینجا وارد کنید..."
                        />
                    </div>
                    <div className="w-full sm:w-64 flex-shrink-0">
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">پس‌زمینه صفحه</h3>
                        <div className="p-2 border border-gray-200 rounded-md">
                            <div className="w-full aspect-video bg-gray-100 rounded flex items-center justify-center mb-2 overflow-hidden">
                                {backgroundPreview ? (
                                    <img src={backgroundPreview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-xs text-gray-400">بدون پس‌زمینه</span>
                                )}
                            </div>
                            <label className="block w-full text-center px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md cursor-pointer hover:bg-blue-100 text-xs font-bold mb-1">
                                آپلود تصویر
                                <input type="file" accept="image/png, image/jpeg, image/gif" className="hidden" onChange={handleBackgroundUpload} />
                            </label>
                            <button
                                onClick={handleRemoveBackground}
                                className="w-full px-3 py-1.5 bg-red-50 text-red-700 rounded-md hover:bg-red-100 text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={!backgroundPreview}
                            >
                                حذف پس‌زمینه
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 flex justify-end">
                    <button 
                        onClick={() => onSave(rules)}
                        className="px-6 py-2 font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        ذخیره
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RulesAdminPanel;
