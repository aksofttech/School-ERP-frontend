import { useState, useMemo, useCallback } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import {
    Users,
    Search,
    Shield,
    MoreVertical,
    UserPlus
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ResponsiveDataView from '@/components/ui/ResponsiveTable';
import { useConfirm } from '@/contexts/ConfirmContext';
import { toast } from 'react-hot-toast';

export default function UserDirectory() {
    const confirm = useConfirm();
    const [users, setUsers] = useState([
        { id: 1, name: 'Alice Admin', email: 'alice@springfield.edu', role: 'SCHOOL_ADMIN', school: 'Springfield High', status: 'ACTIVE' },
        { id: 2, name: 'Bob Principal', email: 'bob@riverdale.edu', role: 'SCHOOL_ADMIN', school: 'Riverdale Academy', status: 'ACTIVE' },
        { id: 3, name: 'Charlie Teacher', email: 'charlie@springfield.edu', role: 'TEACHER', school: 'Springfield High', status: 'LOCKED' },
        { id: 4, name: 'Diana Parent', email: 'diana@gmail.com', role: 'PARENT', school: 'Springfield High', status: 'ACTIVE' },
        { id: 5, name: 'Eve Student', email: 'eve@riverdale.edu', role: 'STUDENT', school: 'Riverdale Academy', status: 'ACTIVE' },
    ]);
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 350);

    const handleAddUser = useCallback(() => {
        toast('Opening Global User Provisioning...', { icon: '👤' });
        // Should open a modal
    }, []);

    const handleDeleteUser = useCallback(async (id: number) => {
        const confirmed = await confirm({
            title: 'Kya aap sure hain?',
            message: 'Kya aap is user ka global access revoke karna chahte hain?',
            confirmLabel: 'Haan, Revoke Karein',
            cancelLabel: 'Cancel',
            variant: 'danger',
        });
        if (confirmed) {
            toast.success('User access revoked.');
            setUsers(prev => prev.filter(u => u.id !== id));
        }
    }, [confirm]);

    const filteredUsers = useMemo(() => {
        const query = debouncedSearchTerm.trim().toLowerCase();
        if (!query) return users;
        return users.filter(u =>
            u.name.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query) ||
            u.school.toLowerCase().includes(query)
        );
    }, [users, debouncedSearchTerm]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest border-2 mb-2 text-indigo-500 border-indigo-200 bg-indigo-50">
                        USER: GLOBAL LIST
                    </Badge>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">
                        User Directory
                    </h1>
                    <p className="text-sm font-medium text-slate-500 italic">
                        Search and manage users across all tenants.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search user by email or ID..."
                            className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium focus:ring-indigo-500 focus:border-indigo-500 w-64"
                        />
                    </div>
                    <Button 
                        onClick={handleAddUser}
                        className="bg-indigo-600 text-white rounded-xl px-4 py-2 h-auto font-bold text-xs uppercase tracking-wide hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/30 gap-2">
                        <UserPlus size={16} />
                        Add Global User
                    </Button>
                </div>
            </div>

            {/* Users Table (Mobile Card View + Tablet Sticky Columns) */}
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xl">
                <ResponsiveDataView
                    items={filteredUsers}
                    className="p-4 md:p-0"
                    emptyTitle="Koi user nahi mila"
                    renderMobileCard={(user) => (
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-sm">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="font-bold text-sm text-slate-900 dark:text-white">{user.name}</p>
                                    <p className="text-xs text-slate-400">{user.email}</p>
                                </div>
                                <Badge className={`${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} border-none font-bold text-[9px]`}>
                                    {user.status}
                                </Badge>
                            </div>
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                                <span className="font-semibold text-slate-500">{user.school} • {user.role}</span>
                                <button
                                    onClick={() => handleDeleteUser(user.id)}
                                    className="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 font-bold"
                                >
                                    Revoke
                                </button>
                            </div>
                        </div>
                    )}
                >
                    <table className="w-full text-left">
                    <thead className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800">
                        <tr>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">User Profile</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Global Role</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Tenant</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Status</th>
                            <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {filteredUsers.map((user) => (
                            <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td className="px-8 py-4">
                                    <div className="flex items-center gap-4">
                                        <div className="size-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-bold">
                                            {user.name?.[0] || 'U'}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-slate-900 dark:text-white">{user.name}</p>
                                            <p className="text-xs text-slate-400">{user.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-4">
                                    <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-800/50">
                                        <Shield size={10} className="mr-1" />
                                        {user.role}
                                    </Badge>
                                </td>
                                <td className="px-8 py-4">
                                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{user.school}</span>
                                </td>
                                <td className="px-8 py-4">
                                    <Badge className={`${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'} border-none font-bold text-[9px]`}>
                                        {user.status}
                                    </Badge>
                                </td>
                                <td className="px-8 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="text-slate-400 hover:text-indigo-500"
                                            onClick={() => toast('Profile editor is currently under scheduled maintenance.', { icon: '⚙️' })}
                                        >
                                            <Shield size={16} />
                                        </Button>
                                        <Button 
                                            variant="ghost" 
                                            size="sm" 
                                            className="text-slate-400 hover:text-red-500"
                                            onClick={() => handleDeleteUser(user.id)}
                                        >
                                            <MoreVertical size={16} />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                </ResponsiveDataView>
            </div>
        </div>
    );
}
