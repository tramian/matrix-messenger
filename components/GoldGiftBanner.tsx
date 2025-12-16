import React from 'react';
import type { UserProfile } from '../types';

interface GoldGiftBannerProps {
    notification: {
        gifterUsername: string;
        receiverUsername: string;
        amount: number;
        id: number;
    };
    allUsers: Record<string, UserProfile>;
}

const GoldGiftBanner: React.FC<GoldGiftBannerProps> = ({ notification, allUsers }) => {
    const gifter = allUsers[notification.gifterUsername];
    const receiver = allUsers[notification.receiverUsername];

    if (!gifter || !receiver) {
        return null;
    }

    const gifterName = gifter.displayName || gifter.username;
    const receiverName = receiver.displayName || receiver.username;
    const { amount } = notification;

    const message = `کاربر ${gifterName} تعداد ${amount.toLocaleString()} سکه طلا به کاربر ${receiverName} اهدا کرد.`;

    return (
        <div className="gold-gift-banner-container my-2">
            <div className="gold-gift-banner-content">
                <span className="gold-gift-banner-text">{message}</span>
                {/* Duplicate for seamless loop */}
                <span className="gold-gift-banner-text" aria-hidden="true">{message}</span>
            </div>
        </div>
    );
};

export default GoldGiftBanner;
