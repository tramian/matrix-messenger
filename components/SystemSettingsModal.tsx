import React, { useState } from 'react';
import type { SystemSettings } from '../types';

interface SystemSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialSettings: SystemSettings;
    onSave: (settings: SystemSettings) => void;
}

const SystemSettingsModal: React.FC<SystemSettingsModalProps> = ({ isOpen, onClose, initialSettings, onSave }) => {
    const [activeTab, setActiveTab] = useState('General');
    const [settings, setSettings] = useState<SystemSettings>(initialSettings);

    if (!isOpen) return null;

    const handleCheckboxChange = (field: keyof SystemSettings) => {
        setSettings(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleNumberChange = (field: keyof SystemSettings, value: string) => {
        setSettings(prev => ({ ...prev, [field]: parseInt(value) || 0 }));
    };

    const handleRadioChange = (field: keyof SystemSettings, value: any) => {
        setSettings(prev => ({ ...prev, [field]: value }));
    };
    
    const handleSelectChange = (field: keyof SystemSettings, value: string) => {
        setSettings(prev => ({ ...prev, [field]: value }));
    };

    const tabs = [
        "General", "Audio Settings", "Voice Settings", "Privacy Settings", 
        "Hotkeys", "File Directories", "Sounds Alerts", "Overlay", "Connect to Facebook"
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[1px]" onClick={onClose}>
            <div 
                className="w-[600px] h-[450px] bg-[#F0F2F5] rounded-t-lg shadow-2xl border border-[#3E6292] flex flex-col font-sans"
                onClick={e => e.stopPropagation()}
                dir="ltr" 
            >
                {/* Title Bar */}
                <div className="h-8 bg-gradient-to-b from-[#6B9DD8] to-[#3972BC] flex items-center justify-between px-2 rounded-t-sm border-b border-[#2A5285]">
                    <div className="flex items-center space-x-2">
                        <img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiI+PHBhdGggZD0iTTE5LjE0IDEyLjk0Yy4wNC0uMy4wNi0uNjEuMDYtLjk0IDAtLjMyLS4wMi0uNjQtLjA3LS45NGwyLjAzLTEuNThhLjQ5LjQ5IDAgMCAwIC4xMi0uNjFsLTEuOTItMy4zMmEuNDg4LjQ4OCAwIDAgMC0uNTktLjIybC0yLjM5Ljk2Yy0uNS0uMzgtMS4wMy0uNy0xLjYyLS45NGwtLjM2LTIuNTRhLjQ4NC40ODQgMCAwIDAtLjQ4LS40MWgtMy4xNGEuNDg0LjQ4NCAwIDAgMC0uNDguNDFsLS4zNiAyLjU0Yy0uNTkuMjQtMS4xMy41Ny0xLjYyLjk0bC0yLjM5LS45NmMtLjIyLS4wOC0uNDcgMC0uNTkuMjJMMi43NCA4Ljg3Yy0uMTIuMjEtLjA4LjQ3LjEyLjYxbDIuMDMgMS41OGMtLjA1LjMtLjA5LjYzLS4wOS45NHMuMDIuNjQuMDcuOTRsLTIuMDMgMS41OGEuNDguNDggMCAwIDAtLjEyLjYxbDEuOTIgMy4zMmMuMTIuMjIuMzcuMjkuNTkuMjJsMi4zOS0uOTZjLjUuMzggMS4wMy43IDEuNjIuOTRsLjM2IDIuNTRjLjA1LjI0LjI3LjQxLjQ4LjQxaDMuODRjLjI0IDAgLjQ0LS4xNy40OC0uNDFsLjM2LTIuNTRjLjU5LS4yNCAxLjEzLS41NiAxLjYyLS45NGwyLjM5Ljk2Yy4yMi4wOC40NyAwIC41OS0uMjJsMS45Mi0zLjMyYy4xMi0uMjIuMDctLjQ3LS4xMi0uNjFsLTIuMDEtMS41OHpNMTIgMTUuNmMtMS45OCAwLTMuNi0xLjYyLTMuNi0zLjZzMS42Mi0zLjYgMy42LTMuNiAzLjYgMS42MiAzLjYgMy42LTEuNjIgMy42LTMuNiAzLjZ6Ii8+PC9zdmc+" alt="Settings" className="w-4 h-4 opacity-80" />
                        <span className="text-white text-xs font-bold shadow-black drop-shadow-sm">System Settings</span>
                    </div>
                    <button onClick={onClose} className="text-blue-200 hover:text-white">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                    </button>
                </div>

                <div className="flex flex-grow overflow-hidden">
                    {/* Sidebar */}
                    <div className="w-40 bg-white border-r border-[#A0A0A0] py-2">
                        {tabs.map(tab => (
                            <div 
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-1 text-xs cursor-pointer select-none ${activeTab === tab ? 'bg-[#3399FF] text-white' : 'text-gray-800 hover:bg-[#E6F3FF]'}`}
                            >
                                {tab}
                            </div>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="flex-grow p-4 bg-white relative overflow-y-auto">
                        {activeTab === 'General' && (
                            <div className="space-y-4">
                                {/* General Section */}
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">General</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.autoSignIn} onChange={() => handleCheckboxChange('autoSignIn')} className="rounded-sm border-gray-400" />
                                            <span>Automatically Sign-In</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.startOnStartup} onChange={() => handleCheckboxChange('startOnStartup')} className="rounded-sm border-gray-400" />
                                            <span>Automatically start RaidCall on Windows startup</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.alwaysOnTop} onChange={() => handleCheckboxChange('alwaysOnTop')} className="rounded-sm border-gray-400" />
                                            <span>Always keep RaidCall window on top</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.disableAutoVolume} onChange={() => handleCheckboxChange('disableAutoVolume')} className="rounded-sm border-gray-400" />
                                            <span>Disable automatic volume adjustment (Windows 7 only)</span>
                                        </label>
                                    </div>
                                </fieldset>

                                {/* Status Section */}
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-4">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Status</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <div className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.enableAwayTimer} onChange={() => handleCheckboxChange('enableAwayTimer')} className="rounded-sm border-gray-400" />
                                            <span>Set status to away after</span>
                                            <input 
                                                type="number" 
                                                value={settings.awayAfterMinutes} 
                                                onChange={(e) => handleNumberChange('awayAfterMinutes', e.target.value)}
                                                className="w-10 border border-[#A0A0A0] px-1 text-center h-5"
                                            />
                                            <span>minutes of inactivity</span>
                                        </div>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.busyOnFullScreen} onChange={() => handleCheckboxChange('busyOnFullScreen')} className="rounded-sm border-gray-400" />
                                            <span>Set status to "Busy" when running a full-screen game/program</span>
                                        </label>
                                    </div>
                                </fieldset>

                                {/* Main Window Section */}
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-4">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Main Window</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <p className="mb-1 text-gray-600">When closing the main window, you want it to</p>
                                        <label className="flex items-center space-x-2">
                                            <input 
                                                type="radio" 
                                                name="closeAction" 
                                                checked={settings.closeAction === 'minimize'} 
                                                onChange={() => handleRadioChange('closeAction', 'minimize')}
                                                className="border-gray-400" 
                                            />
                                            <span>Minimize the main window to the system tray</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input 
                                                type="radio" 
                                                name="closeAction" 
                                                checked={settings.closeAction === 'exit'} 
                                                onChange={() => handleRadioChange('closeAction', 'exit')}
                                                className="border-gray-400" 
                                            />
                                            <span>Sign out and exit the application completely</span>
                                        </label>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Audio Settings' && (
                            <div className="space-y-4">
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Input Device</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <select 
                                            value={settings.inputDevice} 
                                            onChange={(e) => handleSelectChange('inputDevice', e.target.value)}
                                            className="w-full border border-gray-300 p-1 rounded-sm"
                                        >
                                            <option value="default">Default Input Device</option>
                                            <option value="mic1">Microphone (Realtek High Definition Audio)</option>
                                        </select>
                                        <div className="flex items-center space-x-2">
                                            <span>Volume:</span>
                                            <input 
                                                type="range" 
                                                min="0" max="100" 
                                                value={settings.inputVolume} 
                                                onChange={(e) => handleNumberChange('inputVolume', e.target.value)} 
                                                className="w-full"
                                            />
                                            <span>{settings.inputVolume}%</span>
                                        </div>
                                    </div>
                                </fieldset>

                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-4">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Output Device</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <select 
                                            value={settings.outputDevice} 
                                            onChange={(e) => handleSelectChange('outputDevice', e.target.value)}
                                            className="w-full border border-gray-300 p-1 rounded-sm"
                                        >
                                            <option value="default">Default Output Device</option>
                                            <option value="speaker1">Speakers (Realtek High Definition Audio)</option>
                                        </select>
                                        <div className="flex items-center space-x-2">
                                            <span>Volume:</span>
                                            <input 
                                                type="range" 
                                                min="0" max="100" 
                                                value={settings.outputVolume} 
                                                onChange={(e) => handleNumberChange('outputVolume', e.target.value)} 
                                                className="w-full"
                                            />
                                            <span>{settings.outputVolume}%</span>
                                        </div>
                                        <button className="px-3 py-1 bg-gray-200 border border-gray-400 rounded hover:bg-gray-300">Test Sound</button>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Voice Settings' && (
                            <div className="space-y-4">
                                 <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Chat Mode</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <label className="flex items-center space-x-2">
                                            <input 
                                                type="radio" 
                                                name="chatMode" 
                                                checked={settings.chatMode === 'free'} 
                                                onChange={() => handleRadioChange('chatMode', 'free')}
                                                className="border-gray-400" 
                                            />
                                            <span>Free-Talk Mode (Open Mic)</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input 
                                                type="radio" 
                                                name="chatMode" 
                                                checked={settings.chatMode === 'ptt'} 
                                                onChange={() => handleRadioChange('chatMode', 'ptt')}
                                                className="border-gray-400" 
                                            />
                                            <span>Push-to-Talk (Hold key to speak)</span>
                                        </label>
                                        <div className="ml-6 flex items-center space-x-2">
                                            <span>Key Setting:</span>
                                            <button className="px-2 py-0.5 border border-gray-400 bg-white w-20 text-center">{settings.pttKey}</button>
                                        </div>
                                        <label className="flex items-center space-x-2">
                                            <input 
                                                type="radio" 
                                                name="chatMode" 
                                                checked={settings.chatMode === 'queue'} 
                                                onChange={() => handleRadioChange('chatMode', 'queue')}
                                                className="border-gray-400" 
                                            />
                                            <span>Queued Mode (Wait for turn)</span>
                                        </label>
                                    </div>
                                </fieldset>

                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-4">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Enhancements</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.noiseSuppression} onChange={() => handleCheckboxChange('noiseSuppression')} className="rounded-sm border-gray-400" />
                                            <span>Noise Suppression</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.echoCancellation} onChange={() => handleCheckboxChange('echoCancellation')} className="rounded-sm border-gray-400" />
                                            <span>Echo Cancellation</span>
                                        </label>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Privacy Settings' && (
                            <div className="space-y-4">
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Privacy</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.allowStrangerDms} onChange={() => handleCheckboxChange('allowStrangerDms')} className="rounded-sm border-gray-400" />
                                            <span>Allow strangers to message me</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.showOnlineStatus} onChange={() => handleCheckboxChange('showOnlineStatus')} className="rounded-sm border-gray-400" />
                                            <span>Show my online status to others</span>
                                        </label>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Hotkeys' && (
                            <div className="space-y-4">
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Global Hotkeys</legend>
                                    <div className="mt-2 text-xs text-gray-800">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="bg-gray-100 border-b border-gray-300">
                                                    <th className="p-1 font-normal text-gray-600">Action</th>
                                                    <th className="p-1 font-normal text-gray-600">Hotkey</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr className="border-b border-gray-200">
                                                    <td className="p-1">Activate Main Window</td>
                                                    <td className="p-1 text-gray-500">None</td>
                                                </tr>
                                                <tr className="border-b border-gray-200">
                                                    <td className="p-1">Input Text</td>
                                                    <td className="p-1 text-gray-500">Enter</td>
                                                </tr>
                                                <tr className="border-b border-gray-200">
                                                    <td className="p-1">Take Screenshot</td>
                                                    <td className="p-1 text-gray-500">Ctrl + Alt + A</td>
                                                </tr>
                                                <tr className="border-b border-gray-200">
                                                    <td className="p-1">Toggle Overlay</td>
                                                    <td className="p-1 text-gray-500">Shift + Tab</td>
                                                </tr>
                                                <tr>
                                                    <td className="p-1">Mute Microphone</td>
                                                    <td className="p-1 text-gray-500">None</td>
                                                </tr>
                                            </tbody>
                                        </table>
                                        <p className="mt-2 text-gray-500 italic">Double click on a row to change hotkey.</p>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'File Directories' && (
                            <div className="space-y-4">
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Storage Locations</legend>
                                    <div className="space-y-3 mt-2 px-2 text-xs text-gray-800">
                                        <div className="space-y-1">
                                            <label>Save Received Files To:</label>
                                            <div className="flex space-x-2">
                                                <input type="text" readOnly value="C:\Users\Admin\Documents\RaidCall\Received Files" className="flex-grow border border-gray-300 p-1 bg-gray-50 text-gray-500" />
                                                <button className="px-2 border border-gray-400 bg-gray-100 rounded hover:bg-gray-200">Browse...</button>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label>Chat Records:</label>
                                            <div className="flex space-x-2">
                                                <input type="text" readOnly value="C:\Users\Admin\Documents\RaidCall\ChatLogs" className="flex-grow border border-gray-300 p-1 bg-gray-50 text-gray-500" />
                                                <button className="px-2 border border-gray-400 bg-gray-100 rounded hover:bg-gray-200">Browse...</button>
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label>Screen Captures:</label>
                                            <div className="flex space-x-2">
                                                <input type="text" readOnly value="C:\Users\Admin\Documents\RaidCall\Images" className="flex-grow border border-gray-300 p-1 bg-gray-50 text-gray-500" />
                                                <button className="px-2 border border-gray-400 bg-gray-100 rounded hover:bg-gray-200">Browse...</button>
                                            </div>
                                        </div>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Sounds Alerts' && (
                            <div className="space-y-4">
                                <div className="mt-2 text-xs text-gray-800 px-2">
                                    <label className="flex items-center space-x-2 mb-3 font-bold">
                                        <input type="checkbox" checked={settings.disableAllSounds} onChange={() => handleCheckboxChange('disableAllSounds')} className="rounded-sm border-gray-400" />
                                        <span>Disable all sounds</span>
                                    </label>
                                </div>
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">Events</legend>
                                    <div className="h-48 overflow-y-auto mt-2 text-xs border border-gray-200 bg-white">
                                        <table className="w-full text-left">
                                            <tbody>
                                                {["Output Channel Message", "Channel Message", "Private Message", "Nudge", "User Join", "User Leave", "System Notification"].map((event, i) => (
                                                    <tr key={i} className="hover:bg-blue-50 border-b border-gray-100">
                                                        <td className="p-1 w-8 text-center">
                                                            <input type="checkbox" defaultChecked={!settings.disableAllSounds} disabled={settings.disableAllSounds} />
                                                        </td>
                                                        <td className="p-1">{event}</td>
                                                        <td className="p-1 w-8 text-center cursor-pointer text-blue-500 hover:text-blue-700">
                                                            ▶
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Overlay' && (
                            <div className="space-y-4">
                                <fieldset className="border border-[#D0D0D0] rounded p-2 pt-2 relative mt-2">
                                    <legend className="text-xs text-[#1E5095] px-1 font-bold absolute -top-2 left-2 bg-white">In-Game Overlay</legend>
                                    <div className="space-y-2 mt-2 px-2 text-xs text-gray-800">
                                        <p className="text-gray-500 mb-2">Overlay allows you to see who is speaking while you are in a full-screen game.</p>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.enableOverlay} onChange={() => handleCheckboxChange('enableOverlay')} className="rounded-sm border-gray-400" />
                                            <span>Enable Flash Overlay</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" checked={settings.showFps} onChange={() => handleCheckboxChange('showFps')} className="rounded-sm border-gray-400" />
                                            <span>Show FPS Counter</span>
                                        </label>
                                    </div>
                                </fieldset>
                            </div>
                        )}

                        {activeTab === 'Connect to Facebook' && (
                            <div className="flex flex-col items-center justify-center h-full space-y-4">
                                <p className="text-sm text-gray-600 text-center px-8">
                                    Find your Facebook friends on RaidCall. Sync your account to see who is online!
                                </p>
                                <button 
                                    className={`px-4 py-2 rounded font-bold text-white transition-colors flex items-center space-x-2 ${settings.facebookConnected ? 'bg-gray-500 hover:bg-gray-600' : 'bg-[#1877F2] hover:bg-[#166FE5]'}`}
                                    onClick={() => handleCheckboxChange('facebookConnected')}
                                >
                                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                                    <span>{settings.facebookConnected ? 'Disconnect Facebook' : 'Connect with Facebook'}</span>
                                </button>
                                {settings.facebookConnected && <p className="text-green-600 text-xs">Account Connected</p>}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="h-12 bg-[#F0F0F0] border-t border-[#D0D0D0] flex items-center justify-end px-4 space-x-3 rounded-b-lg">
                    <button 
                        onClick={() => onSave(settings)}
                        className="px-6 py-1 bg-white border border-[#A0A0A0] rounded shadow-sm text-xs text-black hover:border-[#3399FF] hover:bg-[#F0F8FF] transition-colors"
                    >
                        Save
                    </button>
                    <button 
                        onClick={onClose}
                        className="px-6 py-1 bg-white border border-[#A0A0A0] rounded shadow-sm text-xs text-black hover:border-[#3399FF] hover:bg-[#F0F8FF] transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SystemSettingsModal;