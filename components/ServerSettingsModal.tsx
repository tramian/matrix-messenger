
import React, { useState, useRef, useMemo } from 'react';
import type { Server, UserProfile } from '../types';

interface ServerSettingsModalProps {
    server: Server;
    currentUser: UserProfile;
    onClose: () => void;
    onSave: (data: Partial<Server>) => void;
    onOpenDetailedDeletion: (server: Server) => void;
    allUsers: UserProfile[];
    serverMembers: string[];
    onAddUser: (serverId: string, username: string) => void;
    onRemoveUser: (serverId: string, username: string) => void;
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

const ServerSettingsModal: React.FC<ServerSettingsModalProps> = ({ server, currentUser, onClose, onSave, onOpenDetailedDeletion, allUsers, serverMembers, onAddUser, onRemoveUser }) => {
    const [name, setName] = useState(server.name);
    const [nameColor, setNameColor] = useState(server.nameColor || '');
    const [randomNameColor, setRandomNameColor] = useState(server.randomNameColor || false);
    const addUserSelectRef = useRef<HTMLSelectElement>(null);

    const isAdminManaging = currentUser.adminLevel === 2 && server.ownerId !== currentUser.username;
    const canDelete = currentUser.adminLevel === 2 || currentUser.username === server.ownerId;


    const members = useMemo(() => {
        return allUsers
            .filter(u => serverMembers.includes(u.username))
            .sort((a, b) => a.username.localeCompare(b.username));
    }, [allUsers, serverMembers]);

    const nonMembers = useMemo(() => {
        return allUsers
            .filter(u => !serverMembers.includes(u.username))
            .sort((a, b) => a.username.localeCompare(b.username));
    }, [allUsers, serverMembers]);

    const handleAddUserClick = () => {
        const usernameToAdd = addUserSelectRef.current?.value;
        if (usernameToAdd) {
            onAddUser(server.id, usernameToAdd);
            if(addUserSelectRef.current) {
                addUserSelectRef.current.value = ""; // Reset select
            }
        }
    };

    const handleSave = () => {
        onSave({ name, nameColor, randomNameColor });
    };
    
    return (
        <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="server-settings-title"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex-shrink-0 flex justify-between items-center mb-6">
                    <h2 id="server-settings-title" className="text-2xl font-bold text-gray-900">
                        {isAdminManaging ? "تنظیمات سرور (مدیریت ادمین)" : "تنظیمات سرور"}
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto pr-2 space-y-6">
                    
                    <div>
                        <label htmlFor="serverName" className="block text-sm font-medium text-gray-600 mb-1">
                        نام سرور
                        </label>
                        <input
                            id="serverName"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="نام سرور خود را وارد کنید"
                            required
                        />
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">رنگ نام سرور</h3>
                        
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-600 mb-2">انتخاب رنگ</label>
                            <div className="flex items-center justify-center gap-2">
                                {colors.map(color => (
                                    <button
                                        key={color}
                                        type="button"
                                        className={`w-8 h-8 rounded-full transition-transform transform hover:scale-110 ${!randomNameColor && nameColor === color ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`}
                                        style={{ backgroundColor: color }}
                                        onClick={() => {
                                            setNameColor(nameColor === color ? '' : color);
                                            setRandomNameColor(false);
                                        }}
                                        aria-label={`Select color ${color}`}
                                    />
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="flex items-center space-x-2 space-x-reverse cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={randomNameColor}
                                    onChange={(e) => {
                                        setRandomNameColor(e.target.checked);
                                        if (e.target.checked) {
                                            setNameColor('');
                                        }
                                    }}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700">استفاده از رنگ تصادفی متحرک</span>
                            </label>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-4 mt-4">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">مدیریت اعضا ({members.length})</h3>
                        
                        <div className="bg-gray-50 p-3 rounded-md mb-4 border border-gray-200">
                             <label htmlFor="addUser" className="block text-sm font-medium text-gray-600 mb-1">
                                افزودن عضو جدید
                            </label>
                            <div className="flex gap-2">
                                <select 
                                    id="addUser" 
                                    ref={addUserSelectRef} 
                                    className="w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">-- انتخاب کاربر --</option>
                                    {nonMembers.map(user => (
                                        <option key={user.username} value={user.username}>{user.displayName || user.username}</option>
                                    ))}
                                </select>
                                <button onClick={handleAddUserClick} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 transition-colors">افزودن</button>
                            </div>
                        </div>

                        <div className="space-y-2 max-h-40 overflow-y-auto">
                            {members.map(user => (
                                <div key={user.username} className="flex items-center justify-between p-2 pl-3 bg-white rounded-md border border-gray-200">
                                    <div className="flex items-center gap-2">
                                        <span className="font-medium text-gray-800">{user.displayName || user.username}</span>
                                        {server.ownerId === user.username && <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-0.5 rounded-full">مالک</span>}
                                    </div>
                                    {server.ownerId !== user.username && (
                                        <button 
                                            onClick={() => onRemoveUser(server.id, user.username)} 
                                            className="text-gray-500 hover:text-red-600 p-1"
                                            title="حذف کاربر"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {canDelete && (
                        <div className="border-t border-red-500/20 pt-4 mt-6">
                            <h3 className="text-lg font-bold text-red-600 mb-2">منطقه خطرناک</h3>
                            <p className="text-sm text-gray-500 mb-4">حذف سرور یک عمل دائمی است و قابل بازگشت نیست. تمام کانال‌ها و پیام‌ها برای همیشه حذف خواهند شد.</p>
                            <button
                                onClick={() => onOpenDetailedDeletion(server)}
                                className="w-full px-4 py-2 text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors"
                            >
                                حذف سرور
                            </button>
                        </div>
                    )}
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
                        disabled={!name.trim()}
                        className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:bg-blue-800 disabled:cursor-not-allowed"
                    >
                        ذخیره تغییرات
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ServerSettingsModal;
