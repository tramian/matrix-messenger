import React, { useState, useEffect } from 'react';
import type { BrandingSettings } from '../types';
import { getItem } from '../utils/audioUtils';

interface GifPickerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectGif: (gifDataUrl: string) => void;
    brandingSettings: BrandingSettings;
}

const GifPickerModal: React.FC<GifPickerModalProps> = ({ isOpen, onClose, onSelectGif, brandingSettings }) => {
    const [previews, setPreviews] = useState<Record<string, string>>({});

    useEffect(() => {
        if (!isOpen) return;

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
    }, [isOpen, brandingSettings.gifs]);

    const handleSelect = async (slot: number) => {
        try {
            const blob = await getItem(`gif-${slot}`);
            if (blob) {
                const reader = new FileReader();
                reader.onload = () => {
                    onSelectGif(reader.result as string);
                    onClose();
                };
                reader.readAsDataURL(blob);
            }
        } catch (e) {
            console.error("Failed to read GIF for sending", e);
        }
    };

    if (!isOpen) return null;

    const filledSlots = Object.keys(brandingSettings.gifs || {}).map(Number).sort((a,b) => a-b);

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-[450px] h-[500px] flex flex-col"
                onClick={e => e.stopPropagation()}
                dir="rtl"
            >
                <div className="p-3 border-b border-gray-200 flex items-center justify-between shrink-0">
                    <h2 className="text-md font-bold text-gray-800">انتخاب گیف متحرک</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-2">
                    {filledSlots.length > 0 ? (
                        <div className="grid grid-cols-4 gap-2">
                            {filledSlots.map(slot => (
                                <button
                                    key={slot}
                                    className="aspect-square bg-gray-100 rounded-md overflow-hidden hover:ring-2 hover:ring-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    onClick={() => handleSelect(slot)}
                                >
                                    {previews[slot] ? (
                                        <img src={previews[slot]} alt={`GIF ${slot}`} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-gray-200 animate-pulse"></div>
                                    )}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                            <p>هنوز هیچ گیفی آپلود نشده است.</p>
                            <p className="text-xs mt-1">از پنل مدیریت بخش "گیف" اقدام کنید.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default GifPickerModal;