
import React, { useState, useMemo } from 'react';
import type { Server, UserProfile, Room, DeletionParts } from '../types';
import DetailedServerDeletionModal from './DetailedServerDeletionModal';

interface ServerDeletionManagementProps {
    servers: Server[];
    allUsers: Record<string, UserProfile>;
    onDeleteServer: (serverId: string) => void;
    roomsByServer: Record<string, Room[]>;
    serverMemberships: Record<string, string[]>;
    onDeleteServerParts: (serverId: string, parts: DeletionParts) => void;
}

const ServerDeletionManagement: React.FC<ServerDeletionManagementProps> = ({ servers, allUsers, onDeleteServer, roomsByServer, serverMemberships, onDeleteServerParts }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [serverToDelete, setServerToDelete] = useState<Server | null>(null);

    const filteredServers = useMemo(() => {
        return servers.filter(server =>
            server.name.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => a.orderId - b.orderId);
    }, [servers, searchTerm]);
    
    const handleOpenModal = (server: Server) => {
        setServerToDelete(server);
    };

    const handleCloseModal = () => {
        setServerToDelete(null);
    };


    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">حذف سرور</h2>
            
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">منطقه خطرناک: حذف دائمی سرور</h3>
                    <input
                        type="text"
                        placeholder="جستجوی سرور..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full sm:w-64 bg-gray-100 text-gray-900 rounded-md p-2 border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                </div>
                
                <div className="overflow-x-auto max-h-[600px]">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">نام سرور</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">مالک</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredServers.map(server => {
                                const owner = allUsers[server.ownerId];

                                return (
                                <tr key={server.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            {server.iconUrl ? (
                                                <img src={server.iconUrl} alt={server.name} className="w-8 h-8 rounded-full object-cover"/>
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold">{server.name.charAt(0)}</div>
                                            )}
                                            <div>
                                                <div className="text-sm font-medium text-gray-900">{server.name}</div>
                                                <div className="text-xs text-gray-500">ID: {server.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {owner?.displayName || server.ownerId}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                       <button
                                            onClick={() => handleOpenModal(server)}
                                            className="px-4 py-1 text-xs font-bold text-white rounded-md transition-colors bg-red-600 hover:bg-red-700"
                                       >
                                           حذف سرور
                                       </button>
                                    </td>
                                </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
                 {filteredServers.length === 0 && (
                    <p className="text-center text-sm text-gray-500 py-8">هیچ سروری با این نام یافت نشد.</p>
                )}
            </div>
            {serverToDelete && (
                <DetailedServerDeletionModal
                    server={serverToDelete}
                    rooms={roomsByServer[serverToDelete.id] || []}
                    memberCount={(serverMemberships[serverToDelete.id] || []).length}
                    onClose={handleCloseModal}
                    onDeleteParts={onDeleteServerParts}
                    onDeleteServer={onDeleteServer}
                />
            )}
        </div>
    );
};

export default ServerDeletionManagement;
