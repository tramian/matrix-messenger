




import React from 'react';
import type { CrownSettings } from '../types';

interface CrownIconProps {
  level: number;
  adminLevel: number;
  settings: CrownSettings;
  hideBadge?: boolean;
}

// Helper component defined BEFORE it is used to prevent ReferenceError
const ProceduralCrown: React.FC<{ crownIndex: number; width: number; height: number }> = ({ crownIndex, width, height }) => {
  const clampedLevel = Math.max(1, Math.min(100, crownIndex));
  const getColors = (lvl: number): [string, string] => {
    if (lvl < 25) return ['#CD7F32', '#8C5A2D']; // Bronze
    if (lvl < 50) return ['#C0C0C0', '#A9A9A9']; // Silver
    if (lvl < 75) return ['#FFD700', '#D4AF37']; // Gold
    const hue = (lvl - 75) * 14;
    return [`hsl(${hue}, 90%, 60%)`, `hsl(${hue}, 80%, 45%)`]; // Diamond/Rainbow
  };

  const [mainColor, shadowColor] = getColors(clampedLevel);
  const gemCount = Math.floor(clampedLevel / 10);
  const gemColor = `hsl(${(clampedLevel * 3) % 360}, 100%, 50%)`;

  const gemPositions = [
      { key: "top-center", cx: 12, cy: 8, r: 1.5 },
      { key: "mid-left", cx: 6.5, cy: 10, r: 1.2 },
      { key: "mid-right", cx: 17.5, cy: 10, r: 1.2},
      { key: "point-left", cx: 2, cy: 14, r: 1 },
      { key: "point-right", cx: 22, cy: 14, r: 1 },
      { key: "band-center", cx: 12, cy: 17, r: 1.1 },
      { key: "band-left-1", cx: 8, cy: 17.5, r: 1 },
      { key: "band-right-1", cx: 16, cy: 17.5, r: 1},
      { key: "band-left-2", cx: 4, cy: 16, r: 0.9 },
      { key: "band-right-2", cx: 20, cy: 16, r: 0.9},
  ];
  
  const gems = gemPositions.slice(0, gemCount).map(pos => (
      <circle key={`gem-${pos.key}`} cx={pos.cx} cy={pos.cy} r={pos.r} fill={gemColor} stroke="white" strokeWidth="0.5" />
  ));
  
  const level100Star = clampedLevel === 100 ? (
     <path d="M12 2 L13 4.5 L15.5 5 L13.5 7 L14 9.5 L12 8 L10 9.5 L10.5 7 L8.5 5 L11 4.5 Z" fill="yellow" stroke="orange" strokeWidth="0.5" />
  ) : null;

  const glowId = `glow-procedural-${clampedLevel}`;

  return (
    <svg width={width} height={height} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {clampedLevel > 80 && (
         <defs>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}
      <g style={{ filter: clampedLevel > 80 ? `url(#${glowId})` : 'none', animation: 'float 3s ease-in-out infinite' }}>
        <path d="M2 14L5 6L12 10L19 6L22 14H2Z" fill={shadowColor} />
        <path d="M2 14L5 6L12 10L19 6L22 14H2Z" stroke={mainColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 14H22V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18V14Z" fill={mainColor} stroke={shadowColor} strokeWidth="1.5" />
        {gems}
        {level100Star}
      </g>
    </svg>
  );
};

const CrownIcon: React.FC<CrownIconProps> = ({ level, adminLevel, settings, hideBadge }) => {
  const { 
    crownImages, 
    superAdminCrownUrl, 
    infinityBadgeUrl,
    crownSize = 24,
    superAdminCrownSize = 40,
    infinityBadgeSize = 20
  } = settings;

  // Super Admin Crown
  if (adminLevel === 2) {
    const adminWidth = superAdminCrownSize;
    const adminHeight = adminWidth * 0.75;
    const glowId = `glow-admin-procedural`;

    return (
      <div className="relative inline-flex items-center justify-center" style={{ width: `${adminWidth}px`, height: `${adminHeight}px` }}>
        {superAdminCrownUrl ? (
          <img
            src={superAdminCrownUrl}
            alt="Super Admin Crown"
            style={{ width: '100%', height: '100%', objectFit: 'contain', animation: 'float 2s ease-in-out infinite' }}
          />
        ) : (
           <svg width={adminWidth} height={adminHeight} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
             <defs>
              <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g style={{ filter: `url(#${glowId})`, animation: 'float 2s ease-in-out infinite' }}>
                <path d="M2 14L5 6L12 10L19 6L22 14H2Z" fill="#A00000" stroke="#FF4040" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M2 14H22V18C22 19.1046 21.1046 20 20 20H4C2.89543 20 2 19.1046 2 18V14Z" fill="#FF4040" stroke="#A00000" strokeWidth="1.5" />
                <circle cx="12" cy="8" r="1.5" fill="#FFC0CB" stroke="white" strokeWidth="0.5" />
                <circle cx="6.5" cy="10" r="1.2" fill="#FFC0CB" stroke="white" strokeWidth="0.5" />
                <circle cx="17.5" cy="10" r="1.2" fill="#FFC0CB" stroke="white" strokeWidth="0.5" />
                <circle cx="2" cy="14" r="1" fill="#FFC0CB" stroke="white" strokeWidth="0.5" />
                <circle cx="22" cy="14" r="1" fill="#FFC0CB" stroke="white" strokeWidth="0.5" />
            </g>
           </svg>
        )}
        
        {!hideBadge && infinityBadgeUrl && (
          <img
            src={infinityBadgeUrl}
            alt="Infinity"
            className="absolute -bottom-1 -left-1 z-10"
            style={{ width: `${infinityBadgeSize}px`, height: `${infinityBadgeSize}px`, objectFit: 'contain' }}
          />
        )}
      </div>
    );
  }

  // Regular user crown logic
  const regularWidth = crownSize;
  const regularHeight = regularWidth * 0.75;
  const crownIndex = Math.ceil(Math.max(1, level) / 5);
  const subLevel = ((Math.max(1, level) - 1) % 5) + 1;
  const customImageUrl = crownImages?.[crownIndex.toString()];
  
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: `${regularWidth}px`, height: `${regularHeight}px` }}>
        {customImageUrl ? (
            <img
                src={customImageUrl}
                alt={`Crown type ${crownIndex}`}
                style={{ width: '100%', height: '100%', objectFit: 'contain', animation: 'float 3s ease-in-out infinite' }}
                aria-label={`Crown for level ${level}`}
            />
        ) : (
            <ProceduralCrown crownIndex={crownIndex} width={regularWidth} height={regularHeight} />
        )}
        
        {!hideBadge && (
            <>
                {crownIndex >= 100 && infinityBadgeUrl ? (
                    <img
                        src={infinityBadgeUrl}
                        alt="Infinity"
                        className="absolute -bottom-1 -left-1 z-10"
                        style={{ width: `${infinityBadgeSize}px`, height: `${infinityBadgeSize}px`, objectFit: 'contain' }}
                    />
                ) : (
                    <span 
                        className="absolute -bottom-1 -left-1 text-white text-[14px] font-extrabold z-10 leading-none"
                        style={{ 
                            textShadow: '2px 0 #000, -2px 0 #000, 0 2px #000, 0 -2px #000, 1px 1px #000, -1px -1px #000, 1px -1px #000, -1px 1px #000',
                            fontFamily: 'sans-serif'
                        }}
                    >
                        {subLevel}
                    </span>
                )}
            </>
        )}
    </div>
  );
};

export default CrownIcon;