import React from 'react';
import type { BrandingSettings, IconSetting } from '../types';

interface IconManagementProps {
    brandingSettings: BrandingSettings;
    onUpdateSettings: (settings: Partial<BrandingSettings>) => void;
}

type ManageableIconKey = keyof NonNullable<BrandingSettings['icons']>;

const manageableIcons: { key: ManageableIconKey; name: string; default: React.ReactNode }[] = [
    {
        key: 'goldCoin',
        name: 'سکه طلا (نوار بالا)',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path d="M8.433 7.418c.158-.103.346-.195.574-.277a6.213 6.213 0 014.223.376c.24.1.47.248.67.433.1.093.187.202.25.324a3.18 3.18 0 01.325 1.076c.03.244.017.496-.028.742a5.412 5.412 0 01-.264 1.258c-.1.25-.23.488-.388.71a4.23 4.23 0 01-.904 1.01c-.24.21-.504.39-.78.537a6.213 6.213 0 01-4.223-.376c-.24-.1-.47-.248-.67-.433-.1-.093-.187-.202-.25-.324a3.18 3.18 0 01-.325-1.076c-.03-.244-.017-.496.028-.742a5.412 5.412 0 01.264-1.258c.1-.25.23-.488-.388-.71a4.23 4.23 0 01.904-1.01c.24-.21.504.39.78-.537z" />
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.685 5.075A7.001 7.001 0 0110 3a7.001 7.001 0 015.315 2.075l-1.079.888A5.002 5.002 0 0010 5a5.002 5.002 0 00-4.236.963l-1.079-.888zM5.764 13.037a5.002 5.002 0 004.236.963 5.002 5.002 0 004.236-.963l1.079.888A7.001 7.001 0 0110 17a7.001 7.001 0 01-5.315-2.075l1.079-.888z" clipRule="evenodd" />
            </svg>
        ),
    },
    {
        key: 'friends',
        name: 'دوستان من (نوار بالا)',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" viewBox="0 0 20 20" fill="currentColor">
                <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
            </svg>
        ),
    },
    {
        key: 'mail',
        name: 'نامه‌های من (نوار بالا)',
        default: (
             <svg className="h-6 w-6 text-gray-700" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>
        ),
    },
    {
        key: 'addServer',
        name: 'ایجاد سرور',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
        ),
    },
    {
        key: 'discover',
        name: 'جستجوی سرورها',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
        ),
    },
    {
        key: 'settings',
        name: 'تنظیمات کاربر',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-gray-700" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-1.01l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.28-1.17.61-1.69 1.01l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69 1.01l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49.42l.38-2.65c.61-.28 1.17-.61 1.69-1.01l2.49 1c.23.09.49 0 .61.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z" />
            </svg>
        ),
    },
    {
        key: 'verifiedServer',
        name: 'تیک آبی سرور',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
        ),
    },
    {
        key: 'animatedSmileys',
        name: 'شکلک های متحرک',
        default: <span className="text-yellow-600 text-3xl">☺</span>
    },
    {
        key: 'uploadImage',
        name: 'آپلود عکس (چت)',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        ),
    },
    {
        key: 'uploadFile',
        name: 'آپلود فایل (چت)',
        default: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
    }
];

const getDefaultIconSize = (key: ManageableIconKey): number => {
    switch (key) {
        case 'goldCoin':
        case 'friends':
        case 'mail':
        case 'settings':
            return 20;
        case 'addServer':
        case 'discover':
        case 'verifiedServer':
        case 'animatedSmileys':
        case 'uploadImage':
        case 'uploadFile':
            return 24;
        default:
            return 24;
    }
};


const IconManagement: React.FC<IconManagementProps> = ({ brandingSettings, onUpdateSettings }) => {
    
    const handleIconUpload = (key: ManageableIconKey, file: File | null | undefined) => {
        if (!file || !['image/gif', 'image/jpeg', 'image/png'].includes(file.type)) {
            alert("لطفا یک فایل تصویر معتبر (GIF, JPG, PNG) انتخاب کنید.");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64 = event.target?.result as string;
            const currentIcon = brandingSettings.icons?.[key];
            const updatedIcons = { 
                ...(brandingSettings.icons || {}), 
                [key]: {
                    url: base64,
                    size: currentIcon?.size || getDefaultIconSize(key)
                }
            };
            onUpdateSettings({ icons: updatedIcons as any});
        };
        reader.readAsDataURL(file);
    };
    
    const handleIconSizeChange = (key: ManageableIconKey, size: number) => {
        const iconUrl = brandingSettings.icons?.[key]?.url;
        if (!iconUrl) return;

        const updatedIcons = {
            ...(brandingSettings.icons || {}),
            [key]: {
                url: iconUrl,
                size: size
            }
        };
        onUpdateSettings({ icons: updatedIcons as any});
    };


    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">مدیریت آیکن‌ها</h2>
            <p className="text-gray-600 leading-relaxed mb-6">
                آیکن‌های اصلی برنامه را با آپلود تصاویر سفارشی جایگزین کنید و اندازه نمایش آن‌ها را تنظیم کنید.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {manageableIcons.map(({ key, name, default: defaultIcon }) => {
                    const currentIcon = brandingSettings.icons?.[key];
                    const currentSize = currentIcon?.size || getDefaultIconSize(key);

                    return (
                        <div key={key} className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 flex flex-col items-center">
                            <h3 className="text-sm font-semibold text-gray-800 mb-3">{name}</h3>
                            
                            <div className="w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center p-2 border border-gray-300 mb-4">
                                {currentIcon?.url ? (
                                    <img 
                                        src={currentIcon.url} 
                                        alt={name} 
                                        className="max-w-full max-h-full object-contain" 
                                        style={{ width: `${currentSize}px`, height: `${currentSize}px`}}
                                    />
                                ) : (
                                    <div className="p-4">{defaultIcon}</div>
                                )}
                            </div>

                            <label className="w-full text-center px-4 py-2 bg-blue-50 text-blue-700 rounded-md shadow-sm tracking-wide border border-blue-200 cursor-pointer hover:bg-blue-100 transition-colors text-xs font-bold">
                                <span>آپلود آیکن جدید</span>
                                <input
                                    type='file'
                                    className="hidden"
                                    accept="image/gif,image/jpeg,image/png"
                                    onChange={(e) => handleIconUpload(key, e.target.files?.[0])}
                                />
                            </label>

                            <div className="w-full mt-4">
                                <label className="text-xs text-gray-500">اندازه آیکن: {currentSize}px</label>
                                <input
                                    type="range"
                                    min="16"
                                    max="48"
                                    step="1"
                                    value={currentSize}
                                    onChange={(e) => handleIconSizeChange(key, parseInt(e.target.value, 10))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                                    disabled={!currentIcon?.url}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default IconManagement;