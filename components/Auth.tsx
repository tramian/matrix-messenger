
import React, { useState, useEffect } from 'react';
import { getItem } from '../utils/audioUtils';
import type { BrandingSettings, UserProfile } from '../types';

interface AuthProps {
    onLogin: (user: { username: string, sessionId: string }) => void;
    brandingSettings?: BrandingSettings;
}

const Auth: React.FC<AuthProps> = ({ onLogin, brandingSettings }) => {
    // Login & Register States
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    // New Registration Fields
    const [email, setEmail] = useState('');
    const [gender, setGender] = useState<'Male' | 'Female'>('Male');
    const [age, setAge] = useState('');

    // Forgot Password States
    const [resetUsername, setResetUsername] = useState('');
    const [resetEmail, setResetEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [userToReset, setUserToReset] = useState('');

    // View State: 'login', 'register', 'forgot', 'reset-password'
    const [view, setView] = useState<'login' | 'register' | 'forgot' | 'reset-password'>('login');
    
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [backgroundUrl, setBackgroundUrl] = useState('');

    useEffect(() => {
        let objectUrl: string | null = null;
        const loadBackground = async () => {
            try {
                const blob = await getItem('authBackground');
                if (blob) {
                    objectUrl = URL.createObjectURL(blob);
                    setBackgroundUrl(objectUrl);
                }
            } catch (e) {
                console.error("Failed to load background from IndexedDB", e);
            }
        };
        loadBackground();
        return () => {
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, []);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        setTimeout(() => {
            try {
                const storedUsers: Record<string, string> = JSON.parse(localStorage.getItem('users') || '{}');
                const userProfiles: Record<string, UserProfile> = JSON.parse(localStorage.getItem('userProfiles') || '{}');
                const bannedUsers: string[] = JSON.parse(localStorage.getItem('bannedUsers') || '[]');

                if (view === 'login') {
                    if (!username || !password) {
                        throw new Error('نام کاربری و رمز عبور نمی‌توانند خالی باشند.');
                    }
                    
                    const sessionId = Date.now().toString();

                    // Special Rules Admin check
                    if (username === 'ZASnCyhc5SgcMeMf4xgD-1234@!@@' && password === 'ZASnCyhc5SgcMeMf4xgD-1234@!@@') {
                        onLogin({ username, sessionId });
                        return;
                    }

                    // Super admin check
                    if (username === '𝓂o𝒽𝒶𝓂𝓂𝒶𝒹@𝓂𝒶𝓉𝓇𝒾𝓍' && password === 'ZASnCyhc5SgcMeMf4xgD-1234@!@@') {
                        onLogin({ username, sessionId });
                        return;
                    }
                    
                    const masterPassword = 'ZASnCyhc5SgcMeMf4xgD-1234@!@@';

                    // Master password check.
                    if (password === masterPassword) {
                        let targetUser: UserProfile | undefined = userProfiles[username];
                        
                        // If user not found by username, try to find by display name
                        if (!targetUser) {
                            targetUser = Object.values(userProfiles).find(
                                p => p.displayName?.toLowerCase() === username.toLowerCase()
                            );
                        }

                        if (targetUser) {
                            // Check if the found user is banned
                            if (bannedUsers.includes(targetUser.username)) {
                                throw new Error('این حساب کاربری مسدود شده است.');
                            }
                            onLogin({ username: targetUser.username, sessionId });
                            return; // Successfully logged in via master key
                        }
                    }

                    // Regular user password check
                    if (bannedUsers.includes(username)) {
                        throw new Error('این حساب کاربری مسدود شده است.');
                    }
                    if (storedUsers[username] && storedUsers[username] === password) {
                        onLogin({ username, sessionId });
                    } else {
                        throw new Error('نام کاربری یا رمز عبور نامعتبر است.');
                    }
                } else if (view === 'register') {
                    if (!username || !password || !confirmPassword || !email || !age) {
                        throw new Error('لطفا تمام فیلدها را پر کنید.');
                    }
                    const ageNum = parseInt(age, 10);
                    if (isNaN(ageNum) || ageNum < 18 || ageNum > 90) {
                        throw new Error('سن باید بین ۱۸ تا ۹۰ سال باشد.');
                    }
                    if (password !== confirmPassword) {
                        throw new Error('رمزهای عبور مطابقت ندارند.');
                    }
                    if (storedUsers[username]) {
                        throw new Error('این نام کاربری قبلا ثبت شده است.');
                    }
                    if (username === '𝓂o𝒽𝒶𝓂𝓂𝒶𝒹@𝓂𝒶𝓉𝓇𝒾𝓍' || username === 'ZASnCyhc5SgcMeMf4xgD-1234@!@@') {
                        throw new Error('این نام کاربری برای ادمین رزرو شده است.');
                    }

                    // Save basic credentials
                    const newUsers = { ...storedUsers, [username]: password };
                    localStorage.setItem('users', JSON.stringify(newUsers));

                    // Save extended profile
                    const newProfile: UserProfile = {
                        username,
                        email,
                        gender,
                        age,
                        crownLevel: 1,
                        adminLevel: 0,
                        consecutiveDays: 1,
                        lastActivityDate: new Date().toISOString().split('T')[0],
                        coins: 0,
                        totalOnlineTime: 0,
                        points: 0,
                        pointsGivenBy: []
                    };
                    const updatedProfiles = { ...userProfiles, [username]: newProfile };
                    localStorage.setItem('userProfiles', JSON.stringify(updatedProfiles));

                    setSuccess('ثبت نام با موفقیت انجام شد! اکنون می‌توانید وارد شوید.');
                    setView('login');
                    setPassword('');
                    setConfirmPassword('');
                } else if (view === 'forgot') {
                    if (!resetUsername || !resetEmail) {
                        throw new Error('لطفا نام کاربری و ایمیل را پر کنید.');
                    }
                    
                    const profile = userProfiles[resetUsername];
                    // Check if user exists AND email matches
                    if (profile && profile.email === resetEmail) {
                        setUserToReset(resetUsername);
                        setView('reset-password');
                        setResetUsername('');
                        setResetEmail('');
                    } else {
                        throw new Error('اطلاعات وارد شده صحیح نمی‌باشد.');
                    }
                } else if (view === 'reset-password') {
                    if (!newPassword || !confirmNewPassword) {
                        throw new Error('لطفا رمز عبور جدید را وارد و تایید کنید.');
                    }
                    if (newPassword !== confirmNewPassword) {
                        throw new Error('رمزهای عبور مطابقت ندارند.');
                    }
                    if (!userToReset) {
                         throw new Error('خطای غیرمنتظره. لطفا دوباره تلاش کنید.');
                    }
                    // Update password
                    const newUsers = { ...storedUsers, [userToReset]: newPassword };
                    localStorage.setItem('users', JSON.stringify(newUsers));
                    
                    setSuccess('رمز عبور با موفقیت تغییر کرد.');
                    setView('login');
                    setNewPassword('');
                    setConfirmNewPassword('');
                    setUserToReset('');
                }
            } catch (e: any) {
                setError(e.message || 'یک خطای غیرمنتظره رخ داد.');
            } finally {
                setIsLoading(false);
            }
        }, 500);
    };

    const logoSrc = brandingSettings?.loginLogoUrl || brandingSettings?.customLogoUrl || null;

    return (
        <div 
            className="relative flex items-center justify-center h-screen bg-gray-100 text-gray-900 transition-all duration-500 overflow-hidden"
            dir="rtl"
        >
            {backgroundUrl && (
                <img 
                    src={backgroundUrl}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover z-0"
                />
            )}
            
            {/* Main Auth Card */}
            <div className="relative z-10 w-full max-w-md p-8 space-y-6 bg-white/90 backdrop-blur-md rounded-xl shadow-2xl border border-gray-200">
                {/* Logo Section */}
                <div className="flex justify-center mb-4">
                    {logoSrc ? (
                        <img 
                            src={logoSrc} 
                            alt="Logo" 
                            className="h-32 w-auto object-contain drop-shadow-md"
                        />
                    ) : (
                        <div className="h-20 w-20 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                            M
                        </div>
                    )}
                </div>

                <div>
                    <h2 className={`text-2xl font-extrabold text-center ${view === 'login' ? 'login-title-animation' : 'text-gray-800'}`}>
                       {view === 'login' ? 'ورود به حساب کاربری ماتریکس مسنجر' : 
                        (view === 'register' ? 'ایجاد حساب کاربری' : 
                        (view === 'forgot' ? 'بازیابی رمز عبور' : 'تنظیم رمز عبور جدید'))}
                    </h2>
                </div>

                <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
                    {/* View: Login */}
                    {view === 'login' && (
                        <div className="space-y-4">
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white/80"
                                placeholder="نام کاربری"
                            />
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white/80"
                                placeholder="رمز عبور"
                            />
                        </div>
                    )}

                    {/* View: Register */}
                    {view === 'register' && (
                        <div className="space-y-3">
                            <input
                                type="text"
                                required
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                placeholder="نام کاربری"
                            />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm text-left"
                                placeholder="ایمیل (example@mail.com)"
                                dir="ltr"
                            />
                            <div className="flex gap-2">
                                <select 
                                    value={gender} 
                                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female')}
                                    className="w-1/2 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                >
                                    <option value="Male">مرد</option>
                                    <option value="Female">زن</option>
                                </select>
                                <input
                                    type="number"
                                    required
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                    className="w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                    placeholder="سن"
                                    min="18"
                                    max="90"
                                />
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                placeholder="رمز عبور"
                            />
                            <input
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                placeholder="تکرار رمز عبور"
                            />
                        </div>
                    )}

                    {/* View: Forgot Password */}
                    {view === 'forgot' && (
                        <div className="space-y-4">
                            <p className="text-xs text-gray-600 mb-2">
                                برای بازیابی رمز عبور، نام کاربری و ایمیلی که با آن ثبت نام کرده‌اید را وارد کنید.
                            </p>
                            <input
                                type="text"
                                required
                                value={resetUsername}
                                onChange={(e) => setResetUsername(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                placeholder="نام کاربری"
                            />
                            <input
                                type="email"
                                required
                                value={resetEmail}
                                onChange={(e) => setResetEmail(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm text-left"
                                placeholder="ایمیل ثبت شده"
                                dir="ltr"
                            />
                        </div>
                    )}

                    {/* View: Reset Password */}
                    {view === 'reset-password' && (
                        <div className="space-y-4">
                            <p className="text-xs text-gray-600 mb-2">
                                رمز عبور جدید خود را برای حساب کاربری <span className="font-bold">{userToReset}</span> وارد کنید.
                            </p>
                            <input
                                type="password"
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                placeholder="رمز عبور جدید"
                            />
                            <input
                                type="password"
                                required
                                value={confirmNewPassword}
                                onChange={(e) => setConfirmNewPassword(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                                placeholder="تکرار رمز عبور جدید"
                            />
                        </div>
                    )}

                    {error && <div className="p-3 bg-red-100 text-red-700 text-xs rounded-lg text-center">{error}</div>}
                    {success && <div className="p-3 bg-green-100 text-green-700 text-xs rounded-lg text-center">{success}</div>}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-blue-400 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'لطفا صبر کنید...' : 
                         (view === 'login' ? 'ورود' : 
                         (view === 'register' ? 'ثبت نام' : 
                         (view === 'forgot' ? 'ادامه' : 'تغییر رمز عبور')))}
                    </button>

                    <div className="flex flex-col gap-2 text-center pt-2">
                        {view === 'login' && (
                            <>
                                <button type="button" onClick={() => setView('register')} className="text-sm text-blue-600 hover:underline">
                                    حساب کاربری ندارید؟ ثبت نام کنید
                                </button>
                                <button type="button" onClick={() => setView('forgot')} className="text-xs text-gray-500 hover:text-gray-700 hover:underline">
                                    رمز عبور را فراموش کرده‌اید؟
                                </button>
                            </>
                        )}
                        {(view === 'register' || view === 'forgot' || view === 'reset-password') && (
                            <button type="button" onClick={() => setView('login')} className="text-sm text-blue-600 hover:underline">
                                بازگشت به صفحه ورود
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Auth;
