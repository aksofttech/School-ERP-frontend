import React, { ReactNode, memo, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { VirtualizedListProps, VirtualizedTableProps } from './VirtualizedTable';

const VirtualizedTable = dynamic(
    () => import('./VirtualizedTable').then((mod) => mod.VirtualizedTable),
    {
        ssr: false,
        loading: () => (
            <div className="border border-slate-200 rounded-lg bg-white p-6 space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full bg-slate-100" />
                ))}
            </div>
        ),
    }
) as <T>(props: VirtualizedTableProps<T>) => JSX.Element;

const VirtualizedList = dynamic(
    () => import('./VirtualizedTable').then((mod) => mod.VirtualizedList),
    {
        ssr: false,
        loading: () => (
            <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-32 w-full rounded-2xl bg-slate-100" />
                ))}
            </div>
        ),
    }
) as <T>(props: VirtualizedListProps<T>) => JSX.Element;

export interface Column<T> {
    header: string;
    accessor: keyof T | ((item: T) => ReactNode);
    className?: string;
    width?: string;
    mobileLabel?: string;
    hideOnMobile?: boolean;
}

interface DataTableProps<T> {
    data: T[];
    columns: Column<T>[];
    isLoading?: boolean;
    onRowClick?: (item: T) => void;
    emptyMessage?: string;
    pagination?: {
        total: number;
        page: number;
        limit: number;
        onPageChange: (page: number) => void;
    };
    className?: string;
    virtualize?: boolean;
    virtualRowHeight?: number;
    virtualHeight?: number;
    keyExtractor?: (item: T, index: number) => string | number;
}

function renderCellValue<T>(column: Column<T>, item: T): ReactNode {
    return typeof column.accessor === 'function'
        ? column.accessor(item)
        : (item[column.accessor] as ReactNode);
}

function DataTableInner<T>({
    data,
    columns,
    isLoading,
    onRowClick,
    emptyMessage = 'No data found.',
    pagination,
    className = '',
    virtualize,
    virtualRowHeight = 76,
    virtualHeight = 560,
    keyExtractor,
}: DataTableProps<T>) {
    const shouldVirtualize = Boolean(virtualize || data.length >= 50);
    const primaryColumn = columns[0];
    const actionsColumn = columns.length > 1 ? columns[columns.length - 1] : null;
    const detailColumns = useMemo(
        () =>
            columns
                .slice(1, columns.length > 1 ? -1 : undefined)
                .filter((col) => !col.hideOnMobile),
        [columns]
    );

    const totalPages = useMemo(() => {
        if (!pagination) return 1;
        return Math.max(1, Math.ceil(pagination.total / pagination.limit));
    }, [pagination]);

    const visiblePages = useMemo(() => {
        if (!pagination) return [];
        const count = Math.min(5, totalPages);
        const start = Math.max(1, Math.min(pagination.page - 2, totalPages - count + 1));
        return Array.from({ length: count }, (_, i) => start + i);
    }, [pagination, totalPages]);

    const handlePrev = useCallback(() => {
        if (pagination && pagination.page > 1) {
            pagination.onPageChange(pagination.page - 1);
        }
    }, [pagination]);

    const handleNext = useCallback(() => {
        if (pagination && pagination.page < totalPages) {
            pagination.onPageChange(pagination.page + 1);
        }
    }, [pagination, totalPages]);

    const renderMobileCard = useCallback(
        (item: T, index: number) => (
            <div
                key={keyExtractor ? keyExtractor(item, index) : ((item as any).id ?? index)}
                onClick={() => onRowClick?.(item)}
                className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3 ${
                    onRowClick ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
                }`}
            >
                {primaryColumn && (
                    <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <div className="min-w-0 flex-1 font-semibold text-slate-900 dark:text-white">
                            {renderCellValue(primaryColumn, item)}
                        </div>
                    </div>
                )}

                {detailColumns.length > 0 && (
                    <div className="space-y-2">
                        {detailColumns.slice(0, 4).map((col, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
                                    {col.mobileLabel || col.header}
                                </span>
                                <div className="text-right font-semibold text-slate-700 dark:text-slate-200 truncate">
                                    {renderCellValue(col, item)}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {actionsColumn && (
                    <div
                        className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {renderCellValue(actionsColumn, item)}
                    </div>
                )}
            </div>
        ),
        [primaryColumn, detailColumns, actionsColumn, onRowClick, keyExtractor]
    );

    return (
        <div className={`flex flex-col ${className}`}>
            {/* Mobile (< 768px): Card View */}
            <div className="md:hidden">
                {isLoading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-36 w-full rounded-2xl bg-slate-100" />
                        ))}
                    </div>
                ) : data.length === 0 ? (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-4">
                        <EmptyState
                            variant="search"
                            title={emptyMessage}
                            message="Filter badal kar ya naya record add karke dubara dekhein."
                            className="py-6"
                        />
                    </div>
                ) : shouldVirtualize ? (
                    <VirtualizedList
                        items={data}
                        itemHeight={176}
                        height={virtualHeight}
                        renderItem={(item, idx) => renderMobileCard(item, idx)}
                        keyExtractor={keyExtractor}
                    />
                ) : (
                    <div className="space-y-3">
                        {data.map((item, idx) => renderMobileCard(item, idx))}
                    </div>
                )}
            </div>

            {/* Tablet (768px-1024px horizontal scroll + sticky first & last columns) & Desktop */}
            <div className="hidden md:block">
                {!isLoading && data.length > 0 && shouldVirtualize ? (
                    <VirtualizedTable
                        data={data}
                        columns={columns}
                        rowHeight={virtualRowHeight}
                        height={virtualHeight}
                        onRowClick={onRowClick}
                        keyExtractor={keyExtractor}
                    />
                ) : (
                    <div className="erp-tablet-sticky overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-sm">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
                                    {columns.map((column, i) => (
                                        <th
                                            key={i}
                                            className={`px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap ${column.className || ''}`}
                                            style={{ width: column.width }}
                                        >
                                            {column.header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                                {isLoading ? (
                                    Array.from({ length: 5 }).map((_, i) => (
                                        <tr key={i}>
                                            {columns.map((_, j) => (
                                                <td key={j} className="px-6 py-4">
                                                    <Skeleton className="h-4 w-full bg-slate-100" />
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                ) : data.length === 0 ? (
                                    <tr>
                                        <td colSpan={columns.length} className="px-6 py-4">
                                            <EmptyState
                                                variant="search"
                                                title={emptyMessage}
                                                message="Filter badal kar ya naya record add karke dubara dekhein."
                                                className="py-8"
                                            />
                                        </td>
                                    </tr>
                                ) : (
                                    data.map((item, i) => (
                                        <tr
                                            key={keyExtractor ? keyExtractor(item, i) : ((item as any).id ?? i)}
                                            onClick={() => onRowClick?.(item)}
                                            className={`
                                                group transition-colors duration-150
                                                ${onRowClick
                                                    ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                                                }
                                            `}
                                        >
                                            {columns.map((column, j) => (
                                                <td key={j} className={`px-6 py-4 text-sm text-slate-700 dark:text-slate-300 ${column.className || ''}`}>
                                                    {renderCellValue(column, item)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {pagination && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 px-1">
                    <p className="text-xs text-slate-500">
                        Showing <span className="font-medium text-slate-900">{pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1}</span> to <span className="font-medium text-slate-900">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of <span className="font-medium text-slate-900">{pagination.total}</span>
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handlePrev}
                            disabled={pagination.page === 1 || isLoading}
                            className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <div className="flex items-center gap-1">
                            {visiblePages.map((pageNum) => (
                                <button
                                    key={pageNum}
                                    onClick={() => pagination.onPageChange(pageNum)}
                                    className={`
                                        h-8 w-8 rounded-md text-xs font-medium transition-colors
                                        ${pagination.page === pageNum
                                            ? 'bg-blue-600 text-white border border-blue-600'
                                            : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-50'
                                        }
                                    `}
                                >
                                    {pageNum}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={handleNext}
                            disabled={pagination.page >= totalPages || isLoading}
                            className="p-1.5 rounded-md border border-slate-300 bg-white text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

const DataTable = memo(DataTableInner) as typeof DataTableInner;
export default DataTable;
