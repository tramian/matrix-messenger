import React from 'react';
import type { BrandingSettings } from '../types';

interface SupportAvatarManagementModalProps {
    brandingSettings: BrandingSettings;
    onUpdateSettings: (settings: Partial<BrandingSettings>) => void;
    onClose: () => void;
}

const ImageUploader: React.FC<{
    label: string;
    currentUrl?: string;
    onUpload: (base64: string) => void;
}> = ({ label, currentUrl, onUpload }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && ['image/png', 'image/jpeg', 'image/gif'].includes(file.type)) {
            const reader = new FileReader();
            reader.onload = (event) => {
                onUpload(event.target?.result as string);
            };
            reader.readAsDataURL(file);
        } else {
            alert('فرمت فایل نامعتبر است. لطفا از PNG, JPG, or GIF استفاده کنید.');
        }
    };

    return (
        <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
            <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden border border-gray-300">
                    {currentUrl ? (
                        <img src={currentUrl} alt={`${label} preview`} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-xs text-gray-500">پیش‌نمایش</span>
                    )}
                </div>
                <label className="cursor-pointer bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold py-2 px-4 rounded text-sm">
                    آپلود عکس
                    <input type="file" accept="image/png, image/jpeg, image/gif" className="hidden" onChange={handleFileChange} />
                </label>
            </div>
        </div>
    );
};

const SupportAvatarManagementModal: React.FC<SupportAvatarManagementModalProps> = ({ brandingSettings, onUpdateSettings, onClose }) => {
    const handleUpload = (type: 'defaultUrl' | 'hoverUrl', base64: string) => {
        onUpdateSettings({
            supportAvatar: {
                ...brandingSettings.supportAvatar,
                [type]: base64,
            },
        });
    };

    return (
        <div className="fixed inset-0 bg-gray-900/80 z-[110] flex items-center justify-center p-4" onClick={onClose} dir="rtl">
            <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">آپلود آواتار پشتیبانی</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <ImageUploader
                        label="عکس پیش‌فرض (بدون هاور)"
                        currentUrl={brandingSettings.supportAvatar?.defaultUrl}
                        onUpload={(base64) => handleUpload('defaultUrl', base64)}
                    />
                    <ImageUploader
                        label="عکس در حالت هاور (رفتن موس روی عکس)"
                        currentUrl={brandingSettings.supportAvatar?.hoverUrl}
                        onUpload={(base64) => handleUpload('hoverUrl', base64)}
                    />
                </div>

                <div className="p-4 border-t border-gray-200 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                    >
                        بستن
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SupportAvatarManagementModal;