import React, { useState, useMemo } from 'react';
import type { UserProfile, PunishmentLogEntry, Room, Server, UserRole, PunishmentType } from '../types';

interface AdminActionModalProps {
    targetUser: UserProfile;
    currentUser: UserProfile;
    activeServer: Server;
    rooms: Room[];
    punishmentLog: PunishmentLogEntry[];
    onClose: () => void;
    onPromote: (targetUsername: string, role: UserRole) => void;
    onDemote: (targetUsername: string) => void;
    onApplyPunishment: (targetUsername: string, action: PunishmentType, details?: any) => void;
    onRevokePunishment: (logId: string) => void;
}

const AccordionSection: React.FC<{ title: string; isOpen: boolean; onToggle: () => void; children: React.ReactNode; }> = ({ title, isOpen, onToggle, children }) => {
    return (
        <div className="border-b border-gray-200">
            <button onClick={onToggle} className="w-full flex justify-between items-center p-3 text-right hover:bg-gray-100 focus:outline-none">
                <span className="font-semibold text-gray-800">{title}</span>
                <svg className={`w-5 h-5 text-gray-500 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="p-3 bg-gray-50">
                    {children}
                </div>
            )}
        </div>
    );
};

const punishmentLabels: Record<PunishmentType, string> = {
    MUTE_VOICE: 'ساکت کردن کاربر',
    MUTE_CHAT: 'مسدود سازی کاربر از چت',
    BAN_FROM_CHANNEL: 'اخراج کردن از کانال',
    KICK_FROM_SERVER: 'محروم کردن کاربر از کل سرور',
    BAN_WEBCAM: 'مسدود سازی وب کم',
    BAN_SCREENSHARE: 'مسدود سازی اشتراک گذاری',
    REMOVE_FROM_QUEUE: 'پایین کشیدن کاربر از نوبت صحبت',
    MOVE_USER: 'جابه جایی کاربر به کانال دیگر'
};

const AdminActionModal: React.FC<AdminActionModalProps> = ({ targetUser, currentUser, activeServer, rooms, punishmentLog, onClose, onPromote, onDemote, onApplyPunishment, onRevokePunishment }) => {
    const [openSection, setOpenSection] = useState<string | null>(null);
    const [logSearchTerm, setLogSearchTerm] = useState('');
    const [isMovingUser, setIsMovingUser] = useState(false);
    const [moveTargetChannel, setMoveTargetChannel] = useState('');


    const targetUserRole = targetUser.serverRoles?.[activeServer.id] || null;

    const filteredLog = useMemo(() => {
        return punishmentLog
            .filter(entry => 
                entry.serverId === activeServer.id &&
                (entry.targetUsername.toLowerCase().includes(logSearchTerm.toLowerCase()) ||
                 entry.adminUsername.toLowerCase().includes(logSearchTerm.toLowerCase()))
            )
            .sort((a, b) => b.timestamp - a.timestamp);
    }, [punishmentLog, activeServer.id, logSearchTerm]);
    
    const handleMoveUser = () => {
        if (moveTargetChannel) {
            onApplyPunishment(targetUser.username, 'MOVE_USER', { targetChannelId: moveTargetChannel });
            setIsMovingUser(false);
        }
    }

    if (isMovingUser) {
         return (
             <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[80]" onClick={onClose}>
                <div className="bg-white rounded-lg shadow-2xl w-full max-w-[450px] flex flex-col overflow-hidden border border-gray-300" onClick={e => e.stopPropagation()} dir="rtl">
                    <div className="p-4 border-b">
                        <h3 className="font-semibold">انتقال کاربر {targetUser.username} به...</h3>
                    </div>
                    <div className="p-4 space-y-2 max-h-64 overflow-y-auto">
                        {rooms.filter(r => !r.isTopic).map(room => (
                            <label key={room.id} className="flex items-center gap-2 p-2 rounded hover:bg-gray-100">
                                <input type="radio" name="move-channel" value={room.id} checked={moveTargetChannel === room.id} onChange={(e) => setMoveTargetChannel(e.target.value)} />
                                <span>{room.name}</span>
                            </label>
                        ))}
                    </div>
                    <div className="p-4 border-t flex justify-end gap-2">
                        <button onClick={() => setIsMovingUser(false)} className="px-4 py-2 text-sm rounded bg-gray-200 hover:bg-gray-300">انصراف</button>
                        <button onClick={handleMoveUser} disabled={!moveTargetChannel} className="px-4 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">انتقال</button>
                    </div>
                </div>
             </div>
         )
    }

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[80]" onClick={onClose}>
            <div 
                className="bg-white rounded-lg shadow-2xl w-full max-w-[450px] h-[700px] max-h-[80vh] flex flex-col overflow-hidden border border-gray-300"
                onClick={e => e.stopPropagation()}
                dir="rtl"
            >
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">بخش مدیران</h2>
                        <p className="text-sm text-gray-600">مدیریت کاربر: <span className="font-semibold">{targetUser.displayName || targetUser.username}</span></p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
                </div>

                <div className="flex-grow overflow-y-auto">
                    <AccordionSection title="ارتقا کاربر به" isOpen={openSection === 'promote'} onToggle={() => setOpenSection(openSection === 'promote' ? null : 'promote')}>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <button onClick={() => onPromote(targetUser.username, 'channelManager')} disabled={targetUserRole === 'channelManager'} className="p-2 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed">مدیر کانال</button>
                            <button onClick={() => onPromote(targetUser.username, 'presenter')} disabled={targetUserRole === 'presenter'} className="p-2 bg-blue-100 text-blue-800 rounded hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed">مجری</button>
                        </div>
                    </AccordionSection>
                    
                    <AccordionSection title="عزل مدیر" isOpen={openSection === 'demote'} onToggle={() => setOpenSection(openSection === 'demote' ? null : 'demote')}>
                        <button onClick={() => onDemote(targetUser.username)} disabled={!targetUserRole} className="p-2 col-span-2 text-sm bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 disabled:opacity-50 disabled:cursor-not-allowed">عزل از مقام فعلی</button>
                    </AccordionSection>

                    <AccordionSection title="اعمال قانون" isOpen={openSection === 'punish'} onToggle={() => setOpenSection(openSection === 'punish' ? null : 'punish')}>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                        {Object.keys(punishmentLabels).map(key => {
                            if (key === 'MOVE_USER') {
                                return <button key={key} onClick={() => setIsMovingUser(true)} className="p-2 bg-red-100 text-red-800 rounded hover:bg-red-200">{punishmentLabels[key as PunishmentType]}</button>
                            }
                            return <button key={key} onClick={() => onApplyPunishment(targetUser.username, key as PunishmentType)} className="p-2 bg-red-100 text-red-800 rounded hover:bg-red-200">{punishmentLabels[key as PunishmentType]}</button>
                        })}
                        </div>
                    </AccordionSection>
                    
                    <div className="p-3">
                        <h3 className="font-semibold text-gray-800 mb-2">کاربران جریمه شده در این سرور</h3>
                        <input type="search" placeholder="جستجو در گزارشات..." value={logSearchTerm} onChange={e => setLogSearchTerm(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md mb-2 text-sm" />
                        <div className="max-h-48 overflow-y-auto space-y-2 border p-2 rounded-md bg-gray-50">
                            {filteredLog.length > 0 ? filteredLog.map(entry => (
                                <div key={entry.id} className={`p-2 rounded text-xs ${entry.revoked ? 'bg-gray-200 text-gray-500' : 'bg-white border'}`}>
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p><span className="font-semibold">{entry.targetUsername}</span> توسط <span className="font-semibold">{entry.adminUsername}</span></p>
                                            <p className="font-bold text-red-600">{punishmentLabels[entry.action]}</p>
                                            <p className="text-gray-400">{new Date(entry.timestamp).toLocaleString('fa-IR')}</p>
                                        </div>
                                        <div className="flex items-center">
                                            <label className="flex items-center cursor-pointer">
                                                <input type="checkbox" checked={entry.revoked} onChange={() => onRevokePunishment(entry.id)} className="rounded" />
                                                <span className="mr-1 text-gray-600">لغو شد</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-center text-gray-500 text-sm py-4">هیچ جریمه‌ای ثبت نشده است.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminActionModal;
