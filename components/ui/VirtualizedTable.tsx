import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';
import type { Column } from './DataTable';

export interface VirtualizedTableProps<T> {
  data: T[];
  columns: Column<T>[];
  rowHeight?: number;
  height?: number;
  onRowClick?: (item: T) => void;
  keyExtractor?: (item: T, index: number) => string | number;
  overscanCount?: number;
}

interface RowData<T> {
  items: T[];
  columns: Column<T>[];
  gridTemplateColumns: string;
  minGridWidth: number;
  onRowClick?: (item: T) => void;
}

function getStickyCellClasses(colIdx: number, totalCols: number, isHeader = false): string {
  const bg = isHeader
    ? 'bg-slate-50 dark:bg-slate-800'
    : 'bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800';
  if (colIdx === 0) {
    return `md:sticky md:left-0 lg:static ${isHeader ? 'md:z-30' : 'md:z-20'} ${bg} md:shadow-[4px_0_10px_-4px_rgba(15,23,42,0.14)] lg:shadow-none`;
  }
  if (totalCols > 1 && colIdx === totalCols - 1) {
    return `md:sticky md:right-0 lg:static ${isHeader ? 'md:z-30' : 'md:z-20'} ${bg} md:shadow-[-4px_0_10px_-4px_rgba(15,23,42,0.14)] lg:shadow-none`;
  }
  return '';
}

function VirtualTableRowInner<T>({ index, style, data }: ListChildComponentProps<RowData<T>>) {
  const { items, columns, gridTemplateColumns, minGridWidth, onRowClick } = data;
  const item = items[index];
  if (!item) return null;

  return (
    <div
      style={{
        ...style,
        width: '100%',
        minWidth: `${minGridWidth}px`,
        display: 'grid',
        gridTemplateColumns,
      }}
      onClick={() => onRowClick?.(item)}
      className={`group items-center border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
        onRowClick ? 'cursor-pointer' : ''
      }`}
    >
      {columns.map((column, colIdx) => (
        <div
          key={colIdx}
          className={`px-6 py-3 text-sm text-slate-700 dark:text-slate-300 truncate ${getStickyCellClasses(
            colIdx,
            columns.length,
            false,
          )} ${column.className || ''}`}
        >
          {typeof column.accessor === 'function'
            ? column.accessor(item)
            : (item[column.accessor] as React.ReactNode)}
        </div>
      ))}
    </div>
  );
}

const VirtualTableRow = memo(VirtualTableRowInner) as typeof VirtualTableRowInner;

/**
 * Virtualized DataTable powered by react-window FixedSizeList.
 * Supports Sticky First & Last columns on Tablet (768px-1024px).
 */
export function VirtualizedTable<T>({
  data,
  columns,
  rowHeight = 76,
  height = 560,
  onRowClick,
  keyExtractor,
  overscanCount = 8,
}: VirtualizedTableProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headerScrollRef = useRef<HTMLDivElement | null>(null);
  const outerListRef = useRef<HTMLDivElement | null>(null);
  const [listWidth, setListWidth] = useState<number>(960);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setListWidth(el.clientWidth);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const outer = outerListRef.current;
    const header = headerScrollRef.current;
    if (!outer || !header) return;

    const handleScroll = () => {
      header.scrollLeft = outer.scrollLeft;
    };

    outer.addEventListener('scroll', handleScroll, { passive: true });
    return () => outer.removeEventListener('scroll', handleScroll);
  }, [listWidth, data.length]);

  const minGridWidth = useMemo(() => Math.max(760, columns.length * 165), [columns.length]);

  const gridTemplateColumns = useMemo(
    () =>
      columns
        .map((c) => c.width || 'minmax(150px, 1fr)')
        .join(' '),
    [columns]
  );

  const itemData = useMemo<RowData<T>>(
    () => ({
      items: data,
      columns,
      gridTemplateColumns,
      minGridWidth,
      onRowClick,
    }),
    [data, columns, gridTemplateColumns, minGridWidth, onRowClick]
  );

  const itemKey = useCallback(
    (index: number, rowData: RowData<T>) => {
      const item = rowData.items[index];
      if (!item) return index;
      if (keyExtractor) return keyExtractor(item, index);
      return (item as any).id ?? index;
    },
    [keyExtractor]
  );

  const effectiveHeight = Math.min(height, Math.max(rowHeight, data.length * rowHeight));

  return (
    <div
      ref={containerRef}
      className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      {/* Synced Sticky Header */}
      <div ref={headerScrollRef} className="overflow-x-hidden">
        <div
          style={{ display: 'grid', gridTemplateColumns, minWidth: `${minGridWidth}px` }}
          className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800"
        >
          {columns.map((column, i) => (
            <div
              key={i}
              className={`px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider ${getStickyCellClasses(
                i,
                columns.length,
                true,
              )} ${column.className || ''}`}
            >
              {column.header}
            </div>
          ))}
        </div>
      </div>

      {/* Virtualized Rows with Tablet Horizontal Scroll */}
      <FixedSizeList
        outerRef={outerListRef}
        height={effectiveHeight}
        itemCount={data.length}
        itemSize={rowHeight}
        width={listWidth}
        itemData={itemData}
        itemKey={itemKey}
        overscanCount={overscanCount}
      >
        {VirtualTableRow}
      </FixedSizeList>
    </div>
  );
}

export interface VirtualizedListProps<T> {
  items: T[];
  itemHeight?: number;
  height?: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  keyExtractor?: (item: T, index: number) => string | number;
  overscanCount?: number;
  className?: string;
}

interface ListRowData<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
}

function VirtualListRowInner<T>({ index, style, data }: ListChildComponentProps<ListRowData<T>>) {
  const item = data.items[index];
  if (!item) return null;
  return (
    <div style={style} className="pb-2">
      {data.renderItem(item, index)}
    </div>
  );
}

const VirtualListRow = memo(VirtualListRowInner) as typeof VirtualListRowInner;

/**
 * Generic virtualized vertical list for custom card/row layouts with 1000+ items.
 */
export function VirtualizedList<T>({
  items,
  itemHeight = 84,
  height = 560,
  renderItem,
  keyExtractor,
  overscanCount = 6,
  className = '',
}: VirtualizedListProps<T>) {
  const effectiveHeight = Math.min(height, Math.max(itemHeight, items.length * itemHeight));

  const itemData = useMemo<ListRowData<T>>(
    () => ({
      items,
      renderItem,
    }),
    [items, renderItem]
  );

  const itemKey = useCallback(
    (index: number, data: ListRowData<T>) => {
      const item = data.items[index];
      if (!item) return index;
      if (keyExtractor) return keyExtractor(item, index);
      return (item as any).id ?? index;
    },
    [keyExtractor]
  );

  return (
    <div className={className}>
      <FixedSizeList
        height={effectiveHeight}
        itemCount={items.length}
        itemSize={itemHeight}
        width="100%"
        itemData={itemData}
        itemKey={itemKey}
        overscanCount={overscanCount}
      >
        {VirtualListRow}
      </FixedSizeList>
    </div>
  );
}

export default VirtualizedTable;
