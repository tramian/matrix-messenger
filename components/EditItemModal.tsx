

import React, { useState } from 'react';
import type { Room } from '../types';

interface EditItemModalProps {
    itemTypeLabel: string;
    item: Room;
    onClose: () => void;
    onSave: (data: Partial<Room>) => void;
}

const colors = [
    '#ef4444', // red-500
    '#f97316', // orange-500
    '#eab308', // yellow-500
    '#22c55e', // green-500
    '#3b82f6', // blue-500
    '#8b5cf6', // violet-500
    '#ec4899', // pink-500
];

const EditItemModal: React.FC<EditItemModalProps> = ({ itemTypeLabel, item, onClose, onSave }) => {
    const [name, setName] = useState(item.name);
    const [backgroundColor, setBackgroundColor] = useState(item.backgroundColor || '');
    const [isLocked, setIsLocked] = useState(item.isLocked || false);
    const [password, setPassword] = useState(item.password || '');
    const [chatMode, setChatMode] = useState(item.chatMode || 'free');
    const [speakDuration, setSpeakDuration] = useState((item.speakDuration || 60) / 60); // Show in minutes

    const handleSave = () => {
        if (name.trim()) {
            const dataToSave: Partial<Room> = {
                name: name.trim(),
                backgroundColor,
                isLocked,
                password: isLocked ? password : '',
                chatMode,
            };

            if (chatMode === 'queue') {
                dataToSave.speakDuration = Math.max(1, speakDuration) * 60; // Save in seconds
            } else {
                dataToSave.speakDuration = undefined;
                dataToSave.voiceQueue = [];
                dataToSave.currentSpeaker = undefined;
            }

            onSave(dataToSave);
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-item-title"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 space-y-4 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center">
                    <h2 id="edit-item-title" className="text-2xl font-bold text-gray-900">
                        ویرایش {itemTypeLabel}
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div>
                    <label htmlFor="itemName" className="block text-sm font-medium text-gray-600 mb-1">
                       نام جدید
                    </label>
                    <input
                        id="itemName"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="نام جدید را وارد کنید"
                        required
                        autoFocus
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-2">رنگ پس‌زمینه (اختیاری)</label>
                    <div className="flex items-center justify-center gap-2">
                        {colors.map(color => (
                            <button
                                key={color}
                                type="button"
                                className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${backgroundColor === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                                style={{ backgroundColor: color }}
                                onClick={() => setBackgroundColor(backgroundColor === color ? '' : color)}
                                aria-label={`Select color ${color}`}
                            />
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">حالت چت صوتی</label>
                    <select
                        value={chatMode}
                        onChange={(e) => setChatMode(e.target.value as 'free' | 'queue')}
                        className="w-full px-3 py-2 border border-gray-300 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="free">صحبت آزاد</option>
                        <option value="queue">نوبت‌دهی</option>
                    </select>
                </div>

                {chatMode === 'queue' && (
                    <div className="animate-fade-in">
                        <label htmlFor="speakDuration" className="block text-sm font-medium text-gray-600 mb-1">
                            مدت زمان صحبت برای هر کاربر (دقیقه)
                        </label>
                        <input
                            id="speakDuration"
                            type="number"
                            value={speakDuration}
                            onChange={(e) => setSpeakDuration(parseInt(e.target.value, 10))}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            min="1"
                        />
                    </div>
                )}

                <div>
                    <label className="flex items-center space-x-2 space-x-reverse cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isLocked}
                            onChange={(e) => {
                                const checked = e.target.checked;
                                setIsLocked(checked);
                                if (!checked) {
                                    setPassword('');
                                }
                            }}
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">قفل کردن کانال با رمز عبور</span>
                    </label>
                </div>

                {isLocked && (
                    <div className="animate-fade-in">
                        <label htmlFor="itemPassword" className="block text-sm font-medium text-gray-600 mb-1">
                           رمز عبور کانال
                        </label>
                        <input
                            id="itemPassword"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="یک رمز عبور وارد کنید"
                        />
                    </div>
                )}

                <div className="flex justify-end items-center gap-3 pt-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                        انصراف
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={!name.trim()}
                        className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed"
                    >
                        ذخیره
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditItemModal;