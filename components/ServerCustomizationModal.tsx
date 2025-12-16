import React, { useState, useRef } from 'react';
import type { Server } from '../types';

interface ServerCustomizationModalProps {
    server: Server;
    onClose: () => void;
    onSave: (data: { iconUrl?: string; bannerUrl?: string; description?: string; bannerUrlLink?: string; bannerAnimationEnabled?: boolean; }) => void;
}

const ImageUpload: React.FC<{
    label: string;
    description: string;
    currentImageUrl: string;
    onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    accept: string;
    maxSize: string;
}> = ({ label, description, currentImageUrl, onFileChange, accept, maxSize }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleBoxClick = () => {
        fileInputRef.current?.click();
    };
    
    return (
        <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-600">
                {label}
            </label>
            <p className="text-xs text-gray-500">{description ? `${description} ` : ''}(حداکثر {maxSize})</p>
            <div 
                className="mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:border-blue-500 bg-gray-50 min-h-[90px]"
                onClick={handleBoxClick}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={onFileChange}
                    accept={accept}
                    className="hidden"
                />
                {currentImageUrl ? (
                    <img src={currentImageUrl} alt="Preview" className="max-h-24 rounded-md object-contain" />
                ) : (
                    <div className="space-y-1 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p className="text-xs text-gray-500">
                            فرمت‌های مجاز: PNG, JPG, GIF
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

const ServerCustomizationModal: React.FC<ServerCustomizationModalProps> = ({ server, onClose, onSave }) => {
    const [iconUrl, setIconUrl] = useState(server.iconUrl || '');
    const [bannerUrl, setBannerUrl] = useState(server.bannerUrl || '');
    const [bannerUrlLink, setBannerUrlLink] = useState(server.bannerUrlLink || '');
    const [description, setDescription] = useState(server.description || '');
    const [bannerAnimationEnabled, setBannerAnimationEnabled] = useState(server.bannerAnimationEnabled || false);

    const handleSave = () => {
        onSave({ iconUrl, bannerUrl, description, bannerUrlLink, bannerAnimationEnabled });
    };
    
    const handleFileChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (!['image/jpeg', 'image/png', 'image/gif'].includes(file.type)) {
                alert('فقط فرمت‌های PNG، JPG و GIF مجاز هستند.');
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                setter(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="server-custom-title"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex-shrink-0 flex justify-between items-center mb-6">
                    <h2 id="server-custom-title" className="text-2xl font-bold text-gray-900">
                        سفارشی‌سازی سرور
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto pr-2 space-y-6">
                    <ImageUpload 
                        label="آیکون سرور"
                        description="تصویری که در لیست سرورها نمایش داده می‌شود."
                        currentImageUrl={iconUrl}
                        onFileChange={handleFileChange(setIconUrl)}
                        accept="image/png, image/jpeg, image/gif"
                        maxSize="50x50 پیکسل"
                    />

                    <ImageUpload 
                        label="بنر سرور"
                        description=""
                        currentImageUrl={bannerUrl}
                        onFileChange={handleFileChange(setBannerUrl)}
                        accept="image/png, image/jpeg, image/gif"
                        maxSize="1150x137 پیکسل"
                    />
                    
                    <div className="space-y-2">
                        <label className="flex items-center space-x-2 space-x-reverse cursor-pointer">
                            <input
                                type="checkbox"
                                checked={bannerAnimationEnabled}
                                onChange={(e) => setBannerAnimationEnabled(e.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">فعال‌سازی انیمیشن نورانی بنر</span>
                        </label>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="bannerUrlLink" className="block text-sm font-medium text-gray-600">
                            لینک بنر (اختیاری)
                        </label>
                        <p className="text-xs text-gray-500">آدرس اینترنتی که با کلیک روی بنر باز می‌شود.</p>
                        <input
                            id="bannerUrlLink"
                            type="url"
                            value={bannerUrlLink}
                            onChange={(e) => setBannerUrlLink(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="https://example.com"
                            dir="ltr"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="serverDescription" className="block text-sm font-medium text-gray-600">
                            توضیحات سرور
                        </label>
                        <p className="text-xs text-gray-500">توضیحاتی که در صفحه جستجوی سرور نمایش داده می‌شود.</p>
                        <textarea
                            id="serverDescription"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={150}
                            rows={3}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            placeholder="سرور ما برای علاقه‌مندان به..."
                        />
                        <p className="text-right text-xs text-gray-500" dir="ltr">
                            {description.length} / 150
                        </p>
                    </div>
                </div>

                <div className="flex-shrink-0 flex justify-end items-center gap-3 pt-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                        انصراف
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                        ذخیره تغییرات
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ServerCustomizationModal;