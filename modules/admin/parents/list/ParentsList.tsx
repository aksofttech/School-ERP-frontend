import { useState, useEffect, useCallback } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import {
    Users,
    Search,
    Plus,
    MoreVertical,
    Mail,
    Phone,
    Link as LinkIcon,
    UserCircle2,
    Trash2,
    Edit2,
    ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { useParents } from '@/hooks/useParents';
import Skeleton from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import ResponsiveDataView from '@/components/ui/ResponsiveTable';
import Button from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from '@/components/ui/DropdownMenu';

export default function ParentsList() {
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearch = useDebounce(searchTerm, 400);
    const { parents, loading, pagination, params, setParams, deleteParent } = useParents({
        page: 1,
        limit: 10,
        search: ''
    });

    useEffect(() => {
        setParams(prev => (prev.search === debouncedSearch ? prev : { ...prev, search: debouncedSearch, page: 1 }));
    }, [debouncedSearch, setParams]);

    const handleSearch = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        setParams(prev => ({ ...prev, search: searchTerm, page: 1 }));
    }, [searchTerm, setParams]);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight mb-2">Guardian Directory</h1>
                    <p className="text-sm font-medium text-slate-500 italic">Manage custodial identities and guardian-student relationships.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/admin/parents/add">
                        <Button className="bg-primary hover:bg-primary/90 text-white rounded-2xl px-6 py-6 h-auto font-black text-xs uppercase tracking-widest gap-2 shadow-xl shadow-primary/20">
                            <Plus size={18} />
                            Register Guardian
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
                <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50 dark:bg-slate-900/50">
                    <form onSubmit={handleSearch} className="relative group max-w-md w-full">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                        <input
                            type="text"
                            placeholder="Query Guardian Name or Contact..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white dark:bg-slate-800 border-none rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-slate-900 dark:text-white outline-none ring-1 ring-slate-200 dark:ring-slate-700 focus:ring-2 focus:ring-primary transition-all shadow-sm"
                        />
                    </form>

                    <div className="flex items-center gap-4">
                        <Badge variant="outline" className="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border-2">
                            REGISTRY TOTAL: {pagination.total}
                        </Badge>
                    </div>
                </div>

                <ResponsiveDataView
                    items={parents}
                    isLoading={loading}
                    className="p-4 md:p-0"
                    emptyTitle="Koi guardian record nahi mila"
                    renderMobileCard={(parent) => (
                        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5 shadow-sm">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="text-sm font-black text-slate-900 dark:text-white">
                                        {parent.firstName} {parent.lastName}
                                    </p>
                                    <p className="text-[11px] text-slate-500">{parent.phone || parent.email}</p>
                                </div>
                                <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 bg-emerald-500/5 font-black text-[9px] uppercase rounded-lg">
                                    VERIFIED
                                </Badge>
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                <div className="flex flex-wrap gap-1.5">
                                    {parent.students && parent.students.length > 0 ? (
                                        parent.students.map((s) => (
                                            <Badge key={s.id} variant="secondary" className="px-2 py-0.5 rounded-lg text-[9px] font-black uppercase">
                                                {s.firstName}
                                            </Badge>
                                        ))
                                    ) : (
                                        <span className="text-[10px] font-bold text-slate-400">No linked student</span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link href={`/admin/parents/edit/${parent.id}`} className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
                                        Edit
                                    </Link>
                                    <button onClick={() => deleteParent(parent.id)} className="px-3 py-1 rounded-lg bg-rose-500/10 text-rose-600 text-xs font-bold">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                >
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800">
                                <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Guardian Identity</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact Protocols</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Linked Nodes (Students)</th>
                                <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Sync Status</th>
                                <th className="px-8 py-6 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i}>
                                        <td className="px-8 py-6"><Skeleton className="h-10 w-48 rounded-xl" /></td>
                                        <td className="px-8 py-6"><Skeleton className="h-6 w-32 rounded-lg" /></td>
                                        <td className="px-8 py-6"><Skeleton className="h-6 w-24 rounded-lg" /></td>
                                        <td className="px-8 py-6"><Skeleton className="h-6 w-20 rounded-lg" /></td>
                                        <td className="px-8 py-6"><Skeleton className="size-8 ml-auto rounded-lg" /></td>
                                    </tr>
                                ))
                            ) : parents.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-8">
                                        <EmptyState
                                            variant="students"
                                            title="Koi guardian record nahi mila"
                                            message="Search criteria badal kar dubara koshish karein."
                                        />
                                    </td>
                                </tr>
                            ) : (
                                parents.map((parent) => (
                                    <tr key={parent.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="size-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                                    <UserCircle2 size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">{parent.firstName} {parent.lastName}</p>
                                                    <p className="text-[10px] font-medium text-slate-500 italic font-mono uppercase">REF: {parent.id.substring(0, 8)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <Mail size={12} className="text-primary" />
                                                    {parent.email}
                                                </div>
                                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                    <Phone size={12} className="text-indigo-500" />
                                                    {parent.phone || 'NO_PHON'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-wrap gap-2">
                                                {parent.students && parent.students.length > 0 ? (
                                                    parent.students.map((s) => (
                                                        <Badge key={s.id} variant="secondary" className="px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest">
                                                            {s.firstName}
                                                        </Badge>
                                                    ))
                                                ) : (
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">UNLINKED</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <Badge variant="outline" className="border-emerald-500/20 text-emerald-500 bg-emerald-500/5 font-black text-[9px] uppercase tracking-widest rounded-lg">
                                                VERIFIED
                                            </Badge>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label="Guardian actions"
                                                        className="size-10 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/80 text-slate-500 hover:text-slate-900 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800 hover:shadow-sm transition-all"
                                                    >
                                                        <MoreVertical size={18} />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl">
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/parents/edit/${parent.id}`} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer">
                                                            <Edit2 size={16} className="text-primary" />
                                                            <span className="text-xs font-black uppercase tracking-widest">Configure Identity</span>
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/admin/parents/link/${parent.id}`} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer">
                                                            <LinkIcon size={16} className="text-indigo-500" />
                                                            <span className="text-xs font-black uppercase tracking-widest">Link Student Node</span>
                                                        </Link>
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator className="my-2" />
                                                    <DropdownMenuItem
                                                        onClick={() => deleteParent(parent.id)}
                                                        className="flex items-center gap-3 p-3 rounded-xl cursor-pointer text-rose-500 focus:text-rose-600 focus:bg-rose-50"
                                                    >
                                                        <Trash2 size={16} />
                                                        <span className="text-xs font-black uppercase tracking-widest">Terminate Registry</span>
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </ResponsiveDataView>
            </div>
        </div>
    );
}
