/**
 * Table Component
 * Reusable table component with Mobile Card View (<768px) and
 * Tablet Sticky First/Last Columns (768px-1024px).
 */

import EmptyState from './EmptyState';

export interface TableColumn<T = any> {
  key: string;
  label: string;
  render?: (item: T) => React.ReactNode;
  className?: string;
  hideOnMobile?: boolean;
}

interface TableProps<T = any> {
  columns: TableColumn<T>[];
  data: T[];
  emptyMessage?: string;
  className?: string;
  onRowClick?: (item: T) => void;
}

export default function Table<T extends Record<string, any>>({
  columns,
  data,
  emptyMessage = 'No data available',
  className = '',
  onRowClick,
}: TableProps<T>) {
  const firstCol = columns[0];
  const lastCol = columns.length > 1 ? columns[columns.length - 1] : null;
  const middleCols = columns.slice(1, columns.length > 1 ? -1 : undefined).filter((c) => !c.hideOnMobile);

  return (
    <div className={className}>
      {/* Mobile (<768px): Card View */}
      <div className="md:hidden space-y-3">
        {data.length === 0 ? (
          <EmptyState
            variant="generic"
            title={emptyMessage}
            message="Is section mein abhi koi entries nahi hain."
            className="py-8"
          />
        ) : (
          data.map((item, index) => (
            <div
              key={(item as any).id ?? index}
              onClick={() => onRowClick?.(item)}
              className={`rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3 ${
                onRowClick ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
              }`}
            >
              {firstCol && (
                <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="min-w-0 flex-1 font-bold text-sm text-slate-900 dark:text-white">
                    {firstCol.render ? firstCol.render(item) : item[firstCol.key]}
                  </div>
                </div>
              )}

              {middleCols.length > 0 && (
                <div className="grid grid-cols-1 gap-2 text-xs">
                  {middleCols.slice(0, 4).map((col) => (
                    <div key={col.key} className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px] shrink-0">
                        {col.label}
                      </span>
                      <div className="text-right font-semibold text-slate-700 dark:text-slate-200 truncate">
                        {col.render ? col.render(item) : item[col.key]}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {lastCol && (
                <div
                  className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {lastCol.render ? lastCol.render(item) : item[lastCol.key]}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Tablet (Sticky 1st & Last columns) & Desktop Table */}
      <div className="hidden md:block table-container erp-tablet-sticky overflow-x-auto">
        <table className="min-w-full">
          <thead className="table-header">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap ${column.className || ''}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-card divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-4">
                  <EmptyState
                    variant="generic"
                    title={emptyMessage}
                    message="Is section mein abhi koi entries nahi hain."
                    className="py-8"
                  />
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr
                  key={(item as any).id ?? index}
                  onClick={() => onRowClick?.(item)}
                  className={`table-row ${onRowClick ? 'cursor-pointer' : ''}`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-6 py-4 whitespace-nowrap text-sm text-foreground ${column.className || ''}`}
                    >
                      {column.render ? column.render(item) : item[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
