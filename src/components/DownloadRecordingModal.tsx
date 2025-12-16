
import React from 'react';

interface DownloadRecordingModalProps {
    audioDataUrl: string;
    onClose: () => void;
}

const DownloadRecordingModal: React.FC<DownloadRecordingModalProps> = ({ audioDataUrl, onClose }) => {

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = audioDataUrl;
        link.download = `matrix-messenger-recording-${Date.now()}.webm`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        onClose();
    };

    return (
        <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[100]"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-sm p-6 m-4 space-y-6 text-right"
                onClick={(e) => e.stopPropagation()}
                dir="rtl"
            >
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-gray-900">
                        دانلود ضبط صدا
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <p className="text-gray-700">
                    میخواهید این ضبط صدا را دانلود کنید؟
                </p>

                <div className="flex justify-end items-center gap-3 pt-2">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                        خیر
                    </button>
                    <button
                        onClick={handleDownload}
                        className="px-6 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                        بله
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DownloadRecordingModal;
