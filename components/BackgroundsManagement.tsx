
import React, { useState, useEffect } from 'react';
import type { BrandingSettings } from '../types';
import { setItem, getItem, deleteItem } from '../utils/audioUtils';

interface BackgroundsManagementProps {
    brandingSettings: BrandingSettings;
    onUpdateSettings: (settings: Partial<BrandingSettings>) => void;
}

const BackgroundsManagement: React.FC<BackgroundsManagementProps> = ({ brandingSettings, onUpdateSettings }) => {
    const [rotationInterval, setRotationInterval] = useState(brandingSettings.backgroundRotationInterval || 24);
    const [showSuccess, setShowSuccess] = useState(false);
    const [previews, setPreviews] = useState<Record<string, string>>({});

    useEffect(() => {
        let alive = true;
        const loadPreviews = async () => {
            const newPreviews: Record<string, string> = {};
            const backgroundKeys = Object.keys(brandingSettings.chatBackgrounds || {});
            for (const key of backgroundKeys) {
                try {
                    const blob = await getItem(`chatBackground-${key}`);
                    if (blob && alive) {
                        newPreviews[key] = URL.createObjectURL(blob);
                    }
                } catch (e) {
                    console.error(`Failed to load preview for bg ${key}`, e);
                }
            }
            if (alive) {
                setPreviews(newPreviews);
            }
        };
        loadPreviews();

        return () => {
            alive = false;
            Object.values(previews).forEach(URL.revokeObjectURL);
        };
    }, [brandingSettings.chatBackgrounds]);


    const handleSaveSettings = () => {
        onUpdateSettings({ backgroundRotationInterval: rotationInterval });
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 2000);
    };

    const handleImageUpload = async (slot: number, file: File | undefined) => {
        if (!file || !file.type.startsWith('image/')) {
            if (file === undefined) return;
            alert("لطفا یک فایل عکس معتبر انتخاب کنید.");
            return;
        }

        try {
            await setItem(`chatBackground-${slot}`, file);
            const newBackgrounds = { ...(brandingSettings.chatBackgrounds || {}), [slot]: true };
            onUpdateSettings({ chatBackgrounds: newBackgrounds });
        } catch (e) {
            console.error("Failed to save background to IndexedDB", e);
            alert("خطا در ذخیره پس‌زمینه در پایگاه داده.");
        }
    };
    
    const handleRemoveImage = async (slot: number) => {
        try {
            await deleteItem(`chatBackground-${slot}`);
            const { [slot.toString()]: _, ...rest } = brandingSettings.chatBackgrounds || {};
            onUpdateSettings({ chatBackgrounds: rest });
        } catch (e) {
            console.error("Failed to delete background from IndexedDB", e);
            alert("خطا در حذف پس‌زمینه.");
        }
    };

    const slots = Array.from({ length: 30 }, (_, i) => i + 1);

    return (
        <div className="animate-fade-in">
             <h2 className="text-2xl font-bold text-gray-900 mb-6">مدیریت بگراندهای چت</h2>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">تنظیمات چرخش بگراند</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    برنامه به صورت خودکار و تصادفی یکی از بگراندهای آپلود شده را در بازه زمانی مشخص شده نمایش می‌دهد.
                </p>
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                        <label htmlFor="rotationInterval" className="text-gray-700 font-medium">
                           تغییر بگراند هر:
                        </label>
                        <input
                            id="rotationInterval"
                            type="number"
                            min="1"
                            value={rotationInterval}
                            onChange={(e) => setRotationInterval(parseInt(e.target.value, 10) || 24)}
                            className="w-24 bg-gray-100 text-gray-900 rounded-md p-1.5 border border-gray-300 text-center focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <span className="text-gray-700 font-medium">ساعت</span>
                    </div>
                </div>
                <div className="mt-6">
                     <button
                        onClick={handleSaveSettings}
                        className="px-5 py-2 font-semibold text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white"
                    >
                        ذخیره تنظیمات
                    </button>
                    {showSuccess && <span className="ml-4 text-green-600 text-sm animate-fade-in">تنظیمات با موفقیت ذخیره شد!</span>}
                </div>
             </div>

             <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">آپلود بگراندها (30 اسلات)</h3>
                 <p className="text-gray-600 leading-relaxed mb-4">
                    برای هر اسلات یک تصویر آپلود کنید. تصاویر بلافاصله در پایگاه داده مرورگر ذخیره می‌شوند. برای حذف، روی سطل زباله کلیک کنید.
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                    {slots.map(slot => (
                        <div key={slot} className="aspect-video">
                           <label className="cursor-pointer group flex flex-col items-center justify-center w-full h-full bg-gray-100 rounded-md border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors relative overflow-hidden">
                               <input
                                   type="file"
                                   accept="image/*"
                                   className="hidden"
                                   onChange={(e) => handleImageUpload(slot, e.target.files?.[0])}
                               />
                               {previews[slot] ? (
                                   <>
                                      <img src={previews[slot]} alt={`Background ${slot}`} className="w-full h-full object-cover" />
                                      <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                         </svg>
                                      </div>
                                       <button 
                                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRemoveImage(slot); }}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="حذف بگراند"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                   </>
                               ) : (
                                   <div className="text-center text-gray-400 p-2">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                     </svg>
                                     <span className="text-xs mt-1 block">آپلود</span>
                                   </div>
                               )}
                               <span className="absolute bottom-1 left-1 text-[10px] font-mono bg-black/50 text-white px-1 rounded-sm">{slot}</span>
                           </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BackgroundsManagement;