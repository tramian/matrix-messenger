
import React, { useState, useRef, useEffect } from 'react';
import type { Room, UserProfile, SystemSettings, Server, BrandingSettings } from '../types';
import MusicUploadModal from './MusicUploadModal';
import ImageUploadModal from './ImageUploadModal';
import FileUploadModal from './FileUploadModal';

interface ChatInputProps {
  onSendTextMessage: (text: string) => void;
  onSendImage: (file: File) => void;
  onSendAudio: (file: File) => void;
  onSendFile: (file: File) => void;
  onRecordingFinished: (audioDataUrl: string) => void;
  isCameraOn: boolean;
  isScreenSharing: boolean;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  speakingUsers?: string[];
  currentUser?: UserProfile | null;
  isDisabled?: boolean;
  isMicGloballyMuted?: boolean;
  activeRoom?: Room | null;
  activeServer?: Server | null;
  onJoinQueue: () => void;
  onLeaveQueue: () => void;
  isFreeMicModeActive: boolean;
  onToggleFreeMicMode: () => void;
  systemSettings: SystemSettings;
  onUpdateSystemSettings: (settings: Partial<SystemSettings>) => void;
  onOpenGifPicker: () => void;
  brandingSettings: BrandingSettings;
  onUpdateUserFontFamily: (font: string) => void;
}

const fonts = [
    { name: 'پیش‌فرض', style: 'Orbitron, sans-serif' },
    { name: 'وزیرمتن', style: "'Vazirmatn', sans-serif" },
    { name: 'Lobster', style: 'Lobster, cursive' },
    { name: 'Gamer', style: "'Press Start 2P', cursive" },
    { name: 'Arial', style: 'Arial, sans-serif' },
    { name: 'Courier New', style: "'Courier New', monospace" },
];

const ChatInput: React.FC<ChatInputProps> = ({ 
    onSendTextMessage, onSendImage, onSendAudio, onSendFile, onRecordingFinished,
    isCameraOn, isScreenSharing, onToggleCamera, onToggleScreenShare,
    speakingUsers, currentUser, isDisabled, isMicGloballyMuted,
    activeRoom, activeServer, onJoinQueue, onLeaveQueue,
    isFreeMicModeActive, onToggleFreeMicMode,
    systemSettings, onUpdateSystemSettings,
    onOpenGifPicker, brandingSettings,
    onUpdateUserFontFamily
}) => {
  const [text, setText] = useState('');
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasText = text.trim().length > 0;

  // Font Picker State
  const [isFontPickerOpen, setIsFontPickerOpen] = useState(false);
  const [selectedFont, setSelectedFont] = useState(currentUser?.fontFamily || 'Orbitron, sans-serif');
  const fontButtonRef = useRef<HTMLButtonElement>(null);
  
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);

  useEffect(() => {
    setSelectedFont(currentUser?.fontFamily || 'Orbitron, sans-serif');
  }, [currentUser?.fontFamily]);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Mic Test Popup State
  const [isMicTestOpen, setIsMicTestOpen] = useState(false);
  const [isMicTesting, setIsMicTesting] = useState(false);
  const micTestStreamRef = useRef<MediaStream | null>(null);
  const micTestAnalyserRef = useRef<AnalyserNode | null>(null);
  const micTestVisualizerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const voiceSettingsButtonRef = useRef<HTMLButtonElement | null>(null);

  // PTT Settings Popup State
  const [isPttSettingsOpen, setIsPttSettingsOpen] = useState(false);
  const [listeningForKey, setListeningForKey] = useState(false);
  const pttSettingsButtonRef = useRef<HTMLButtonElement | null>(null);


  const isCurrentUserSpeaking = currentUser ? speakingUsers?.includes(currentUser.username) : false;
  const isQueueMode = activeRoom?.chatMode === 'queue';
  const isInQueue = currentUser ? activeRoom?.voiceQueue?.includes(currentUser.username) : false;
  const isCurrentSpeakerInQueue = currentUser ? activeRoom?.currentSpeaker?.username === currentUser.username : false;
  const pttKey = systemSettings.pttKey || 'KeyX';
  const pttKeySecondary = systemSettings.pttKeySecondary;
  const canManageSensitivity = currentUser?.adminLevel === 2 || currentUser?.username === activeServer?.ownerId || currentUser?.username === activeServer?.managerId;
  const isChatInputDisabled = isDisabled || !!currentUser?.isChatBanned;


  // Helper to display a friendly name for the key code
  const formatKeyCode = (code: string): string => {
    if (!code) return '';
    if (code.startsWith('Key')) return code.substring(3);
    if (code.startsWith('Digit')) return code.substring(5);
    if (code === 'Space') return 'Space';
    if (code === 'IntlBackslash') return 'ط'; // Special case for Persian 'ط' on standard keyboards
    return code;
  };

  const formatPttKeys = (key1?: string, key2?: string): string => {
    const formattedKey1 = key1 ? formatKeyCode(key1).toUpperCase() : null;
    const formattedKey2 = key2 ? formatKeyCode(key2).toUpperCase() : null;
    
    const keys = [formattedKey1, formattedKey2].filter(Boolean);
    
    if (keys.length === 0) return '...';
    if (keys.length === 1) return keys[0]!;
    return `(${keys.join('/')})`;
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasText || isChatInputDisabled) return;
    onSendTextMessage(text);
    setText('');
  };
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isChatInputDisabled) return;
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 2 * 1024 * 1024) {
              alert('حداکثر مجاز آپلود عکس 2 مگابایت میباشد.');
              if (imageInputRef.current) imageInputRef.current.value = ''; // Reset input
              return;
          }
          onSendImage(file);
          if (imageInputRef.current) imageInputRef.current.value = ''; // Reset input
      }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isChatInputDisabled) return;
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            alert('حداکثر مجاز آپلود فایل 10 مگابایت میباشد.');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        onSendFile(file);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isChatInputDisabled) return;
    const file = e.target.files?.[0];
    if (file) {
        if (file.size > 5 * 1024 * 1024) {
            alert('حداکثر مجاز آپلود موزیک 5 مگابایت میباشد.');
            e.target.value = '';
            return;
        }

        if (!file.type.startsWith('audio/')) {
            alert('لطفا فقط فایل صوتی انتخاب کنید.');
            e.target.value = '';
            return;
        }

        onSendAudio(file);
        e.target.value = '';
    }
  };

  const handleMusicButtonClick = () => {
    if (isChatInputDisabled) return;
    setIsMusicModalOpen(true);
  };
  
  const handleConfirmMusicUpload = () => {
    setIsMusicModalOpen(false);
    audioInputRef.current?.click();
  };

  const handleImageButtonClick = () => {
    if (isChatInputDisabled) return;
    setIsImageModalOpen(true);
  };
  
  const handleConfirmImageUpload = () => {
    setIsImageModalOpen(false);
    imageInputRef.current?.click();
  };

  const handleFileButtonClick = () => {
    if (isChatInputDisabled) return;
    setIsFileModalOpen(true);
  };
  
  const handleConfirmFileUpload = () => {
    setIsFileModalOpen(false);
    fileInputRef.current?.click();
  };

  const handleStartRecording = async () => {
    if (isRecording) return;
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
            audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = () => {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.onload = () => {
                onRecordingFinished(reader.result as string);
            };
            reader.readAsDataURL(audioBlob);
            audioChunksRef.current = [];
            stream.getTracks().forEach(track => track.stop());
        };
        mediaRecorderRef.current.start();
        setIsRecording(true);
    } catch (err) {
        console.error("Error starting recording:", err);
        alert("امکان دسترسی به میکروفون وجود ندارد.");
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };

  const handleRecordToggle = () => {
      if (isMicGloballyMuted) {
          alert("میکروفون شما به صورت سراسری قطع است.");
          return;
      }
      if (isChatInputDisabled) return;
      if (isRecording) {
          handleStopRecording();
      } else {
          handleStartRecording();
      }
  };

  const stopMicTest = () => {
    if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
    }
    micTestStreamRef.current?.getTracks().forEach(track => track.stop());
    micTestStreamRef.current = null;
    micTestAnalyserRef.current = null;
    setIsMicTesting(false);
    if (micTestVisualizerRef.current) {
        micTestVisualizerRef.current.style.width = '0%';
    }
  };

  useEffect(() => {
    return () => {
        if (isMicTesting) {
            stopMicTest();
        }
    };
  }, [isMicTesting]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const fontPopup = document.getElementById('font-picker-popup');
        if (isFontPickerOpen && fontButtonRef.current && !fontButtonRef.current.contains(event.target as Node) && fontPopup && !fontPopup.contains(event.target as Node)) {
            setIsFontPickerOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFontPickerOpen]);
  
  const handleVoiceSettingsClick = () => {
    if (isMicGloballyMuted) {
        alert("میکروفون شما به صورت سراسری قطع است.");
        return;
    }
    const shouldOpen = !isMicTestOpen;
    setIsMicTestOpen(shouldOpen);
    if (!shouldOpen && isMicTesting) {
        stopMicTest();
    }
  };

  const handleTestMicToggle = async () => {
      if (isMicGloballyMuted) {
          alert("میکروفون شما به صورت سراسری قطع است.");
          return;
      }
      if (isMicTesting) {
          stopMicTest();
      } else {
          try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              micTestStreamRef.current = stream;
              const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
              const source = audioContext.createMediaStreamSource(stream);
              const analyser = audioContext.createAnalyser();
              analyser.fftSize = 256;
              source.connect(analyser);
              micTestAnalyserRef.current = analyser;
              setIsMicTesting(true);

              const visualizeMic = () => {
                  if (!micTestAnalyserRef.current || !micTestVisualizerRef.current) return;
                  const dataArray = new Uint8Array(analyser.frequencyBinCount);
                  
                  const draw = () => {
                      if (!micTestAnalyserRef.current) return;
                      analyser.getByteFrequencyData(dataArray);
                      const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
                      const volume = (average / 128.0) * 100;
                      
                      if (micTestVisualizerRef.current) {
                          micTestVisualizerRef.current.style.width = `${Math.min(100, volume * 2)}%`;
                      }
                      animationFrameRef.current = requestAnimationFrame(draw);
                  };
                  draw();
              };
              visualizeMic();
          } catch (err) {
              console.error("Mic test error:", err);
              alert("امکان دسترسی به میکروفون برای تست وجود ندارد.");
          }
      }
  };

  const handlePttSettingsClick = () => {
    setIsPttSettingsOpen(prev => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const popup = document.getElementById('ptt-settings-popup');
        if (isPttSettingsOpen && pttSettingsButtonRef.current && !pttSettingsButtonRef.current.contains(event.target as Node) && popup && !popup.contains(event.target as Node)) {
            setIsPttSettingsOpen(false);
            setListeningForKey(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isPttSettingsOpen]);

  useEffect(() => {
    if (!listeningForKey) return;

    const handleKeyDown = (e: KeyboardEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const code = e.code;
        if (code) {
            const pttKeyPairs: Record<string, string> = {
                'KeyX': 'IntlBackslash',
                'IntlBackslash': 'KeyX',
            };
            
            const secondaryCode = pttKeyPairs[code];
            onUpdateSystemSettings({ pttKey: code, pttKeySecondary: secondaryCode });
        }

        setListeningForKey(false);
        setIsPttSettingsOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
        window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [listeningForKey, onUpdateSystemSettings]);


  const finalDisabled = isChatInputDisabled || isMicGloballyMuted;
  const buttonDisabledClasses = finalDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/50';
  const voiceSettingsDisabledClasses = finalDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50';
  const smileyIcon = brandingSettings.icons?.animatedSmileys;
  const uploadImageIcon = brandingSettings.icons?.uploadImage;
  const uploadFileIcon = brandingSettings.icons?.uploadFile;
  
  const handleSaveFont = () => {
    onUpdateUserFontFamily(selectedFont);
    setIsFontPickerOpen(false);
  };
  
  const getCameraTitle = () => {
      if(currentUser?.isWebcamBanned) return 'شما از استفاده از وب کم مسدود شده‌اید.';
      if(isQueueMode) return 'این قابلیت در حالت نوبت‌دهی غیرفعال است';
      if(isDisabled) return 'ابتدا وارد یک کانال شوید';
      if(isScreenSharing) return 'ابتدا اشتراک‌گذاری صفحه را متوقف کنید';
      return isCameraOn ? 'خاموش کردن وب‌کم' : 'روشن کردن وب‌کم';
  }
  
  const getScreenshareTitle = () => {
      if(currentUser?.isScreenshareBanned) return 'شما از اشتراک‌گذاری صفحه مسدود شده‌اید.';
      if(isQueueMode) return 'این قابلیت در حالت نوبت‌دهی غیرفعال است';
      if(isDisabled) return 'ابتدا وارد یک کانال شوید';
      if(isCameraOn) return 'ابتدا وب‌کم را خاموش کنید';
      return isScreenSharing ? 'توقف اشتراک‌گذاری صفحه' : 'اشتراک‌گذاری صفحه';
  }
  
  const getQueueButtonTitle = () => {
      if(currentUser?.isBannedFromQueue) return 'شما از گرفتن نوبت صحبت مسدود شده‌اید.';
      return isInQueue ? 'خروج از صف' : 'گرفتن نوبت';
  }

  return (
    <div className="flex flex-col w-full bg-white/20 backdrop-blur-md border-t border-white/30 shadow-[0_-1px_3px_rgba(0,0,0,0.2)] p-2" dir="rtl">
      
      {(!isQueueMode && !isCameraOn && !isScreenSharing) && (
        <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-black/10">
            <div className="flex items-center space-x-4 space-x-reverse">
                {/* Speaker Volume */}
                <div className="flex items-center space-x-1 space-x-reverse">
                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0L19.414 6.27a1 1 0 010 1.414L16.07 11.028a1 1 0 01-1.414-1.414l3-3.001-3-3a1 1 0 010-1.414zM16.071 2.929a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414l3-3.001a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    <div className="relative w-24 h-2 bg-gray-300 rounded-full border border-gray-400">
                        <div className="absolute top-0 right-0 h-full bg-green-500 rounded-full" style={{ width: `${systemSettings.outputVolume}%` }}></div>
                        <input type="range" min="0" max="100" value={systemSettings.outputVolume} onChange={(e) => onUpdateSystemSettings({ outputVolume: parseInt(e.target.value) })} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isDisabled} />
                    </div>
                </div>

                {/* Mic Volume */}
                <div className="flex items-center space-x-1 space-x-reverse">
                    <svg className={`w-4 h-4 ${isCurrentUserSpeaking ? 'text-red-600' : 'text-gray-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <div className="relative w-24 h-2 bg-gray-300 rounded-full border border-gray-400">
                        <div className="absolute top-0 right-0 h-full bg-green-500 rounded-full" style={{ width: `${systemSettings.inputVolume}%` }}></div>
                        <input type="range" min="0" max="100" value={systemSettings.inputVolume} onChange={(e) => onUpdateSystemSettings({ inputVolume: parseInt(e.target.value) })} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" disabled={isDisabled} />
                    </div>
                </div>
            </div>

            <div className="flex items-center text-sm font-bold text-gray-600">
                <span className="ml-2">برای صحبت <span className="text-black bg-white px-1 border border-gray-400 rounded shadow-sm">{formatPttKeys(pttKey, pttKeySecondary)}</span> را بگیرید</span>
                <div className="relative">
                    <button
                        ref={pttSettingsButtonRef}
                        onClick={handlePttSettingsClick}
                        className="text-blue-600 text-xs hover:underline flex items-center bg-white border border-blue-300 px-2 py-0.5 rounded shadow-sm"
                        disabled={isDisabled}
                    >
                        <span>▼</span>
                    </button>
                    {isPttSettingsOpen && (
                        <div id="ptt-settings-popup" className="absolute bottom-full left-0 mb-2 w-56 bg-white border border-gray-300 rounded-md shadow-lg p-3 z-20 text-black text-right space-y-2">
                            <p className="text-xs text-gray-600 mb-1 font-bold">کلید Push-to-Talk</p>
                            <button
                                onClick={() => setListeningForKey(true)}
                                className="w-full px-3 py-1 text-xs font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                                disabled={listeningForKey}
                            >
                                {listeningForKey ? '...یک کلید فشار دهید' : `تغییر کلید`}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}

      <div className="flex items-center gap-2 mt-2">
          <div className="relative">
              <button
                ref={fontButtonRef}
                onClick={() => setIsFontPickerOpen(prev => !prev)}
                className={`p-1 text-blue-700 font-serif font-bold text-xl rounded ${isChatInputDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/50'}`}
                title="استایل متن"
                disabled={isChatInputDisabled}
              >
                A
              </button>
              {isFontPickerOpen && (
                <div id="font-picker-popup" className="absolute bottom-full right-0 mb-2 w-48 bg-white border border-gray-300 rounded-md shadow-lg p-2 z-20 space-y-1">
                    {fonts.map(font => (
                        <button
                            key={font.name}
                            onClick={() => setSelectedFont(font.style)}
                            className={`w-full text-right px-2 py-1 text-sm rounded transition-colors ${selectedFont === font.style ? 'bg-blue-500 text-white' : 'hover:bg-gray-100 text-gray-800'}`}
                            style={{ fontFamily: font.style }}
                        >
                            {font.name}
                        </button>
                    ))}
                    <div className="border-t border-gray-200 pt-2 mt-2">
                        <button
                            onClick={handleSaveFont}
                            className="w-full px-3 py-1 text-xs font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                        >
                            ذخیره
                        </button>
                    </div>
                </div>
              )}
          </div>
          
          <button onClick={handleImageButtonClick} className={`p-1 rounded ${isChatInputDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/50'}`} title="آپلود عکس" disabled={isChatInputDisabled}>
            {uploadImageIcon?.url ? (
                <img src={uploadImageIcon.url} alt="Upload Image" style={{ height: `${uploadImageIcon.size}px`, width: `${uploadImageIcon.size}px` }}/>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            )}
          </button>

          <button onClick={handleFileButtonClick} className={`p-1 rounded ${isChatInputDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/50'}`} title="آپلود فایل" disabled={isChatInputDisabled}>
            {uploadFileIcon?.url ? (
                <img src={uploadFileIcon.url} alt="Upload File" style={{ height: `${uploadFileIcon.size}px`, width: `${uploadFileIcon.size}px` }}/>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            )}
          </button>

          <button onClick={onOpenGifPicker} className={`p-1 rounded ${isChatInputDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/50'}`} title="شکلک‌های متحرک" disabled={isChatInputDisabled}>
            {smileyIcon?.url ? (
                <img src={smileyIcon.url} alt="Smileys" style={{ height: `${smileyIcon.size}px`, width: `${smileyIcon.size}px` }}/>
            ) : (
                <span className="text-yellow-600 text-lg">☺</span>
            )}
          </button>

          <button onClick={handleMusicButtonClick} className={`p-1 rounded flex items-center text-blue-600 font-bold text-xs ${isChatInputDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/50'}`} title="پخش موزیک" disabled={isChatInputDisabled}>
              <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.369 4.369 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.37 4.37 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" /></svg>
              موزیک
          </button>
          
          <button
            onClick={onToggleCamera}
            className={`w-9 h-9 rounded-md flex items-center justify-center transition-colors ${ (isChatInputDisabled || isScreenSharing || isQueueMode || currentUser?.isWebcamBanned) ? 'bg-gray-400 cursor-not-allowed' : (isCameraOn ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700') }`}
            title={getCameraTitle()}
            disabled={isChatInputDisabled || isScreenSharing || isQueueMode || !!currentUser?.isWebcamBanned}
          >
            {isCameraOn ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M0 5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 1.983 1.738l3.11-1.382A1 1 0 0 1 16 4.269v7.462a1 1 0 0 1-1.406.913l-3.111-1.382A2 2 0 0 1 9.5 13H2a2 2 0 0 1-2-2V5z"/>
                    <path d="M1.646 1.646a.5.5 0 0 1 .708 0L14.354 14.354a.5.5 0 0 1-.708.708L1.646 2.354a.5.5 0 0 1 0-.708z"/>
                </svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M0 5a2 2 0 0 1 2-2h7.5a2 2 0 0 1 1.983 1.738l3.11-1.382A1 1 0 0 1 16 4.269v7.462a1 1 0 0 1-1.406.913l-3.111-1.382A2 2 0 0 1 9.5 13H2a2 2 0 0 1-2-2V5z"/>
                </svg>
            )}
          </button>
          
          <button
            onClick={onToggleScreenShare}
            className={`w-9 h-9 rounded-md flex items-center justify-center transition-colors ${ (isChatInputDisabled || isCameraOn || isQueueMode || currentUser?.isScreenshareBanned) ? 'bg-gray-400 cursor-not-allowed' : (isScreenSharing ? 'bg-red-500 hover:bg-red-600' : 'bg-green-600 hover:bg-green-700') }`}
            title={getScreenshareTitle()}
            disabled={isChatInputDisabled || isCameraOn || isQueueMode || !!currentUser?.isScreenshareBanned}
          >
            {isScreenSharing ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
                </svg>
            ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
            )}
          </button>

          <button 
              className={`p-1 rounded flex items-center ${isRecording ? 'text-red-700 animate-pulse' : 'text-red-600'} font-bold text-xs ${buttonDisabledClasses}`} 
              title="ضبط صدا"
              onClick={handleRecordToggle}
              type="button"
              disabled={finalDisabled || isQueueMode || isCameraOn || isScreenSharing}
          >
              <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-700' : 'bg-red-600'} border border-red-800 ml-1`}></div>
              {isRecording ? 'توقف' : 'ضبط'}
          </button>

          <div className="w-px h-6 bg-gray-300 mx-1"></div>

          {isQueueMode && (
            <>
                {!isCurrentSpeakerInQueue && (
                    <button
                        onClick={isInQueue ? onLeaveQueue : onJoinQueue}
                        disabled={finalDisabled || isCameraOn || isScreenSharing || !!currentUser?.isBannedFromQueue}
                        title={getQueueButtonTitle()}
                        className={`px-4 py-1 text-xs font-bold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                            isInQueue
                                ? 'bg-red-500 hover:bg-red-600 text-white'
                                : 'bg-blue-500 hover:bg-blue-600 text-white'
                        }`}
                    >
                        {isInQueue ? 'خروج از صف' : 'گرفتن نوبت'}
                    </button>
                )}
                {isCurrentSpeakerInQueue && (
                    <div className="text-green-600 font-bold animate-pulse text-xs px-2">
                        نوبت شماست!
                    </div>
                )}
                <div className="w-px h-6 bg-gray-300 mx-1"></div>
            </>
          )}

          <div className="relative">
              <button
                  ref={voiceSettingsButtonRef}
                  onClick={handleVoiceSettingsClick}
                  className={`flex items-center px-2 py-1 bg-white border border-gray-300 rounded shadow-sm text-xs text-gray-700 ${voiceSettingsDisabledClasses}`}
                  disabled={finalDisabled || isCameraOn || isScreenSharing}
              >
                  تنظیمات صدا
                  <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
              </button>
              {isMicTestOpen && (
                <div
                    className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
                    onClick={handleVoiceSettingsClick}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="voice-settings-title"
                >
                    <div 
                        className="bg-white rounded-xl shadow-lg border border-gray-200 w-full max-w-md p-6 m-4 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                            <h2 id="voice-settings-title" className="text-lg font-bold text-gray-900">
                                تنظیمات صدا
                            </h2>
                            <button onClick={handleVoiceSettingsClick} className="text-gray-500 hover:text-gray-900" aria-label="بستن">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        
                        <div className="space-y-4 pt-2">
                            <div>
                                <p className="text-sm font-bold text-gray-800 mb-2">تست میکروفون</p>
                                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden border border-gray-300">
                                    <div ref={micTestVisualizerRef} className="h-full bg-green-500 rounded-full" style={{width: '0%', transition: 'width 0.05s linear'}}></div>
                                </div>
                                <button 
                                    onClick={handleTestMicToggle}
                                    className="w-full mt-3 px-3 py-2 text-sm font-bold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    {isMicTesting ? 'توقف تست' : 'شروع تست'}
                                </button>
                            </div>

                            <div className="border-t border-gray-200 pt-4">
                                <label className="flex items-center space-x-2 space-x-reverse cursor-pointer px-1">
                                    <input
                                        type="checkbox"
                                        checked={isFreeMicModeActive}
                                        onChange={onToggleFreeMicMode}
                                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        disabled={finalDisabled}
                                    />
                                    <span className="text-sm text-gray-800 font-medium">حالت آزاد مایک</span>
                                </label>
                            </div>

                            {canManageSensitivity && (
                                <div className="border-t border-gray-200 pt-4">
                                    <label htmlFor="micSensitivity" className="block text-sm font-bold text-gray-800 mb-1">
                                        حساسیت انیمیشن مایک ({systemSettings.micSensitivity})
                                    </label>
                                    <p className="text-xs text-gray-500 mb-2">
                                        هر چه این عدد کمتر باشد، انیمیشن صحبت کردن با صدای کمتری فعال می‌شود.
                                    </p>
                                    <div className="flex items-center space-x-2 space-x-reverse">
                                        <span className="text-xs">1</span>
                                        <input
                                            id="micSensitivity"
                                            type="range"
                                            min="1"
                                            max="50"
                                            value={systemSettings.micSensitivity || 5}
                                            onChange={(e) => onUpdateSystemSettings({ micSensitivity: parseInt(e.target.value, 10) })}
                                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                            disabled={finalDisabled}
                                        />
                                        <span className="text-xs">50</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
              )}
          </div>

          <div className="flex-grow"></div>
      </div>

      <form onSubmit={handleSendText} className="flex items-center gap-2 mt-2">
        <div className="flex-grow relative">
            {isCurrentUserSpeaking && (
                <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center text-green-600 animate-pulse bg-white/90 px-1 rounded z-10 pointer-events-none">
                    <span className="text-xs font-bold">در حال صحبت</span>
                </div>
            )}
            <input
                id="chat-input"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={currentUser?.isChatBanned ? "شما از چت کردن مسدود شده‌اید" : ""}
                className="w-full bg-white border border-gray-400 rounded-sm h-8 px-2 text-sm focus:outline-none focus:border-blue-500 shadow-inner text-right"
                disabled={isChatInputDisabled}
                style={{ fontFamily: selectedFont }}
            />
        </div>
        <button
          type="submit"
          className="bg-gradient-to-b from-[#F8F9FA] to-[#DCE1E6] border border-gray-400 text-gray-700 rounded-sm px-4 h-8 text-sm font-bold shadow-sm hover:bg-gray-100 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isChatInputDisabled || !hasText}
        >
          ارسال
        </button>
      </form>
      <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" disabled={isChatInputDisabled} />
      <input type="file" ref={audioInputRef} onChange={handleAudioUpload} accept="audio/*" className="hidden" disabled={isChatInputDisabled} />
      <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" disabled={isChatInputDisabled} />

      <MusicUploadModal
        isOpen={isMusicModalOpen}
        onClose={() => setIsMusicModalOpen(false)}
        onConfirm={handleConfirmMusicUpload}
      />
      <ImageUploadModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onConfirm={handleConfirmImageUpload}
      />
      <FileUploadModal
        isOpen={isFileModalOpen}
        onClose={() => setIsFileModalOpen(false)}
        onConfirm={handleConfirmFileUpload}
      />
    </div>
  );
};

export default ChatInput;
