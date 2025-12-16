import React, { useState, useEffect } from 'react';
import type { Room } from '../types';

interface PasswordPromptModalProps {
    room: Room | null;
    onClose: () => void;
    onSubmit: (roomId: string, password: string) => void;
}

const PasswordPromptModal: React.FC<PasswordPromptModalProps> = ({ room, onClose, onSubmit }) => {
    const [password, setPassword] = useState('');

    useEffect(() => {
        // Reset password when modal is opened for a new room
        if (room) {
            setPassword('');
        }
    }, [room]);

    if (!room) {
        return null;
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(room.id, password);
    };

    return (
        <div 
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[100]"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-sm p-6 m-4 space-y-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="text-center">
                    <h2 className="text-xl font-bold text-gray-900">
                        ورود به کانال محافظت شده
                    </h2>
                    <p className="text-sm text-gray-600 mt-2">
                        کانال "<span className="font-semibold">{room.name}</span>" با رمز عبور محافظت می‌شود.
                    </p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="channelPassword" className="block text-sm font-medium text-gray-600 mb-1 text-right">
                           رمز عبور
                        </label>
                        <input
                            id="channelPassword"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-900 placeholder-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-center"
                            required
                            autoFocus
                        />
                    </div>

                    <div className="flex justify-center items-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                        >
                            انصراف
                        </button>
                        <button
                            type="submit"
                            disabled={!password.trim()}
                            className="px-6 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:bg-blue-400"
                        >
                            ورود
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PasswordPromptModal;
