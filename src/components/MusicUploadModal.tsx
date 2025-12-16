
import React from 'react';

interface MusicUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
}

const MusicUploadModal: React.FC<MusicUploadModalProps> = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[100]"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-labelledby="music-upload-title"
        >
            <div
                className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-sm p-6 m-4 space-y-6 text-right"
                onClick={(e) => e.stopPropagation()}
                dir="rtl"
            >
                <div className="text-center">
                    <h2 id="music-upload-title" className="text-xl font-bold text-gray-900">
                        آپلود موزیک
                    </h2>
                    <p className="text-sm text-red-600 mt-4 bg-red-50 p-3 rounded-md border border-red-200">
                        حداکثر مجاز آپلود موزیک 5 مگابایت میباشد.
                    </p>
                </div>

                <div className="flex justify-center items-center gap-4 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
                    >
                        انصراف
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="px-6 py-2 text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                    >
                        آپلود
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MusicUploadModal;