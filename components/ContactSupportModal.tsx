import React, { useState } from 'react';
import type { UserProfile } from '../types';

interface ContactSupportModalProps {
    onClose: () => void;
    onSubmit: (data: { fullName: string; username: string; email: string; phone: string; message: string; }) => void;
    currentUser: UserProfile;
}

const ContactSupportModal: React.FC<ContactSupportModalProps> = ({ onClose, onSubmit, currentUser }) => {
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState(currentUser.displayName || currentUser.username);
    const [email, setEmail] = useState(currentUser.email || '');
    const [phone, setPhone] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!fullName.trim() || !username.trim() || !email.trim() || !phone.trim() || !message.trim()) {
            setError('لطفا تمام فیلد ها را برای فرستادن به پشتیبانی پر کنید');
            return;
        }
        setError('');
        onSubmit({
            fullName: fullName.trim(),
            username: username.trim(),
            email: email.trim(),
            phone: phone.trim(),
            message: message.trim()
        });
    };
    
    return (
        <div className="fixed inset-0 bg-gray-900/80 z-[120] flex items-center justify-center p-4" onClick={onClose} dir="rtl">
            <div className="w-full max-w-lg bg-white rounded-lg shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800">ارتباط با پشتیبانی ماتریکس مسنجر</h2>
                </div>

                <div className="p-6 space-y-4 overflow-y-auto">
                    {error && <div className="p-3 bg-red-100 text-red-700 text-xs rounded-lg text-center">{error}</div>}
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="support-fullname" className="block text-sm font-medium text-gray-700 mb-1">نام و نام خانوادگی: <span className="text-red-500">*</span></label>
                            <input type="text" id="support-fullname" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="support-username" className="block text-sm font-medium text-gray-700 mb-1">نام کاربری: <span className="text-red-500">*</span></label>
                            <input type="text" id="support-username" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" />
                        </div>
                        <div>
                            <label htmlFor="support-email" className="block text-sm font-medium text-gray-700 mb-1">ایمیل: <span className="text-red-500">*</span></label>
                            <input type="email" id="support-email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" dir="ltr" />
                        </div>
                        <div>
                            <label htmlFor="support-phone" className="block text-sm font-medium text-gray-700 mb-1">شماره تماس: <span className="text-red-500">*</span></label>
                            <input type="tel" id="support-phone" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" dir="ltr" />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="support-message" className="block text-sm font-medium text-gray-700 mb-1">درخواست شما: <span className="text-red-500">*</span></label>
                        <textarea id="support-message" value={message} onChange={e => setMessage(e.target.value)} rows={5} className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"></textarea>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-200 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2 font-bold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors">انصراف</button>
                    <button onClick={handleSubmit} className="px-6 py-2 font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">فرستادن</button>
                </div>
            </div>
        </div>
    );
};

export default ContactSupportModal;
