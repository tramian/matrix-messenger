import React from 'react';

interface RulesModalProps {
    isOpen: boolean;
    onClose: () => void;
    rulesText: string;
}

const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose, rulesText }) => {
    if (!isOpen) return null;

    const title = "قوانین و استفاده از طلا ماین شده در بازی ترامین و کسب درامد از فروش طلا بین کاربران";

    return (
        <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[70] animate-fade-in"
            onClick={onClose}
            dir="rtl"
        >
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                <div className="p-4 border-b border-gray-200 flex items-center justify-between shrink-0 bg-gray-50 rounded-t-lg">
                    <h2 className="text-md font-bold text-gray-800 leading-tight">{title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 shrink-0 mr-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto p-6 space-y-4">
                    <div className="prose prose-sm max-w-none whitespace-pre-wrap text-gray-700">
                        {rulesText || "هنوز قانونی تنظیم نشده است."}
                    </div>
                </div>

                 <div className="p-3 border-t border-gray-200 bg-gray-50 rounded-b-lg flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                        بستن
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RulesModal;
