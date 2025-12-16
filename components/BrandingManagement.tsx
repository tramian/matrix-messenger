

import React, { useState, useEffect } from 'react';
import type { BrandingSettings } from '../types';
import { logoBase64 } from '../assets/logo';
import { setItem, getItem } from '../utils/audioUtils';

interface BrandingManagementProps {
    brandingSettings: BrandingSettings;
    onUpdateSettings: (settings: Partial<BrandingSettings>) => void;
}

const BrandingManagement: React.FC<BrandingManagementProps> = ({ brandingSettings, onUpdateSettings }) => {
    const [authBgPreviewUrl, setAuthBgPreviewUrl] = useState<string | undefined>(undefined);
    const [topBarBgPreviewUrl, setTopBarBgPreviewUrl] = useState<string | undefined>(undefined);

    // Load previews on mount
    useEffect(() => {
        let authObjectUrl: string | undefined;
        let topBarObjectUrl: string | undefined;

        const loadPreviews = async () => {
            try {
                // Load Auth Background
                const authBlob = await getItem('authBackground');
                if (authBlob) {
                    authObjectUrl = URL.createObjectURL(authBlob);
                    setAuthBgPreviewUrl(authObjectUrl);
                }

                // Load Top Bar Background (New DB method)
                if (brandingSettings.topBarBackgroundUrl?.startsWith('indexeddb')) {
                    const topBarBlob = await getItem('topBarBackground');
                    if (topBarBlob) {
                        topBarObjectUrl = URL.createObjectURL(topBarBlob);
                        setTopBarBgPreviewUrl(topBarObjectUrl);
                    }
                } else if (brandingSettings.topBarBackgroundUrl) {
                    // Legacy base64
                    setTopBarBgPreviewUrl(brandingSettings.topBarBackgroundUrl);
                }

            } catch (error) {
                console.error("Failed to load background previews from IndexedDB", error);
            }
        };

        loadPreviews();

        return () => {
            if (authObjectUrl) URL.revokeObjectURL(authObjectUrl);
            if (topBarObjectUrl) URL.revokeObjectURL(topBarObjectUrl);
        };
    }, [brandingSettings.topBarBackgroundUrl]);
    
    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            onUpdateSettings({ customLogoUrl: base64 });
        };
        reader.readAsDataURL(file);
    };
    
    const handleLoginLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            onUpdateSettings({ loginLogoUrl: base64 });
        };
        reader.readAsDataURL(file);
    };

    const handleAssistantLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            onUpdateSettings({ assistantLogoUrl: base64 });
        };
        reader.readAsDataURL(file);
    };

    const handleServerBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            onUpdateSettings({ serverBannerUrl: base64 });
        };
        reader.readAsDataURL(file);
    };

    const handleTopBarLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            onUpdateSettings({ topBarLogoUrl: base64 });
        };
        reader.readAsDataURL(file);
    };

    const handleTopBarBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        try {
            await setItem('topBarBackground', file);
            
            // Update preview immediately
            if (topBarBgPreviewUrl) {
                URL.revokeObjectURL(topBarBgPreviewUrl);
            }
            const newUrl = URL.createObjectURL(file);
            setTopBarBgPreviewUrl(newUrl);

            // Signal to App that we have a new background in DB. 
            // We use a timestamp to ensure the value 'changes' so effects run in TopMenuBar.
            onUpdateSettings({ topBarBackgroundUrl: `indexeddb-${Date.now()}` }); 
            alert('پس‌زمینه نوار بالا با موفقیت آپلود و ذخیره شد.');

        } catch (error) {
            console.error('Failed to save background to IndexedDB', error);
            alert('خطا در ذخیره پس‌زمینه.');
        }
    };

    const handleAuthBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        try {
            await setItem('authBackground', file);
            
            // Update preview
            if (authBgPreviewUrl) {
                URL.revokeObjectURL(authBgPreviewUrl);
            }
            const newUrl = URL.createObjectURL(file);
            setAuthBgPreviewUrl(newUrl);

            alert('پس‌زمینه با موفقیت آپلود شد.');

        } catch (error) {
            console.error('Failed to save background to IndexedDB', error);
            alert('خطا در ذخیره پس‌زمینه.');
        }
    };


    const currentLogo = brandingSettings.customLogoUrl || logoBase64;
    const currentLoginLogo = brandingSettings.loginLogoUrl;
    const currentAssistantLogo = brandingSettings.assistantLogoUrl;
    const currentServerBanner = brandingSettings.serverBannerUrl;
    const currentTopBarLogo = brandingSettings.topBarLogoUrl;
    const currentAuthBackground = authBgPreviewUrl;

    return (
        <div className="animate-fade-in space-y-8">
             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">لوگوی صفحه ورود (بزرگ)</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    این لوگو به صورت بزرگ در بالای فرم ورود و ثبت نام نمایش داده می‌شود.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش</p>
                        <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center p-2 border border-gray-300">
                             {currentLoginLogo ? (
                                <img src={currentLoginLogo} alt="Login Logo" className="max-w-full max-h-full object-contain" />
                             ) : (
                                <div className="text-xs text-gray-400">لوگوی پیش‌فرض</div>
                             )}
                        </div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب لوگوی ورود</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleLoginLogoUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>
             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">مدیریت لوگو سایدبار</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    یک لوگوی سفارشی (GIF, JPG, PNG) برای نمایش در بالای سایدبار سمت چپ آپلود کنید.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش لوگو</p>
                        <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center p-2 border border-gray-300">
                             <img src={currentLogo} alt="Current Logo" className="max-w-full max-h-full object-contain" />
                        </div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب فایل (GIF, JPG, PNG)</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleLogoUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">لوگو نوار بالا (RaidCall)</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    این لوگو جایگزین لوگوی "RaidCall" در نوار آبی بالای برنامه می‌شود. فرمت‌های مجاز: GIF, JPG, PNG.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش</p>
                        <div className="w-48 h-12 bg-blue-500 rounded-lg flex items-center justify-center p-2 border border-gray-300">
                             { currentTopBarLogo ? (
                                <img src={currentTopBarLogo} alt="Top Bar Logo" className="max-w-full max-h-full object-contain" />
                             ) : (
                                <span className="text-white font-bold italic">Matrix Messenger</span>
                             )}
                        </div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب فایل لوگو نوار بالا</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleTopBarLogoUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">پس‌زمینه نوار بالا (منوی آبی)</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    یک تصویر (PNG, JPG, GIF) را برای جایگزینی گرادینت آبی پیش‌فرض در نوار بالای برنامه آپلود کنید.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش</p>
                        <div 
                            className="w-48 h-12 rounded-lg border border-gray-300 shadow-sm"
                            style={{
                                background: topBarBgPreviewUrl 
                                    ? `#2F71D3 url(${topBarBgPreviewUrl}) center/cover no-repeat` 
                                    : 'linear-gradient(to bottom, #7FB2F0, #2F71D3)'
                            }}
                        ></div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب فایل پس‌زمینه نوار بالا</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleTopBarBackgroundUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>
             
             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">بنر سرور</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    یک بنر سفارشی (GIF, JPG, PNG) برای نمایش در بالای لابی آپلود کنید. اندازه پیشنهادی 1400x150 پیکسل است.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش بنر</p>
                        <div className="w-48 h-auto bg-gray-100 rounded-lg flex items-center justify-center p-2 border border-gray-300 overflow-hidden">
                             {currentServerBanner ? (
                                <img src={currentServerBanner} alt="پیش‌نمایش بنر سرور" className="max-w-full max-h-full object-contain" />
                             ) : (
                                <div className="text-xs text-gray-500 text-center p-4">
                                    بنری آپلود نشده است
                                </div>
                             )}
                        </div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب فایل (GIF, JPG, PNG)</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleServerBannerUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">لوگو دستیار هوشمند</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                    یک لوگوی سفارشی (GIF, JPG, PNG) برای دستیار هوشمند ماتریکس مسنجر آپلود کنید. این لوگو در پیام‌های دستیار نمایش داده خواهد شد.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش لوگو دستیار</p>
                        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center p-2 border border-gray-300">
                             { currentAssistantLogo ? (
                                <img key={brandingSettings.assistantLogoVersion} src={currentAssistantLogo} alt="Current Assistant Logo" className="max-w-full max-h-full object-contain rounded-full" />
                             ) : (
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-600 shrink-0 flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                    </svg>
                                </div>
                             )
                             }
                        </div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                            <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب فایل (GIF, JPG, PNG)</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleAssistantLogoUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>
             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">پس‌زمینه صفحه ورود</h2>
                <p className="text-gray-600 leading-relaxed mb-6">
                   یک تصویر پس‌زمینه سفارشی (GIF, JPG, PNG) برای صفحه ورود و ثبت‌نام آپلود کنید.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-8">
                    <div className="shrink-0">
                        <p className="text-sm text-gray-500 mb-2 text-center">پیش‌نمایش</p>
                        <div className="w-40 h-24 bg-gray-100 rounded-lg flex items-center justify-center p-2 border border-gray-300 overflow-hidden">
                             {currentAuthBackground ? (
                                <img src={currentAuthBackground} alt="Auth Background Preview" className="w-full h-full object-cover" />
                             ) : (
                                <span className="text-xs text-gray-500">بدون تصویر</span>
                             )}
                        </div>
                    </div>
                    <div className="w-full">
                        <label className="w-full flex flex-col items-center justify-center px-4 py-6 bg-gray-50 text-blue-600 rounded-lg shadow-sm tracking-wide uppercase border-2 border-dashed border-gray-300 cursor-pointer hover:bg-blue-50 hover:border-blue-500 transition-colors">
                             <svg className="w-8 h-8" fill="currentColor" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4 4-4-4h3V9h2v2z" />
                            </svg>
                            <span className="mt-2 text-base leading-normal">انتخاب پس‌زمینه</span>
                            <input
                                type='file'
                                className="hidden"
                                accept="image/gif,image/jpeg,image/png"
                                onChange={handleAuthBackgroundUpload}
                            />
                        </label>
                    </div>
                </div>
             </div>
        </div>
    );
};

export default BrandingManagement;