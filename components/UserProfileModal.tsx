
import React, { useState } from 'react';
import type { UserProfile, CrownSettings, BrandingSettings, Server } from '../types';
import CrownIcon from './CrownIcon';

type FriendshipStatus = 'not_friends' | 'friends' | 'pending_sent' | 'pending_received' | 'self';

interface UserProfileModalProps {
    user: UserProfile;
    crownSettings: CrownSettings;
    brandingSettings: BrandingSettings;
    onClose: () => void;
    currentUser: UserProfile;
    friendshipStatus: FriendshipStatus;
    onSendFriendRequest: (username: string) => void;
    onCancelFriendRequest: (username: string) => void;
    onAcceptFriendRequest: (username: string) => void;
    onRejectFriendRequest: (username: string) => void;
    onRemoveFriend: (username: string) => void;
    onStartPrivateChat: (user: UserProfile) => void;
    onUpdatePoints: (username: string) => void;
    activeServer?: Server | null;
    onGiftCoins: (toUsername: string, amount: number) => void;
}

const UserProfileModal: React.FC<UserProfileModalProps> = ({ 
    user, crownSettings, brandingSettings, onClose, currentUser,
    friendshipStatus, onSendFriendRequest, onCancelFriendRequest,
    onAcceptFriendRequest, onRejectFriendRequest, onRemoveFriend,
    onStartPrivateChat,
    onUpdatePoints,
    activeServer,
    onGiftCoins
}) => {
    let levelProgress = ((user.crownLevel - 1) % 5) * 20;
    if (user.crownLevel >= 100 * 5) levelProgress = 100;

    let genderLabel = user.gender === 'Male' ? 'مرد' : (user.gender === 'Female' ? 'زن' : 'نامشخص');
    if (user.adminLevel === 2 && !user.gender) {
        genderLabel = 'مرد';
    }
    
    const isProfileAdmin = user.adminLevel === 2;
    const nameColor = isProfileAdmin ? 'text-red-500' : 'text-black';
    const goldCoinIcon = brandingSettings.icons?.goldCoin;
    const isManager = activeServer?.managerId === user.username;

    const calculateCredit = (user: UserProfile) => {
        const crownLevel = user.crownLevel || 1;
        const coins = user.coins || 0;
        const points = user.points || 0;
        
        // Credit is calculated based on a weighted formula to reflect user status:
        // - Crown Level (approx. 40% weight): Highly valued, representing long-term activity.
        // - Gold Coins (approx. 35% weight): Represents in-app wealth and activity.
        // - Points (approx. 25% weight): Represents social standing.
        const crownCredit = crownLevel * 200;
        const coinCredit = coins * 1.5;
        const pointCredit = points * 1.0;

        return Math.floor(crownCredit + coinCredit + pointCredit);
    };

    const credit = calculateCredit(user);

    const hasGivenPoint = currentUser && user.pointsGivenBy?.includes(currentUser.username);
    
    const [isGifting, setIsGifting] = useState(false);
    const [giftAmount, setGiftAmount] = useState('');
    const [giftError, setGiftError] = useState('');

    const handleGiftConfirm = () => {
        const amount = parseInt(giftAmount, 10);
        if (isNaN(amount) || amount <= 0) {
            setGiftError('لطفاً مقدار معتبری وارد کنید.');
            return;
        }
        if (amount > (currentUser.coins || 0)) {
            setGiftError('موجودی طلای شما کافی نیست.');
            return;
        }
        onGiftCoins(user.username, amount);
        setIsGifting(false);
        setGiftAmount('');
        setGiftError('');
    };

    const renderFriendshipActions = () => {
        if (friendshipStatus === 'self') return null;

        let friendshipButton = null;

        switch (friendshipStatus) {
            case 'not_friends':
                friendshipButton = (
                    <button onClick={() => onSendFriendRequest(user.username)} className="bg-green-500 hover:bg-green-600 text-white font-bold py-1 px-3 rounded text-xs">
                        افزودن به دوستان
                    </button>
                );
                break;
            case 'pending_sent':
                friendshipButton = (
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">درخواست ارسال شد</span>
                        <button onClick={() => onCancelFriendRequest(user.username)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-1 px-3 rounded text-xs">
                            لغو
                        </button>
                    </div>
                );
                break;
            case 'pending_received':
                friendshipButton = (
                    <div className="flex items-center gap-2">
                        <button onClick={() => onAcceptFriendRequest(user.username)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded text-xs">
                            پذیرفتن
                        </button>
                         <button onClick={() => onRejectFriendRequest(user.username)} className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-xs">
                            رد کردن
                        </button>
                    </div>
                );
                break;
            case 'friends':
                friendshipButton = (
                    <button onClick={() => onRemoveFriend(user.username)} className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-1 px-3 rounded text-xs">
                        حذف از دوستان
                    </button>
                );
                break;
            default:
                break;
        }

        return (
             <div className="flex items-center gap-2">
                <button onClick={() => onStartPrivateChat(user)} className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-1 px-3 rounded text-xs">
                    ارسال پیام
                </button>
                {friendshipButton}
            </div>
        );
    };

    return (
        <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div 
                className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden border border-gray-300 relative flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {isGifting && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-20" onClick={() => setIsGifting(false)}>
                        <div className="bg-white rounded-lg shadow-xl p-6 w-80 border border-gray-300" onClick={e => e.stopPropagation()} dir="rtl">
                            <h3 className="text-lg font-bold text-gray-800 mb-2">اهدا طلا به {user.displayName || user.username}</h3>
                            <p className="text-sm text-gray-600 mb-4">موجودی شما: <span className="font-bold text-yellow-600">{Math.floor(currentUser.coins || 0).toLocaleString()}</span> طلا</p>
                            
                            <label htmlFor="gift-amount" className="block text-sm font-medium text-gray-700 mb-1">تعداد طلا برای اهدا:</label>
                            <input
                                id="gift-amount"
                                type="number"
                                value={giftAmount}
                                onChange={(e) => setGiftAmount(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                placeholder="تعداد..."
                                min="1"
                                max={Math.floor(currentUser.coins || 0)}
                            />

                            {giftError && <p className="text-xs text-red-500 mt-1">{giftError}</p>}
                            
                            <div className="flex justify-end gap-3 mt-4">
                                <button onClick={() => setIsGifting(false)} className="px-4 py-2 text-sm font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300">
                                    انصراف
                                </button>
                                <button onClick={handleGiftConfirm} className="px-4 py-2 text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
                                    تایید و ارسال
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                <button onClick={onClose} className="absolute top-2 left-2 text-gray-500 hover:text-gray-900 z-10" aria-label="بستن">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                
                <div className="flex items-start p-4 bg-white" dir="rtl">
                    <div className="w-24 h-24 ml-4 shrink-0 relative">
                        {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt="Profile" className="w-full h-full object-cover border-2 border-white shadow-md" />
                        ) : (
                            <div className="w-full h-full bg-gradient-to-br from-gray-700 to-black flex items-center justify-center border-2 border-white shadow-md text-white font-orbitron text-3xl">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                    </div>

                    <div className="flex-grow flex flex-col justify-between h-full py-1">
                        <div>
                            <div className="flex items-center mb-1">
                                <span className="text-gray-500 text-sm font-bold ml-1">نام مستعار:</span>
                                <span className={`font-bold text-sm tracking-wide ${nameColor}`}>{user.displayName || user.username}</span>
                                <div className="mr-2">
                                     <CrownIcon level={user.crownLevel} adminLevel={user.adminLevel} settings={crownSettings} hideBadge={false} />
                                </div>
                            </div>
                            
                            <div className="flex items-center mb-1">
                                <span className="text-gray-500 text-sm font-bold ml-1">درجه:</span>
                                {user.adminLevel === 2 ? (
                                    <span className="text-xs font-bold animate-pulse-red">مالک مسنجر</span>
                                ) : isManager ? (
                                    <span className="text-xs font-bold server-manager-name">مدیر سرور</span>
                                ) : user.adminLevel === 1 ? (
                                    <span className="text-xs font-bold text-red-600">مدیر</span>
                                ) : (
                                    <span className="text-gray-800 text-xs italic">کاربر</span>
                                )}
                            </div>
                            
                            <div className="flex items-center space-x-3 space-x-reverse text-xs text-gray-700">
                                <div><span className="font-bold text-gray-500">جنسیت: </span><span>{genderLabel}</span></div>
                                {user.age && (<div><span className="font-bold text-gray-500">سن: </span><span>{user.age}</span></div>)}
                            </div>
                        </div>

                        <div className="space-y-1 mt-2">
                            <div className="flex items-center">
                                <span className="text-gray-600 text-xs font-bold w-12 text-left ml-2">سکه طلا:</span>
                                <span className="text-blue-800 font-bold text-sm ml-1">{Math.floor(user.coins || 0).toLocaleString()}</span>
                                <div className="flex space-x-0.5 space-x-reverse">
                                    {goldCoinIcon?.url ? (
                                        <img src={goldCoinIcon.url} alt="Gold Coin" style={{ height: '16px', width: '16px'}} />
                                    ) : (
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                            <path d="M8.433 7.418c.158-.103.346-.195.574-.277a6.213 6.213 0 014.223.376c.24.1.47.248.67.433.1.093.187.202.25.324a3.18 3.18 0 01.325 1.076c.03.244.017.496-.028.742a5.412 5.412 0 01-.264 1.258c-.1.25-.23.488-.388.71a4.23 4.23 0 01-.904 1.01c-.24.21-.504.39-.78.537a6.213 6.213 0 01-4.223-.376c-.24-.1-.47-.248-.67-.433-.1-.093-.187-.202-.25-.324a3.18 3.18 0 01-.325-1.076c-.03-.244-.017-.496.028-.742a5.412 5.412 0 01.264-1.258c.1-.25.23-.488-.388-.71a4.23 4.23 0 01.904-1.01c.24-.21.504.39.78-.537z" />
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.685 5.075A7.001 7.001 0 0110 3a7.001 7.001 0 015.315 2.075l-1.079.888A5.002 5.002 0 0010 5a5.002 5.002 0 00-4.236.963l-1.079-.888zM5.764 13.037a5.002 5.002 0 004.236.963 5.002 5.002 0 004.236-.963l1.079.888A7.001 7.001 0 0110 17a7.001 7.001 0 01-5.315-2.075l1.079-.888z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center">
                                <span className="text-gray-600 text-xs font-bold w-12 text-left ml-2">سطح:</span>
                                <span className="text-gray-800 text-xs font-bold ml-2">{user.crownLevel}</span>
                                <div className="w-32 h-3 bg-gray-200 rounded-full border border-gray-300 overflow-hidden relative shadow-inner">
                                    <div className="h-full bg-gradient-to-b from-green-400 to-green-600" style={{ width: `${levelProgress}%` }}></div>
                                    <div className="absolute top-0 left-0 w-full h-1.5 bg-white/30 rounded-t-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="flex justify-around items-center bg-gray-50 p-3 rounded-lg border-y border-gray-200 text-center">
                    <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">امتیاز</p>
                        <p className="text-xl font-bold text-blue-600">{user.points || 0}</p>
                    </div>
                    <div className="border-l border-gray-200 h-12"></div>
                    <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">اعتبار</p>
                        <p className="text-xl font-bold text-purple-600">{credit.toLocaleString()}</p>
                    </div>
                </div>

                <div className="bg-gray-100 p-2 border-t border-gray-200 flex items-center justify-center space-x-2 space-x-reverse">
                    <div className="flex-grow flex items-center justify-center gap-2">
                        {renderFriendshipActions()}
                        {friendshipStatus !== 'self' && (
                            <>
                                <div className="border-l border-gray-300 h-6"></div>
                                {hasGivenPoint ? (
                                    <button onClick={() => onUpdatePoints(user.username)} className="bg-red-100 text-red-700 hover:bg-red-200 font-bold py-1 px-3 rounded text-xs">
                                        پس گرفتن امتیاز
                                    </button>
                                ) : (
                                    <button onClick={() => onUpdatePoints(user.username)} className="bg-green-100 text-green-700 hover:bg-green-200 font-bold py-1 px-3 rounded text-xs">
                                        دادن امتیاز
                                    </button>
                                )}
                                <button onClick={() => setIsGifting(true)} className="bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-1 px-3 rounded text-xs">
                                    اهدا طلا
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfileModal;
