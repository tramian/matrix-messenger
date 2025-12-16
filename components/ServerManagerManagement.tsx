import React, { useState, useMemo } from 'react';
import type { Server, UserProfile } from '../types';

interface ServerManagerManagementProps {
    servers: Server[];
    allUsers: UserProfile[];
    onUpdateServers: (updatedServers: Server[]) => void;
}

const ServerManagerManagement: React.FC<ServerManagerManagementProps> = ({ servers, allUsers, onUpdateServers }) => {
    const [userSearch, setUserSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedServer, setSelectedServer] = useState('');

    const usersMap = useMemo(() => {
        const map = new Map<string, UserProfile>();
        allUsers.forEach(u => map.set(u.username, u));
        return map;
    }, [allUsers]);

    const filteredUsers = useMemo(() => {
        // Exclude server owners and super admins from being managers
        return allUsers.filter(user =>
            user.adminLevel < 2 &&
            !servers.some(s => s.ownerId === user.username) &&
            (user.username.toLowerCase().includes(userSearch.toLowerCase()) ||
            (user.displayName || '').toLowerCase().includes(userSearch.toLowerCase()))
        ).sort((a, b) => a.username.localeCompare(b.username));
    }, [allUsers, userSearch, servers]);

    const handleAssign = () => {
        if (!selectedUser || !selectedServer) {
            alert('لطفا یک کاربر و یک سرور را انتخاب کنید.');
            return;
        }

        const userIsManagingAnotherServer = servers.find(s => s.managerId === selectedUser);
        if (userIsManagingAnotherServer) {
            alert(`کاربر ${selectedUser} در حال حاضر مدیر سرور "${userIsManagingAnotherServer.name}" است. یک کاربر نمی‌تواند مدیر بیش از یک سرور باشد.`);
            return;
        }
        
        const serverToUpdate = servers.find(s => s.id === selectedServer);
        if (serverToUpdate && serverToUpdate.ownerId === selectedUser) {
            alert('مالک سرور نمی‌تواند به عنوان مدیر همان سرور انتخاب شود.');
            return;
        }


        const updatedServers = servers.map(server => {
            if (server.id === selectedServer) {
                return { ...server, managerId: selectedUser };
            }
            return server;
        });

        onUpdateServers(updatedServers);
        alert(`کاربر ${selectedUser} با موفقیت به عنوان مدیر سرور "${servers.find(s=>s.id === selectedServer)?.name}" منصوب شد.`);
        setSelectedUser('');
        setSelectedServer('');
    };

    const handleRemove = (serverId: string) => {
        if (window.confirm('آیا از حذف مدیر این سرور مطمئن هستید؟')) {
            const updatedServers = servers.map(server => {
                if (server.id === serverId) {
                    const { managerId, ...rest } = server;
                    return rest;
                }
                return server;
            });
            onUpdateServers(updatedServers);
        }
    };
    
    return (
        <div className="animate-fade-in space-y-8" dir="rtl">
            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">انتصاب مدیر سرور</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label htmlFor="user-search" className="block text-sm font-medium text-gray-700 mb-1">جستجوی کاربر</label>
                        <input
                            type="text"
                            id="user-search"
                            value={userSearch}
                            onChange={(e) => setUserSearch(e.target.value)}
                            placeholder="نام کاربری را جستجو کنید..."
                            className="w-full bg-gray-100 text-gray-900 rounded-md p-2 border border-gray-300"
                        />
                    </div>
                    <div>
                        <label htmlFor="user-select" className="block text-sm font-medium text-gray-700 mb-1">انتخاب کاربر</label>
                        <select
                            id="user-select"
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="w-full bg-white rounded-md p-2 border border-gray-300"
                        >
                            <option value="">-- یک کاربر انتخاب کنید --</option>
                            {filteredUsers.map(user => (
                                <option key={user.username} value={user.username}>
                                    {user.displayName || user.username}
                                </option>
                            ))}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="server-select" className="block text-sm font-medium text-gray-700 mb-1">انتخاب سرور</label>
                        <select
                            id="server-select"
                            value={selectedServer}
                            onChange={(e) => setSelectedServer(e.target.value)}
                            className="w-full bg-white rounded-md p-2 border border-gray-300"
                        >
                            <option value="">-- یک سرور انتخاب کنید --</option>
                            {servers.map(server => (
                                <option key={server.id} value={server.id}>
                                    {server.name} (ID: {server.orderId}) {server.managerId ? `(مدیر: ${server.managerId})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="mt-4">
                    <button
                        onClick={handleAssign}
                        disabled={!selectedUser || !selectedServer}
                        className="px-5 py-2 font-semibold text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                    >
                        انتصاب مدیر
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">لیست مدیران سرور</h3>
                <div className="overflow-x-auto max-h-[500px]">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0">
                            <tr>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">سرور</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">مدیر فعلی</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">عملیات</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {servers.sort((a,b) => a.orderId - b.orderId).map(server => {
                                const manager = server.managerId ? usersMap.get(server.managerId) : null;
                                return (
                                    <tr key={server.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <p className="text-sm font-medium text-gray-900">{server.name}</p>
                                            <p className="text-xs text-gray-500">ID: {server.orderId}</p>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {manager ? (manager.displayName || manager.username) : <span className="text-gray-400">-</span>}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            {server.managerId ? (
                                                <button
                                                    onClick={() => handleRemove(server.id)}
                                                    className="px-3 py-1 text-xs font-bold text-white bg-red-600 rounded-md hover:bg-red-700"
                                                >
                                                    حذف مدیر
                                                </button>
                                            ) : (
                                                <span className="text-xs text-gray-400">بدون مدیر</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ServerManagerManagement;