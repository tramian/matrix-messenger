
import React, { useState, useRef } from 'react';

interface CreateTopicModalProps {
    onClose: () => void;
    onCreate: (name: string, backgroundColor?: string, imageUrl?: string) => void;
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

const CreateTopicModal: React.FC<CreateTopicModalProps> = ({ onClose, onCreate }) => {
    const [name, setName] = useState('');
    const [backgroundColor, setBackgroundColor] = useState<string>('');
    const [imageUrl, setImageUrl] = useState<string>('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleCreate = () => {
        if (name.trim()) {
            onCreate(name.trim(), backgroundColor || undefined, imageUrl || undefined);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setImageUrl(ev.target?.result as string);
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
            aria-labelledby="create-topic-title"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 space-y-6 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center">
                    <h2 id="create-topic-title" className="text-2xl font-bold text-gray-900">
                        ایجاد موضوع جدید
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="topicName" className="block text-sm font-medium text-gray-600 mb-1">
                           نام موضوع
                        </label>
                        <input
                            id="topicName"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="نام موضوع جدید"
                            required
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
                        <label className="block text-sm font-medium text-gray-600 mb-2">تصویر بنر (اختیاری)</label>
                        <p className="text-xs text-gray-500 mb-2">حداکثر اندازه عکس 250 در 90 پیکسل باشد.</p>
                        <div 
                            className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 hover:border-blue-500 transition-colors cursor-pointer relative overflow-hidden group" 
                            onClick={() => fileInputRef.current?.click()}
                            style={{ minHeight: '120px' }}
                        >
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                            {imageUrl ? (
                                <div className="relative w-full flex justify-center items-center flex-col">
                                    <img src={imageUrl} alt="Preview" className="max-w-full h-auto max-h-[90px] object-cover rounded-md shadow-sm border border-gray-200" />
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                                        <span className="text-white text-sm font-medium">تغییر تصویر</span>
                                    </div>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setImageUrl(''); }}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 z-10"
                                        title="حذف تصویر"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    <span className="text-sm font-medium">برای آپلود بنر کلیک کنید</span>
                                </div>
                            )}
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

export default CreateTopicModal;
