

import React, { useState, useRef } from 'react';
import type { UserProfile } from '../types';

interface ProfileSettingsModalProps {
    user: UserProfile;
    onClose: () => void;
    onSave: (data: { displayName: string; avatarUrl: string; email?: string; gender?: 'Male' | 'Female'; age?: string }) => void;
    onLogout?: () => void;
}

const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({ user, onClose, onSave, onLogout }) => {
    const [displayName, setDisplayName] = useState(user.displayName || user.username);
    const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
    const [email, setEmail] = useState(user.email || '');
    const [gender, setGender] = useState<'Male' | 'Female'>(user.gender || 'Male');
    const [age, setAge] = useState(user.age || '');
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSave = () => {
        onSave({ displayName, avatarUrl, email, gender, age });
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageUrl = e.target?.result as string;
                if (!imageUrl) return;

                const img = new Image();
                img.onload = () => {
                    if (img.width > 650 || img.height > 350) {
                        alert(`حداکثر اندازه عکس باید 650x350 پیکسل باشد. اندازه عکس شما ${img.width}x${img.height} پیکسل است.`);
                    } else {
                        setAvatarUrl(imageUrl);
                    }
                };
                img.src = imageUrl;
            };
            reader.readAsDataURL(file);
        }
    };

    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };
    
    const formatTime = (seconds: number = 0) => {
        if (!seconds || seconds < 60) return `~۰ دقیقه`;
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours} ساعت و ${minutes} دقیقه`;
    };


    return (
        <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-settings-title"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 space-y-6 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="flex justify-between items-center">
                    <h2 id="profile-settings-title" className="text-2xl font-bold text-gray-900">
                        تنظیمات پروفایل
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex justify-around items-center bg-gray-50 p-3 rounded-lg border border-gray-200 text-center">
                    <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">ماین طلا</p>
                        <p className="text-2xl font-bold text-yellow-600 flex items-center justify-center gap-1">
                           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-2.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" clipRule="evenodd" />
                              <path d="M10 4.5a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 4.5zM5.25 10a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM12.5 10a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM10 14.5a.75.75 0 01-.75.75v1.5a.75.75 0 011.5 0v-1.5a.75.75 0 01-.75-.75z" />
                           </svg>
                            {user.coins || 0}
                        </p>
                    </div>
                    <div className="border-l border-gray-200 h-12"></div>
                    <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">زمان آنلاین</p>
                        <p className="text-lg font-semibold text-gray-800">{formatTime(user.totalOnlineTime)}</p>
                    </div>
                </div>

                <div className="flex justify-center">
                    {avatarUrl ? (
                        <img src={avatarUrl} alt="Avatar Preview" className="w-24 h-24 rounded-full object-cover border-2 border-blue-500" />
                    ) : (
                        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center border-2 border-gray-300">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    <div>
                        <label htmlFor="displayName" className="block text-sm font-medium text-gray-600 mb-1">
                           نام نمایشی
                        </label>
                        <input
                            id="displayName"
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="نام نمایشی خود را وارد کنید"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-600 mb-1">
                           ایمیل
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="example@mail.com"
                            dir="ltr"
                        />
                    </div>
                    <div className="flex gap-2">
                        <div className="w-1/2">
                            <label htmlFor="gender" className="block text-sm font-medium text-gray-600 mb-1">
                                جنسیت
                            </label>
                            <select 
                                id="gender"
                                value={gender} 
                                onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                                className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Male">مرد</option>
                                <option value="Female">زن</option>
                            </select>
                        </div>
                        <div className="w-1/2">
                            <label htmlFor="age" className="block text-sm font-medium text-gray-600 mb-1">
                                سن
                            </label>
                            <input
                                id="age"
                                type="number"
                                value={age}
                                onChange={(e) => setAge(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="سن"
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="avatarUrl" className="block text-sm font-medium text-gray-600 mb-1">
                           آدرس URL عکس پروفایل
                        </label>
                        <input
                            id="avatarUrl"
                            type="text"
                            value={avatarUrl}
                            onChange={(e) => setAvatarUrl(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="https://example.com/avatar.png"
                        />
                    </div>
                    <div>
                        <p className="text-center text-sm text-gray-500 my-2">یا</p>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                        />
                        <button
                            onClick={triggerFileSelect}
                            className="w-full flex justify-center items-center gap-2 px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors border border-gray-300"
                        >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                            آپلود عکس
                        </button>
                    </div>
                </div>
                
                {onLogout && (
                    <div className="border-t border-gray-200 pt-4 mt-2">
                        <button
                            onClick={onLogout}
                            className="w-full flex justify-between items-center px-4 py-2 text-sm font-medium text-red-600 border border-red-500/30 rounded-md hover:bg-red-500/10 transition-colors"
                        >
                            <span>خروج از حساب کاربری</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                            </svg>
                        </button>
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
                        className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                        ذخیره تغییرات
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettingsModal;
