import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface VoiceRecording {
  id: string;
  blob: Blob;
  duration: number;
  timestamp: string;
  transcript?: string;
  confidence?: number;
}

export interface VoiceRecorderProps {
  onRecordingComplete?: (recording: VoiceRecording) => void;
  onTranscript?: (transcript: string, confidence: number) => void;
  maxDuration?: number; // in seconds
  autoTranscribe?: boolean;
  allowPlayback?: boolean;
  showWaveform?: boolean;
  showTranscript?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'button' | 'inline' | 'floating';
  disabled?: boolean;
  className?: string;
}

export function VoiceRecorder({
  onRecordingComplete,
  onTranscript,
  maxDuration = 300, // 5 minutes
  autoTranscribe = false,
  allowPlayback = true,
  showWaveform = true,
  showTranscript = false,
  size = 'md',
  variant = 'button',
  disabled = false,
  className = ''
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordings, setRecordings] = useState<VoiceRecording[]>([]);
  const [currentRecording, setCurrentRecording] = useState<VoiceRecording | null>(null);
  const [isPlaying, setIsPlaying] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Check microphone permission
  useEffect(() => {
    checkPermission();
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      stopRecording();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const checkPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      setHasPermission(false);
      console.error('Microphone permission denied:', error);
    }
  };

  const startRecording = async () => {
    try {
      chunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      streamRef.current = stream;
      
      // Setup audio analysis for waveform
      if (showWaveform) {
        audioContextRef.current = new AudioContext();
        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(stream);
        source.connect(analyserRef.current);
        analyserRef.current.fftSize = 256;
        monitorAudioLevel();
      }

      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const recording: VoiceRecording = {
          id: Date.now().toString(),
          blob,
          duration,
          timestamp: new Date().toISOString()
        };

        setCurrentRecording(recording);
        setRecordings(prev => [recording, ...prev]);
        onRecordingComplete?.(recording);

        if (autoTranscribe) {
          transcribeAudio(recording);
        }
      };

      mediaRecorderRef.current.start(100); // Collect data every 100ms
      setIsRecording(true);
      setDuration(0);

      // Start timer
      timerRef.current = setInterval(() => {
        setDuration(prev => {
          const newDuration = prev + 1;
          if (newDuration >= maxDuration) {
            stopRecording();
          }
          return newDuration;
        });
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
      setHasPermission(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    setIsRecording(false);
    setIsPaused(false);
    setAudioLevel(0);
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
        // Resume timer
        timerRef.current = setInterval(() => {
          setDuration(prev => {
            const newDuration = prev + 1;
            if (newDuration >= maxDuration) {
              stopRecording();
            }
            return newDuration;
          });
        }, 1000);
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      }
    }
  };

  const monitorAudioLevel = () => {
    if (!analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateLevel = () => {
      if (!analyserRef.current || !isRecording) return;

      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((sum, value) => sum + value) / bufferLength;
      setAudioLevel(average / 255);

      requestAnimationFrame(updateLevel);
    };

    updateLevel();
  };

  const playRecording = (recording: VoiceRecording) => {
    if (isPlaying === recording.id) {
      // Stop playback
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(null);
      return;
    }

    // Start playback
    const audio = new Audio(URL.createObjectURL(recording.blob));
    audioRef.current = audio;
    
    audio.play();
    setIsPlaying(recording.id);

    audio.onended = () => {
      setIsPlaying(null);
    };

    audio.onerror = () => {
      setIsPlaying(null);
      console.error('Error playing audio');
    };
  };

  const transcribeAudio = async (recording: VoiceRecording) => {
    setIsTranscribing(true);
    
    // Mock transcription - in real app, you'd send to a transcription service
    setTimeout(() => {
      const mockTranscript = 'This is a mock transcription of the audio recording.';
      const mockConfidence = 0.85;
      
      setTranscript(mockTranscript);
      setCurrentRecording(prev => prev ? { ...prev, transcript: mockTranscript, confidence: mockConfidence } : null);
      setIsTranscribing(false);
      
      onTranscript?.(mockTranscript, mockConfidence);
    }, 2000);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sizeClasses = {
    sm: {
      button: 'w-8 h-8 text-sm',
      container: 'p-2',
      waveform: 'h-6'
    },
    md: {
      button: 'w-10 h-10 text-base',
      container: 'p-3',
      waveform: 'h-8'
    },
    lg: {
      button: 'w-12 h-12 text-lg',
      container: 'p-4',
      waveform: 'h-10'
    }
  };

  if (hasPermission === false) {
    return (
      <div className={cn('p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg', className)}>
        <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
          <span>🎤</span>
          <span className="text-sm">Microphone access is required for voice recording.</span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={checkPermission}
          className="mt-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300"
        >
          Grant Permission
        </Button>
      </div>
    );
  }

  if (variant === 'button') {
    return (
      <div className={cn('relative', className)}>
        <Button
          size={size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'}
          variant={isRecording ? 'secondary' : 'ghost'}
          onClick={isRecording ? stopRecording : startRecording}
          disabled={disabled || hasPermission === false}
          className={cn(
            sizeClasses[size].button,
            'rounded-full transition-all duration-200',
            isRecording && 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
          )}
        >
          {isRecording ? (
            <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 20 20">
              <rect x="7" y="7" width="6" height="6" rx="1" />
            </svg>
          ) : (
            <svg className="w-1/2 h-1/2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
            </svg>
          )}
        </Button>

        {isRecording && (
          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black dark:bg-white text-white dark:text-black px-2 py-1 rounded text-xs whitespace-nowrap">
            {formatTime(duration)}
            {isPaused && ' (Paused)'}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg',
      sizeClasses[size].container,
      className
    )}>
      {/* Recording Controls */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant={isRecording ? 'secondary' : 'default'}
            onClick={isRecording ? stopRecording : startRecording}
            disabled={disabled}
            className={cn(
              isRecording && 'bg-red-500 hover:bg-red-600 text-white'
            )}
          >
            {isRecording ? '⏹️' : '🎤'} {isRecording ? 'Stop' : 'Record'}
          </Button>

          {isRecording && (
            <Button size="sm" variant="ghost" onClick={pauseRecording}>
              {isPaused ? '▶️' : '⏸️'}
            </Button>
          )}
        </div>

        {isRecording && (
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {formatTime(duration)} / {formatTime(maxDuration)}
            {isPaused && ' (Paused)'}
          </div>
        )}
      </div>

      {/* Waveform Visualization */}
      {showWaveform && isRecording && (
        <div className={cn('bg-gray-100 dark:bg-gray-800 rounded mb-3 flex items-center justify-center', sizeClasses[size].waveform)}>
          <div className="flex items-center space-x-1">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="bg-blue-500 rounded-full transition-all duration-100"
                style={{
                  width: '2px',
                  height: `${Math.max(2, audioLevel * 100 * (0.5 + Math.random() * 0.5))}%`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Current Recording */}
      {currentRecording && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded p-3 mb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Latest Recording</span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                ({formatTime(currentRecording.duration)})
              </span>
            </div>

            {allowPlayback && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => playRecording(currentRecording)}
                className="text-blue-600 dark:text-blue-400"
              >
                {isPlaying === currentRecording.id ? '⏸️' : '▶️'}
              </Button>
            )}
          </div>

          {/* Transcription */}
          {(showTranscript || autoTranscribe) && (
            <div className="mt-2">
              {isTranscribing ? (
                <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                  <span>Transcribing...</span>
                </div>
              ) : currentRecording.transcript ? (
                <div className="text-sm">
                  <div className="text-gray-700 dark:text-gray-300 italic">
                    "{currentRecording.transcript}"
                  </div>
                  {currentRecording.confidence && (
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Confidence: {Math.round(currentRecording.confidence * 100)}%
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* Recording History */}
      {recordings.length > 1 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Previous Recordings ({recordings.length - 1})
          </h4>
          <div className="max-h-32 overflow-y-auto space-y-1">
            {recordings.slice(1).map((recording) => (
              <div key={recording.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {new Date(recording.timestamp).toLocaleTimeString()} ({formatTime(recording.duration)})
                </span>
                
                {allowPlayback && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => playRecording(recording)}
                    className="h-6 w-6 p-0 text-blue-600 dark:text-blue-400"
                  >
                    {isPlaying === recording.id ? '⏸️' : '▶️'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}