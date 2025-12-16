import React, { useState, useMemo } from 'react';
import type { SupportTicket } from '../types';

interface SupportTicketsModalProps {
    tickets: SupportTicket[];
    onClose: () => void;
    onDelete: (ticketId: string) => void;
    onToggleRead: (ticketId: string) => void;
}

const TicketItem: React.FC<{ ticket: SupportTicket; onRequestDelete: (ticketId: string) => void; onToggleRead: (ticketId: string) => void; }> = ({ ticket, onRequestDelete, onToggleRead }) => {
    const [isOpen, setIsOpen] = useState(false);
    const isUnread = !ticket.read;
    const date = new Date(ticket.timestamp).toLocaleString('fa-IR');

    return (
        <div className={`border rounded-lg ${isUnread ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}`}>
            <button onClick={() => setIsOpen(!isOpen)} className="w-full p-3 text-right flex justify-between items-center">
                <div>
                    <p className={`font-semibold ${isUnread ? 'text-blue-800' : 'text-gray-800'}`}>{ticket.fullName} ({ticket.username})</p>
                    <p className="text-xs text-gray-500">{date}</p>
                </div>
                <div className="flex items-center gap-2">
                    {isUnread && <span className="text-xs font-bold text-white bg-blue-500 px-2 py-0.5 rounded-full">جدید</span>}
                    <svg className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                </div>
            </button>
            {isOpen && (
                <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
                        <p><strong className="text-gray-500">ایمیل:</strong> <span className="text-gray-800">{ticket.email}</span></p>
                        <p><strong className="text-gray-500">شماره تماس:</strong> <span className="text-gray-800">{ticket.phone}</span></p>
                    </div>
                    <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded border whitespace-pre-wrap">{ticket.message}</p>
                    <div className="flex justify-end gap-2 mt-4">
                        <button onClick={() => onToggleRead(ticket.id)} className="px-3 py-1 text-xs font-semibold text-white bg-gray-500 hover:bg-gray-600 rounded-md">
                            {isUnread ? 'علامت‌گذاری به عنوان خوانده شده' : 'علامت‌گذاری به عنوان خوانده نشده'}
                        </button>
                        <button onClick={() => onRequestDelete(ticket.id)} className="px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md">
                            حذف نامه
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const ConfirmationModal: React.FC<{ onConfirm: () => void; onCancel: () => void; }> = ({ onConfirm, onCancel }) => (
    <div className="fixed inset-0 bg-black/50 z-[120] flex items-center justify-center p-4" onClick={onCancel} dir="rtl">
        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-800 mb-4">تایید حذف</h3>
            <p className="text-sm text-gray-600 mb-6">آیا از حذف کامل این نامه مطمئن هستید؟ این عمل غیرقابل بازگشت است.</p>
            <div className="flex justify-end gap-3">
                <button onClick={onCancel} className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300">
                    انصراف
                </button>
                <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700">
                    تایید و حذف
                </button>
            </div>
        </div>
    </div>
);

const SupportTicketsModal: React.FC<SupportTicketsModalProps> = ({ tickets, onClose, onDelete, onToggleRead }) => {
    const [ticketToDelete, setTicketToDelete] = useState<string | null>(null);
    
    const { readCount, unreadCount } = useMemo(() => {
        return tickets.reduce((acc, ticket) => {
            if (ticket.read) acc.readCount++;
            else acc.unreadCount++;
            return acc;
        }, { readCount: 0, unreadCount: 0 });
    }, [tickets]);

    const sortedTickets = useMemo(() => [...tickets].reverse(), [tickets]);

    const handleRequestDelete = (ticketId: string) => {
        setTicketToDelete(ticketId);
    };

    const handleConfirmDelete = () => {
        if (ticketToDelete) {
            onDelete(ticketToDelete);
            setTicketToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setTicketToDelete(null);
    };

    return (
        <>
            <div className="fixed inset-0 bg-gray-900/80 z-[110] flex items-center justify-center p-4" onClick={onClose} dir="rtl">
                <div className="w-full max-w-4xl h-[90vh] bg-gray-100 rounded-lg shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white rounded-t-lg">
                        <h2 className="text-xl font-bold text-gray-800">نامه های کاربران</h2>
                        <div className="flex items-center gap-4 text-sm">
                            <span className="text-gray-600">کل: <strong className="text-black">{tickets.length}</strong></span>
                            <span className="text-blue-600">خوانده نشده: <strong className="text-blue-700">{unreadCount}</strong></span>
                            <span className="text-green-600">خوانده شده: <strong className="text-green-700">{readCount}</strong></span>
                            <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="بستن">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    </div>

                    <div className="flex-grow p-4 overflow-y-auto space-y-3">
                        {sortedTickets.length > 0 ? (
                            sortedTickets.map(ticket => (
                                <TicketItem 
                                    key={ticket.id} 
                                    ticket={ticket} 
                                    onRequestDelete={handleRequestDelete} 
                                    onToggleRead={onToggleRead}
                                />
                            ))
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                <p>هیچ نامه‌ای یافت نشد.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {ticketToDelete && (
                <ConfirmationModal
                    onConfirm={handleConfirmDelete}
                    onCancel={handleCancelDelete}
                />
            )}
        </>
    );
};

export default SupportTicketsModal;