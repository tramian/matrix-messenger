

import React, { useState } from 'react';
import type { Room } from '../types';

interface CreateRoomModalProps {
    onClose: () => void;
    onCreate: (name: string, backgroundColor?: string, categoryId?: string) => void;
    topics: Room[];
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

const CreateRoomModal: React.FC<CreateRoomModalProps> = ({ onClose, onCreate, topics }) => {
    const [name, setName] = useState('');
    const [backgroundColor, setBackgroundColor] = useState<string>('');
    const [selectedTopicId, setSelectedTopicId] = useState<string>('');

    const handleCreate = () => {
        if (name.trim()) {
            onCreate(name.trim(), backgroundColor, selectedTopicId || undefined);
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-room-title"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 space-y-6 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center">
                    <h2 id="create-room-title" className="text-2xl font-bold text-gray-900">
                        ایجاد کانال
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="roomName" className="block text-sm font-medium text-gray-600 mb-1">
                           نام کانال
                        </label>
                        <input
                            id="roomName"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="نام جدید"
                            required
                        />
                    </div>
                    
                    {topics.length > 0 && (
                        <div>
                            <label htmlFor="topic" className="block text-sm font-medium text-gray-600 mb-1">
                                انتخاب موضوع (اختیاری)
                            </label>
                            <select
                                id="topic"
                                value={selectedTopicId}
                                onChange={(e) => setSelectedTopicId(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">بدون موضوع</option>
                                {topics.map(topic => (
                                    <option key={topic.id} value={topic.id}>{topic.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label htmlFor="backgroundColor" className="block text-sm font-medium text-gray-600 mb-2">رنگ پس‌زمینه (اختیاری)</label>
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
                </div>

                <div className="flex justify-end items-center gap-3 pt-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                        انصراف
                    </button>
                    <button
                        onClick={handleCreate}
                        disabled={!name.trim()}
                        className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed"
                    >
                        ایجاد
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateRoomModal;