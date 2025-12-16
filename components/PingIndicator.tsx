import React, { useState, useEffect } from 'react';

const PingIndicator: React.FC = () => {
    const [ping, setPing] = useState<number | null>(null);

    useEffect(() => {
        let isMounted = true;

        const measurePing = async () => {
            if (!isMounted) return;
            
            const startTime = performance.now();
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 4000); // 4-second timeout

            try {
                await fetch('https://aistudiocdn.com/?cache-bust=' + Date.now(), {
                    method: 'HEAD',
                    cache: 'no-cache',
                    signal: controller.signal,
                });
                const endTime = performance.now();
                if (isMounted) {
                    setPing(Math.round(endTime - startTime));
                }
            } catch (error) {
                if ((error as Error).name !== 'AbortError') {
                    console.warn("Ping measurement failed:", error);
                }
                if (isMounted) {
                    setPing(999);
                }
            } finally {
                clearTimeout(timeoutId);
            }
        };

        measurePing();
        const intervalId = setInterval(measurePing, 5000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        }
    }, []);

    const getPingStatus = () => {
        if (ping === null) {
            return { bars: 0, color: 'text-gray-400', barColor: '#d1d5db', label: '...' };
        }
        if (ping > 500) {
            return { bars: 1, color: 'text-red-500', barColor: '#ef4444', label: `${ping}ms` };
        }
        if (ping > 250) {
            return { bars: 2, color: 'text-yellow-500', barColor: '#eab308', label: `${ping}ms` };
        }
        if (ping > 100) {
            return { bars: 3, color: 'text-green-500', barColor: '#22c55e', label: `${ping}ms` };
        }
        return { bars: 4, color: 'text-green-500', barColor: '#22c55e', label: `${ping}ms` };
    };

    const { bars, color, barColor, label } = getPingStatus();
    const baseBarClass = 'transition-all duration-300';
    const inactiveBarColor = '#d1d5db'; // gray-300

    return (
        <div className="flex items-center space-x-2 space-x-reverse" title={`پینگ: ${ping === null ? 'N/A' : ping + 'ms'}`}>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="1" y="8" width="2" height="4" rx="1" className={baseBarClass} fill={bars >= 1 ? barColor : inactiveBarColor} />
                <rect x="5" y="5" width="2" height="7" rx="1" className={baseBarClass} fill={bars >= 2 ? barColor : inactiveBarColor} />
                <rect x="9" y="2" width="2" height="10" rx="1" className={baseBarClass} fill={bars >= 3 ? barColor : inactiveBarColor} />
                <rect x="13" y="0" width="2" height="12" rx="1" className={baseBarClass} fill={bars >= 4 ? barColor : inactiveBarColor} />
            </svg>
            <span className={`text-xs font-mono font-bold ${color}`}>
                {label}
            </span>
        </div>
    );
};

export default PingIndicator;
