
import React, { useState } from 'react';
import type { Server, Room, DeletionParts } from '../types';

interface DetailedServerDeletionModalProps {
    server: Server;
    rooms: Room[];
    memberCount: number;
    onClose: () => void;
    onDeleteParts: (serverId: string, parts: DeletionParts) => void;
    onDeleteServer: (serverId: string) => void;
}

const DetailedServerDeletionModal: React.FC<DetailedServerDeletionModalProps> = ({
    server,
    rooms,
    memberCount,
    onClose,
    onDeleteParts,
    onDeleteServer,
}) => {
    const [selectedParts, setSelectedParts] = useState<DeletionParts>({});
    const [confirmationName, setConfirmationName] = useState('');

    const handlePartToggle = (part: keyof DeletionParts) => {
        setSelectedParts(prev => ({ ...prev, [part]: !prev[part] }));
    };

    const hasSelectedParts = Object.values(selectedParts).some(v => v);

    const handleDeleteSelected = () => {
        if (!hasSelectedParts) return;
        if (window.confirm(`آیا مطمئن هستید که می‌خواهید بخش‌های انتخاب شده برای سرور "${server.name}" را حذف کنید؟ این عمل غیرقابل بازگشت است.`)) {
            onDeleteParts(server.id, selectedParts);
            onClose();
        }
    };

    const handleDeleteEntireServer = () => {
        if (confirmationName === server.name) {
            onDeleteServer(server.id);
            onClose();
        } else {
            alert('نام سرور مطابقت ندارد. عملیات حذف لغو شد.');
        }
    };
    
    const CheckboxItem: React.FC<{ part: keyof DeletionParts; label: string; description: string }> = ({ part, label, description }) => (
        <label className="flex items-start p-3 bg-gray-50 rounded-lg hover:bg-gray-100 border border-gray-200 cursor-pointer">
            <input
                type="checkbox"
                checked={!!selectedParts[part]}
                onChange={() => handlePartToggle(part)}
                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1"
            />
            <div className="mr-3">
                <span className="font-semibold text-gray-800">{label}</span>
                <p className="text-xs text-gray-500">{description}</p>
            </div>
        </label>
    );

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[70]" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg flex flex-col max-h-[90vh]" onClick={e => e.stopPropagation()} dir="rtl">
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">حذف جزئیات سرور: <span className="text-blue-600">{server.name}</span></h2>
                </div>

                <div className="flex-grow overflow-y-auto p-6 space-y-4">
                    <p className="text-sm text-gray-600">یک یا چند بخش از سرور را برای حذف انتخاب کنید. این عملیات قابل بازگشت نیست.</p>
                    <CheckboxItem
                        part="profile"
                        label="پروفایل سرور"
                        description="آیکون، بنر، لینک بنر، انیمیشن بنر و توضیحات سرور را حذف می‌کند."
                    />
                    <CheckboxItem
                        part="members"
                        label={`تمام اعضا (${memberCount > 0 ? memberCount -1 : 0})`}
                        description="تمام اعضای سرور به جز مالک را حذف می‌کند."
                    />
                    <CheckboxItem
                        part="rooms"
                        label={`تمام کانال‌ها و موضوعات (${rooms.length})`}
                        description="تمام کانال‌ها و موضوعات داخل سرور را حذف می‌کند. این عمل پیام‌های داخل آنها را نیز حذف می‌کند."
                    />
                     <CheckboxItem
                        part="messages"
                        label="تمام پیام‌ها"
                        description="تمام پیام‌های موجود در همه کانال‌های این سرور را پاک می‌کند اما خود کانال‌ها باقی می‌مانند. (در صورت انتخاب نشدن حذف کانال‌ها)"
                    />
                </div>

                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleDeleteSelected}
                        disabled={!hasSelectedParts}
                        className="w-full py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        حذف موارد انتخاب شده
                    </button>
                </div>

                <div className="p-6 border-t border-red-200 bg-red-50/50">
                    <h3 className="text-lg font-bold text-red-700">منطقه خطرناک</h3>
                    <p className="text-sm text-red-600 mt-1 mb-3">برای حذف کامل و دائمی کل سرور، نام آن را در کادر زیر وارد کرده و روی دکمه حذف کلیک کنید.</p>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={confirmationName}
                            onChange={(e) => setConfirmationName(e.target.value)}
                            placeholder={`نام سرور را تایپ کنید: "${server.name}"`}
                            className="flex-grow w-full px-3 py-2 border border-red-300 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
                        />
                        <button
                            onClick={handleDeleteEntireServer}
                            disabled={confirmationName !== server.name}
                            className="px-4 py-2 text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed"
                        >
                            حذف کل سرور
                        </button>
                    </div>
                </div>

                <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-lg flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300">
                        بستن
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DetailedServerDeletionModal;
