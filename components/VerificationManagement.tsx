import React, { useState, useMemo } from 'react';
import type { Server } from '../types';

interface VerificationManagementProps {
    servers: Server[];
    onUpdateServers: (updatedServers: Server[]) => void;
}

const VerificationManagement: React.FC<VerificationManagementProps> = ({ servers, onUpdateServers }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredServers = useMemo(() => {
        return servers.filter(server =>
            server.name.toLowerCase().includes(searchTerm.toLowerCase())
        ).sort((a, b) => a.orderId - b.orderId);
    }, [servers, searchTerm]);

    const handleVerificationChange = (serverId: string, isVerified: boolean) => {
        const updatedServers = servers.map(server =>
            server.id === serverId ? { ...server, isVerified } : server
        );
        onUpdateServers(updatedServers);
    };

    return (
        <div className="animate-fade-in" dir="rtl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">مدیریت تیک آبی سرورها</h2>
            
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">لیست سرورها</h3>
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
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">تیک آبی</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredServers.map(server => (
                                <tr key={server.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-gray-900">{server.name}</div>
                                        <div className="text-xs text-gray-500">ID: {server.id}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <input
                                            type="checkbox"
                                            checked={!!server.isVerified}
                                            onChange={(e) => handleVerificationChange(server.id, e.target.checked)}
                                            className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default VerificationManagement;
