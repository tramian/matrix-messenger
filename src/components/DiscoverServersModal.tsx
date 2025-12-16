
import React, { useState, useMemo } from 'react';
import type { Server, UserProfile } from '../types';

interface DiscoverServersModalProps {
    isOpen: boolean;
    onClose: () => void;
    allServers: Server[];
    currentUser: UserProfile;
    serverMemberships: Record<string, string[]>;
    onJoinServer: (serverId: string) => void;
}

const DiscoverServersModal: React.FC<DiscoverServersModalProps> = ({ isOpen, onClose, allServers, currentUser, serverMemberships, onJoinServer }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredServers = useMemo(() => {
        return allServers.filter(server =>
            server.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [allServers, searchTerm]);

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-lg shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-fade-in border border-gray-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Hero / Header Section */}
                <div className="relative bg-gray-100 p-8 sm:p-12 text-center shrink-0 overflow-hidden border-b border-gray-200">
                    {/* Background Pattern */}
                    <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                    
                    <button onClick={onClose} className="absolute top-6 right-6 text-gray-500 hover:text-gray-900 transition-colors" aria-label="بستن">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <h2 className="text-2xl sm:text-4xl font-extrabold text-gray-900 mb-4 relative z-10 font-orbitron">
                        ماتریکس مسنجر سرور مورد نظر خود را پیدا کنید
                    </h2>
                    <p className="text-gray-600 mb-8 max-w-lg mx-auto relative z-10 text-sm sm:text-base">
                        از بازی‌ها تا موسیقی و آموزش و چت و صحبت کردن، جایی برای همه در ماتریکس مسنجر وجود دارد.
                    </p>
                    
                    <div className="max-w-xl mx-auto relative z-10">
                        <div className="relative group">
                            <input
                                type="text"
                                placeholder="جستجوی سرورها..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-5 py-4 pl-12 bg-white text-gray-900 placeholder-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-lg border border-gray-300"
                            />
                            <svg className="absolute left-4 top-4 h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="flex-grow overflow-y-auto p-6 sm:p-8 bg-gray-50">
                    <h3 className="text-xl font-bold text-gray-800 mb-6">سرورهای پیشنهادی</h3>
                    
                    {filteredServers.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredServers.map(server => {
                                const isMember = serverMemberships[server.id]?.includes(currentUser.username);
                                const memberCount = serverMemberships[server.id]?.length || 0;
                                
                                return (
                                    <div key={server.id} className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full border border-gray-200">
                                        {/* Server Banner */}
                                        <div className="h-24 bg-gradient-to-r from-blue-500 to-purple-500 relative">
                                             {server.bannerUrl && (
                                                server.bannerUrlLink ? (
                                                    <a 
                                                        href={server.bannerUrlLink} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className="block banner-link w-full h-full"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <img src={server.bannerUrl} alt={`${server.name} banner`} className="w-full h-full object-cover absolute inset-0" />
                                                    </a>
                                                ) : (
                                                    <img src={server.bannerUrl} alt={`${server.name} banner`} className="w-full h-full object-cover absolute inset-0" />
                                                )
                                             )}
                                             {/* Server Icon Overlapping Banner */}
                                             <div className="absolute -bottom-6 left-4 border-4 border-white rounded-2xl overflow-hidden bg-gray-200 w-16 h-16 flex items-center justify-center shadow-lg z-10">
                                                {server.iconUrl ? (
                                                    <img src={server.iconUrl} alt={server.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-2xl font-bold text-gray-500">{server.name.charAt(0).toUpperCase()}</span>
                                                )}
                                             </div>
                                        </div>

                                        <div className="pt-8 px-4 pb-4 flex-grow flex flex-col">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-bold text-gray-900 text-lg truncate flex items-center" title={server.name}>
                                                    {server.name}
                                                    {server.isVerified && (
                                                        <svg className="w-4 h-4 ml-1 text-blue-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                            <title>Verified</title>
                                                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                        </svg>
                                                    )}
                                                </h4>
                                            </div>
                                            
                                            <p className="text-gray-500 text-xs mb-4 flex-grow line-clamp-5">
                                                {server.description || `جامعه‌ای برای سرور بازی آنلاین ترامین. به ما بپیوندید و با دوستان جدید آشنا شوید. اینجا مکانی برای گفتگو و سرگرمی است.`}
                                            </p>

                                            <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-200">
                                                <div className="flex items-center text-xs text-gray-500">
                                                    <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
                                                    {memberCount} عضو
                                                </div>
                                                <button
                                                    onClick={() => onJoinServer(server.id)}
                                                    disabled={isMember}
                                                    className={`px-4 py-1.5 text-xs font-bold rounded transition-colors ${
                                                        isMember 
                                                        ? 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300' 
                                                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md'
                                                    }`}
                                                >
                                                    {isMember ? 'عضو شده' : 'پیوستن'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                             <div className="bg-gray-100 p-6 rounded-full mb-4">
                                <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                             </div>
                            <p className="text-lg font-medium">هیچ سروری با این نام یافت نشد.</p>
                            <p className="text-sm mt-2">سعی کنید کلمات کلیدی دیگری را جستجو کنید.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DiscoverServersModal;