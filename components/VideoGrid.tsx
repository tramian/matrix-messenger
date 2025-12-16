import React, { useMemo } from 'react';
import type { VideoStream, UserProfile, Server } from '../types';

interface VideoTileProps {
  stream: VideoStream;
  onClick: () => void;
  isMain: boolean;
}

const VideoTile: React.FC<VideoTileProps> = ({ stream, onClick, isMain }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    if (videoRef.current && stream.stream) {
      videoRef.current.srcObject = stream.stream;
    }
  }, [stream.stream]);

  const tileClasses = isMain 
    ? "w-full h-full" 
    : "w-48 h-28 flex-shrink-0";

  return (
    <div
      onClick={onClick}
      className={`relative bg-black rounded-lg overflow-hidden shadow-lg cursor-pointer group ${tileClasses}`}
      role="button"
      aria-label={`View stream from ${stream.displayName || stream.username}`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={stream.isLocal}
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
        <p className="text-white text-xs font-semibold truncate text-right">
          {stream.displayName || stream.username} {stream.isLocal ? '(شما)' : ''}
        </p>
      </div>
    </div>
  );
};

interface VideoGridProps {
  streams: VideoStream[];
  allUsers: Record<string, UserProfile>;
  onOpenEnlargedView: (stream: VideoStream) => void;
  activeServer?: Server | null;
}

const VideoGrid: React.FC<VideoGridProps> = ({ streams, allUsers, onOpenEnlargedView, activeServer }) => {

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

  const sortedStreams = useMemo(() => {
    return [...streams].sort((a, b) => {
      const userA = allUsers[a.username];
      const userB = allUsers[b.username];
      if (!userA || !userB) return 0;
      
      const getRank = (user: UserProfile) => {
        if (user.username === activeServer?.ownerId) return 5;
        if (user.adminLevel === 2) return 4;
        if (user.adminLevel === 1) return 3;
        return 1;
      };

      const rankA = getRank(userA);
      const rankB = getRank(userB);

      if (rankA !== rankB) return rankB - rankA;

      return calculateCredit(userB) - calculateCredit(userA);
    });
  }, [streams, allUsers, activeServer]);

  const mainStreams = sortedStreams.slice(0, 2);
  const thumbnailStreams = sortedStreams.slice(2);
  
  if (streams.length === 0) return null;

  return (
    <div className="flex flex-col h-full w-full p-2 bg-gray-800/20" dir="rtl">
      {/* Main Video Area */}
      <div className={`flex-grow grid gap-2 min-h-0 ${mainStreams.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {mainStreams.map(stream => (
            <VideoTile key={stream.id} stream={stream} onClick={() => onOpenEnlargedView(stream)} isMain={true} />
        ))}
      </div>

      {/* Thumbnails Area */}
      {thumbnailStreams.length > 0 && (
        <div className="flex-shrink-0 pt-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {thumbnailStreams.map(stream => (
                     <VideoTile key={stream.id} stream={stream} onClick={() => onOpenEnlargedView(stream)} isMain={false} />
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default VideoGrid;
