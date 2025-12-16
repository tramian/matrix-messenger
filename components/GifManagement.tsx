import React, { useState, useEffect } from 'react';
import type { BrandingSettings } from '../types';
import { setItem, getItem, deleteItem } from '../utils/audioUtils';

interface GifManagementProps {
    brandingSettings: BrandingSettings;
    onUpdateSettings: (settings: Partial<BrandingSettings>) => void;
}

const GifManagement: React.FC<GifManagementProps> = ({ brandingSettings, onUpdateSettings }) => {
    const [previews, setPreviews] = useState<Record<string, string>>({});

    useEffect(() => {
        let alive = true;
        const loadPreviews = async () => {
            const newPreviews: Record<string, string> = {};
            const gifKeys = Object.keys(brandingSettings.gifs || {});
            for (const key of gifKeys) {
                try {
                    const blob = await getItem(`gif-${key}`);
                    if (blob && alive) {
                        newPreviews[key] = URL.createObjectURL(blob);
                    }
                } catch (e) {
                    console.error(`Failed to load preview for gif ${key}`, e);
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
    }, [brandingSettings.gifs]);

    const handleImageUpload = async (slot: number, file: File | undefined) => {
        if (!file || !file.type.startsWith('image/gif')) {
            if (file === undefined) return;
            alert("لطفا یک فایل گیف (GIF) معتبر انتخاب کنید.");
            return;
        }

        try {
            await setItem(`gif-${slot}`, file);
            const newGifs = { ...(brandingSettings.gifs || {}), [slot]: true };
            onUpdateSettings({ gifs: newGifs });
        } catch (e) {
            console.error("Failed to save GIF to IndexedDB", e);
            alert("خطا در ذخیره گیف.");
        }
    };
    
    const handleRemoveImage = async (slot: number) => {
        try {
            await deleteItem(`gif-${slot}`);
            const { [slot.toString()]: _, ...rest } = brandingSettings.gifs || {};
            onUpdateSettings({ gifs: rest });
        } catch (e) {
            console.error("Failed to delete GIF from IndexedDB", e);
            alert("خطا در حذف گیف.");
        }
    };

    const slots = Array.from({ length: 100 }, (_, i) => i + 1);

    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">مدیریت گیف‌های متحرک</h2>
            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">آپلود گیف (100 اسلات)</h3>
                <p className="text-gray-600 leading-relaxed mb-4">
                    گیف‌های آپلود شده در این بخش، در پنجره انتخاب شکلک‌های متحرک در چت برای کاربران قابل دسترس خواهند بود.
                </p>
                <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-4">
                    {slots.map(slot => (
                        <div key={slot} className="aspect-square">
                           <label className="cursor-pointer group flex flex-col items-center justify-center w-full h-full bg-gray-100 rounded-md border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors relative overflow-hidden">
                               <input
                                   type="file"
                                   accept="image/gif"
                                   className="hidden"
                                   onChange={(e) => handleImageUpload(slot, e.target.files?.[0])}
                               />
                               {previews[slot] ? (
                                   <>
                                      <img src={previews[slot]} alt={`GIF ${slot}`} className="w-full h-full object-cover" />
                                      <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                                            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                                         </svg>
                                      </div>
                                       <button 
                                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRemoveImage(slot); }}
                                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="حذف گیف"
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

export default GifManagement;