import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface VideoCallParticipant {
  id: string;
  name: string;
  avatar?: string;
  isAgent?: boolean;
  isMuted?: boolean;
  isCameraOff?: boolean;
  isScreenSharing?: boolean;
  connectionQuality?: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface VideoCallProps {
  participants: VideoCallParticipant[];
  currentUserId: string;
  isConnected?: boolean;
  isInitiator?: boolean;
  onToggleMute?: () => void;
  onToggleCamera?: () => void;
  onToggleScreenShare?: () => void;
  onEndCall?: () => void;
  onInviteParticipant?: () => void;
  showControls?: boolean;
  showParticipantsList?: boolean;
  layout?: 'grid' | 'speaker' | 'sidebar';
  className?: string;
}

export function VideoCall({
  participants = [],
  currentUserId,
  isConnected = false,
  isInitiator = false,
  onToggleMute,
  onToggleCamera,
  onToggleScreenShare,
  onEndCall,
  onInviteParticipant,
  showControls = true,
  showParticipantsList = true,
  layout = 'grid',
  className = ''
}: VideoCallProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [speakerParticipant, setSpeakerParticipant] = useState<string | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [showStats, setShowStats] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const callStartTime = useRef<Date>(new Date());

  // Call duration timer
  useEffect(() => {
    if (!isConnected) return;

    const timer = setInterval(() => {
      setCallDuration(Math.floor((new Date().getTime() - callStartTime.current.getTime()) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [isConnected]);

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
    onToggleMute?.();
  };

  const handleToggleCamera = () => {
    setIsCameraOff(!isCameraOff);
    onToggleCamera?.();
  };

  const handleToggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    onToggleScreenShare?.();
  };

  const formatCallDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionQualityColor = (quality?: VideoCallParticipant['connectionQuality']) => {
    switch (quality) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-400';
    }
  };

  const getConnectionQualityBars = (quality?: VideoCallParticipant['connectionQuality']) => {
    const bars = ['', '', '', ''];
    const activeColor = getConnectionQualityColor(quality).replace('text-', 'bg-');
    
    switch (quality) {
      case 'excellent': return bars.map((_, i) => activeColor);
      case 'good': return bars.map((_, i) => i < 3 ? activeColor : 'bg-gray-300 dark:bg-gray-600');
      case 'fair': return bars.map((_, i) => i < 2 ? activeColor : 'bg-gray-300 dark:bg-gray-600');
      case 'poor': return bars.map((_, i) => i < 1 ? activeColor : 'bg-gray-300 dark:bg-gray-600');
      default: return bars.map(() => 'bg-gray-300 dark:bg-gray-600');
    }
  };

  const renderVideoTile = (participant: VideoCallParticipant, isMain = false) => {
    const isCurrentUser = participant.id === currentUserId;
    const tileSize = isMain ? 'aspect-video' : layout === 'grid' ? 'aspect-video' : 'aspect-square';
    
    return (
      <div
        key={participant.id}
        className={cn(
          'relative bg-gray-900 rounded-lg overflow-hidden group',
          tileSize,
          isMain ? 'col-span-2' : '',
          layout === 'sidebar' && !isMain && 'max-w-32'
        )}
        onClick={() => layout === 'speaker' && setSpeakerParticipant(participant.id)}
      >
        {participant.isCameraOff || (isCurrentUser && isCameraOff) ? (
          // Avatar when camera is off
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
            <div className="text-white text-4xl font-bold">
              {participant.avatar ? (
                <img src={participant.avatar} alt={participant.name} className="w-16 h-16 rounded-full" />
              ) : (
                participant.name.charAt(0).toUpperCase()
              )}
            </div>
          </div>
        ) : (
          // Video stream placeholder
          <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
            <div className="text-gray-400 text-center">
              <div className="text-2xl mb-2">📹</div>
              <div className="text-sm">Camera {isCurrentUser ? 'On' : 'Active'}</div>
            </div>
          </div>
        )}

        {/* Participant info overlay */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
          <div className="flex items-center space-x-2 bg-black/50 rounded px-2 py-1">
            <span className="text-white text-sm font-medium truncate">
              {isCurrentUser ? 'You' : participant.name}
              {participant.isAgent && ' (AI)'}
            </span>
            
            {(participant.isMuted || (isCurrentUser && isMuted)) && (
              <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-14-14zM8 8v4a3 3 0 006 0v-1.17L8 8z" clipRule="evenodd" />
                </svg>
              </div>
            )}
            
            {participant.isScreenSharing && (
              <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm1 2v6h12V6H4z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>

          {/* Connection quality indicator */}
          <div className="flex items-center space-x-1 bg-black/50 rounded px-2 py-1">
            <div className="flex space-x-0.5">
              {getConnectionQualityBars(participant.connectionQuality).map((colorClass, i) => (
                <div
                  key={i}
                  className={cn('w-1 rounded-full', colorClass)}
                  style={{ height: `${4 + i * 2}px` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Speaking indicator */}
        {!participant.isMuted && !isMuted && (
          <div className="absolute top-2 left-2 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
        )}
      </div>
    );
  };

  const renderLayout = () => {
    const currentUser = participants.find(p => p.id === currentUserId);
    const otherParticipants = participants.filter(p => p.id !== currentUserId);
    const mainSpeaker = speakerParticipant ? participants.find(p => p.id === speakerParticipant) : otherParticipants[0];

    switch (layout) {
      case 'speaker':
        return (
          <div className="flex h-full">
            <div className="flex-1 p-4">
              {mainSpeaker && renderVideoTile(mainSpeaker, true)}
            </div>
            <div className="w-48 p-2 space-y-2 bg-gray-50 dark:bg-gray-900">
              {currentUser && renderVideoTile(currentUser)}
              {otherParticipants.filter(p => p.id !== mainSpeaker?.id).map(p => renderVideoTile(p))}
            </div>
          </div>
        );

      case 'sidebar':
        return (
          <div className="flex h-full">
            <div className="flex-1 p-4">
              {otherParticipants[0] && renderVideoTile(otherParticipants[0], true)}
            </div>
            <div className="w-40 p-2 space-y-2 bg-gray-50 dark:bg-gray-900">
              {currentUser && renderVideoTile(currentUser)}
              {otherParticipants.slice(1).map(p => renderVideoTile(p))}
            </div>
          </div>
        );

      default: // grid
        return (
          <div className={cn(
            'grid gap-2 p-4 h-full',
            participants.length === 1 && 'grid-cols-1',
            participants.length === 2 && 'grid-cols-2',
            participants.length <= 4 && participants.length > 2 && 'grid-cols-2 grid-rows-2',
            participants.length > 4 && 'grid-cols-3'
          )}>
            {participants.map(p => renderVideoTile(p))}
          </div>
        );
    }
  };

  return (
    <div className={cn('flex flex-col h-full bg-gray-100 dark:bg-gray-900 rounded-lg overflow-hidden', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <div className={cn(
            'w-3 h-3 rounded-full',
            isConnected ? 'bg-green-500' : 'bg-red-500'
          )} />
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {isConnected ? 'Video Call' : 'Connecting...'}
          </h3>
          {isConnected && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {formatCallDuration(callDuration)}
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowStats(!showStats)}
            className="text-gray-500 dark:text-gray-400"
          >
            📊
          </Button>
          
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              if (layout === 'grid') setSpeakerParticipant(null);
            }}
            className="text-gray-500 dark:text-gray-400"
          >
            {layout === 'grid' ? '🔲' : layout === 'speaker' ? '👤' : '📱'}
          </Button>
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative">
        {participants.length > 0 ? (
          renderLayout()
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <div className="text-6xl mb-4">📞</div>
              <p>Waiting for participants...</p>
            </div>
          </div>
        )}

        {/* Stats overlay */}
        {showStats && (
          <div className="absolute top-4 right-4 bg-black/80 text-white rounded-lg p-3 text-sm">
            <div>Participants: {participants.length}</div>
            <div>Duration: {formatCallDuration(callDuration)}</div>
            <div>Layout: {layout}</div>
          </div>
        )}
      </div>

      {/* Controls */}
      {showControls && (
        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-center space-x-4">
            <Button
              variant={isMuted ? 'secondary' : 'ghost'}
              size="sm"
              onClick={handleToggleMute}
              className={cn(
                'w-12 h-12 rounded-full',
                isMuted && 'bg-red-500 hover:bg-red-600 text-white'
              )}
            >
              {isMuted ? '🔇' : '🎤'}
            </Button>

            <Button
              variant={isCameraOff ? 'secondary' : 'ghost'}
              size="sm"
              onClick={handleToggleCamera}
              className={cn(
                'w-12 h-12 rounded-full',
                isCameraOff && 'bg-red-500 hover:bg-red-600 text-white'
              )}
            >
              {isCameraOff ? '📷' : '📹'}
            </Button>

            <Button
              variant={isScreenSharing ? 'default' : 'ghost'}
              size="sm"
              onClick={handleToggleScreenShare}
              className="w-12 h-12 rounded-full"
            >
              🖥️
            </Button>

            {isInitiator && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onInviteParticipant}
                className="w-12 h-12 rounded-full"
              >
                ➕
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={onEndCall}
              className="w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white"
            >
              📞
            </Button>
          </div>
        </div>
      )}

      {/* Participants sidebar */}
      {showParticipantsList && participants.length > 2 && (
        <div className="absolute top-16 right-4 w-64 max-h-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-y-auto">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <h4 className="font-medium text-gray-900 dark:text-white">
              Participants ({participants.length})
            </h4>
          </div>
          <div className="p-2 space-y-1">
            {participants.map((participant) => (
              <div key={participant.id} className="flex items-center justify-between p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                    {participant.avatar ? (
                      <img src={participant.avatar} alt={participant.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      participant.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                      {participant.id === currentUserId ? 'You' : participant.name}
                      {participant.isAgent && ' (AI)'}
                    </div>
                    <div className={cn('text-xs', getConnectionQualityColor(participant.connectionQuality))}>
                      {participant.connectionQuality || 'unknown'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  {participant.isMuted && <span className="text-red-500">🔇</span>}
                  {participant.isCameraOff && <span className="text-red-500">📷</span>}
                  {participant.isScreenSharing && <span className="text-blue-500">🖥️</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}