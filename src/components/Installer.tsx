import React, { useState, useEffect } from 'react';
import { logoBase64 } from '../assets/logo';

interface InstallerProps {
    onFinish: () => void;
}

const Installer: React.FC<InstallerProps> = ({ onFinish }) => {
    const [step, setStep] = useState(1);
    const [progress, setProgress] = useState(0);
    const [logs, setLogs] = useState<string[]>([]);

    useEffect(() => {
        if (step === 2) {
            startInstallation();
        }
    }, [step]);

    const addLog = (message: string) => {
        setLogs(prev => [...prev, `> ${message}`]);
    };

    const startInstallation = async () => {
        const steps = [
            { msg: "بررسی نیازمندی‌های سیستم...", time: 800 },
            { msg: "پاک‌سازی حافظه موقت مرورگر...", time: 1000 },
            { msg: "ایجاد پایگاه داده LocalStorage...", time: 1200 },
            { msg: "پیکربندی سرور عمومی ترامین...", time: 1000 },
            { msg: "تنظیم پروتکل‌های امنیتی...", time: 800 },
            { msg: "نصب موتور هوش مصنوعی جمینای...", time: 1500 },
            { msg: "نهایی‌سازی نصب...", time: 1000 },
        ];

        let currentProgress = 0;
        const progressStep = 100 / steps.length;

        for (const s of steps) {
            addLog(s.msg);
            await new Promise(resolve => setTimeout(resolve, s.time));
            currentProgress += progressStep;
            setProgress(Math.min(currentProgress, 100));
        }

        // Initialize Default Data
        initializeData();
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        addLog("نصب با موفقیت انجام شد.");
        setStep(3);
    };

    const initializeData = () => {
        // Clear conflicting data to prevent bugs
        localStorage.removeItem('servers');
        localStorage.removeItem('serverMemberships');
        localStorage.removeItem('roomsByServer');
        
        // Seed Initial Data (similar to App.tsx but forced)
        const nextOrderId = 1;
        const publicServerId = 'server-public-1';
        const publicServer = {
            id: publicServerId, 
            name: 'سرور بازی آنلاین ترامین', 
            ownerId: '𝓂o𝒽𝒶𝓂𝓂𝒶𝒹@𝓂𝒶𝓉𝓇𝒾𝓍',
            creationDate: new Date().toISOString(), 
            level: 100, 
            experience: 0, 
            orderId: nextOrderId,
            isVerified: true,
            description: "سرور رسمی بازی آنلاین ترامین. مکانی برای گفتگو و استراتژی."
        };
        
        const generalRoom = { 
            id: `${publicServerId}-general`, 
            serverId: publicServerId, 
            name: ' عمومی ', 
            type: 'channel', 
            orderId: 1 
        };

        const newServers = [publicServer];
        const newRoomsByServer = { [publicServer.id]: [generalRoom] };
        const newMemberships = { [publicServer.id]: ['𝓂o𝒽𝒶𝓂𝓂𝒶𝒹@𝓂𝒶𝓉𝓇𝒾𝓍'] };

        localStorage.setItem('servers', JSON.stringify(newServers));
        localStorage.setItem('roomsByServer', JSON.stringify(newRoomsByServer));
        localStorage.setItem('serverMemberships', JSON.stringify(newMemberships));
        localStorage.setItem('nextServerOrderId', '2');
        localStorage.setItem('matrix_app_installed', 'true');
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center font-vazirmatn relative overflow-hidden" dir="rtl">
            {/* Matrix Background Effect (Simplified CSS) */}
            <div className="absolute inset-0 opacity-10 bg-[url('https://cdn.pixabay.com/photo/2012/03/01/00/21/matrix-19513_1280.jpg')] bg-cover"></div>
            
            <div className="relative z-10 w-full max-w-lg bg-black/80 backdrop-blur-md border border-green-500/30 rounded-xl shadow-2xl p-8">
                
                {/* Header */}
                <div className="text-center mb-8">
                    <img src={logoBase64} alt="Logo" className="w-16 h-16 mx-auto mb-4 animate-pulse" />
                    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500 font-orbitron">
                        نصب‌کننده ماتریکس
                    </h1>
                    <p className="text-gray-400 text-sm mt-2">نسخه حرفه‌ای v2.5</p>
                </div>

                {/* Step 1: Welcome */}
                {step === 1 && (
                    <div className="space-y-6 animate-fade-in">
                        <p className="text-center text-gray-300 leading-relaxed">
                            به نصب‌کننده خودکار ماتریکس مسنجر خوش آمدید.
                            <br />
                            این برنامه محیط کاربری شما را برای بهترین تجربه آماده‌سازی می‌کند.
                        </p>
                        <div className="bg-blue-900/30 border border-blue-500/30 p-4 rounded-lg">
                            <h3 className="text-blue-400 font-bold mb-2 text-sm">پیش‌نیازها:</h3>
                            <ul className="text-xs text-gray-300 space-y-1 list-disc list-inside">
                                <li>مرورگر مدرن (Chrome, Firefox, Edge)</li>
                                <li>پشتیبانی از LocalStorage</li>
                                <li>اتصال اینترنت پایدار</li>
                            </ul>
                        </div>
                        <button 
                            onClick={() => setStep(2)}
                            className="w-full py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-[1.02]"
                        >
                            شروع نصب
                        </button>
                    </div>
                )}

                {/* Step 2: Installing */}
                {step === 2 && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="h-64 bg-black/50 rounded-lg p-4 font-mono text-xs text-green-400 overflow-y-auto border border-gray-700 shadow-inner">
                            {logs.map((log, index) => (
                                <div key={index} className="mb-1">{log}</div>
                            ))}
                            <div className="animate-pulse">_</div>
                        </div>
                        
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs text-gray-400">
                                <span>پیشرفت عملیات</span>
                                <span>{Math.round(progress)}%</span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2.5">
                                <div 
                                    className="bg-green-500 h-2.5 rounded-full transition-all duration-300 ease-out" 
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 3: Finished */}
                {step === 3 && (
                    <div className="space-y-6 text-center animate-fade-in">
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-white">نصب با موفقیت انجام شد!</h2>
                        <p className="text-gray-400 text-sm">
                            اکنون می‌توانید وارد برنامه شوید. این صفحه دیگر نمایش داده نخواهد شد.
                        </p>
                        <button 
                            onClick={onFinish}
                            className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold rounded-lg shadow-lg transition-all transform hover:scale-[1.02]"
                        >
                            ورود به ماتریکس مسنجر
                        </button>
                    </div>
                )}

            </div>
            
            <div className="absolute bottom-4 text-center w-full text-xs text-gray-600 font-mono">
                Matrix Messenger Installer v1.0.0
            </div>
        </div>
    );
};

export default Installer;
