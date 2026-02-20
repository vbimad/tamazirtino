import { useState, useMemo, useCallback, useEffect } from 'react';
import { Search, ChevronUp, ChevronDown, ChevronsUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { useSettings } from '../../../contexts/SettingsContext';
import { sanitizeSearch } from '../../../lib/sanitize';

export interface Column<T> {
  key: string;
  header: string;
  accessor: (row: T) => string | number;
  render?: (value: string | number, row: T) => React.ReactNode;
  sortable?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  pageSize?: number;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  actions?: (row: T) => React.ReactNode;
  keyExtractor?: (row: T, index: number) => string | number;
}

type SortDirection = 'asc' | 'desc' | null;

export default function DataTable<T>({
  data,
  columns,
  loading = false,
  searchable = false,
  searchPlaceholder,
  pageSize = 10,
  onRowClick,
  emptyMessage,
  actions,
  keyExtractor,
}: DataTableProps<T>) {
  const { t, dir } = useSettings();
  const isRTL = dir === 'rtl';

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const resolvedSearchPlaceholder = searchPlaceholder ?? t('Search...', 'بحث...', 'Rechercher...');
  const resolvedEmptyMessage = emptyMessage ?? t('No data found', 'لا توجد بيانات', 'Aucune donnée trouvée');

  // Filter data by search query
  const filteredData = useMemo(() => {
    if (!debouncedQuery.trim()) return data;
    const query = sanitizeSearch(debouncedQuery).toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const val = col.accessor(row);
        if (val == null) return false;
        return String(val).toLowerCase().includes(query);
      })
    );
  }, [data, debouncedQuery, columns]);

  // Sort filtered data
  const sortedData = useMemo(() => {
    if (!sortKey || !sortDir) return filteredData;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = col.accessor(a);
      const bVal = col.accessor(b);
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;

      let cmp: number;
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return sortDir === 'desc' ? -cmp : cmp;
    });
  }, [filteredData, sortKey, sortDir, columns]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = sortedData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        if (sortDir === 'asc') setSortDir('desc');
        else if (sortDir === 'desc') {
          setSortKey(null);
          setSortDir(null);
        }
      } else {
        setSortKey(key);
        setSortDir('asc');
      }
      setCurrentPage(1);
    },
    [sortKey, sortDir]
  );

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  // Generate page numbers for pagination
  const getPageNumbers = (): (number | '...')[] => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push('...');
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  // Loading skeleton
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden">
        {searchable && (
          <div className="p-5 border-b border-slate-100">
            <div className="h-11 bg-slate-100 rounded-xl animate-pulse w-80" />
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200/60 bg-slate-50/80">
                {columns.map((col) => (
                  <th key={col.key} className="px-5 py-4 text-start">
                    <div className="h-3 bg-slate-200 rounded-full animate-pulse w-20" />
                  </th>
                ))}
                {actions && (
                  <th className="px-5 py-4">
                    <div className="h-3 bg-slate-200 rounded-full animate-pulse w-16" />
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-100/80">
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4">
                      <div className="h-4 bg-slate-100 rounded-lg animate-pulse w-full max-w-[200px]" />
                    </td>
                  ))}
                  {actions && (
                    <td className="px-5 py-4">
                      <div className="h-4 bg-slate-100 rounded-lg animate-pulse w-20" />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div dir={dir} className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden">
      {/* Search bar */}
      {searchable && (
        <div className="p-5 border-b border-slate-100">
          <div className="relative w-full max-w-sm">
            <Search
              size={16}
              className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                isRTL ? 'right-3.5' : 'left-3.5'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={resolvedSearchPlaceholder}
              className={`w-full py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF5533]/20 focus:border-[#FF5533]/40 transition-all placeholder:text-slate-400 ${
                isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'
              }`}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200/60 bg-slate-50/80">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-3.5 text-start text-[11px] font-semibold text-slate-400 uppercase tracking-wider ${col.className || ''} ${
                    col.sortable !== false ? 'cursor-pointer select-none hover:text-slate-600' : ''
                  }`}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1.5">
                    <span>{col.header}</span>
                    {col.sortable !== false && (
                      <span className="text-slate-300">
                        {sortKey === col.key ? (
                          sortDir === 'asc' ? (
                            <ChevronUp size={14} />
                          ) : (
                            <ChevronDown size={14} />
                          )
                        ) : (
                          <ChevronsUpDown size={14} />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {actions && (
                <th className="px-5 py-3.5 text-end text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  {t('Actions', 'إجراءات', 'Actions')}
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100/80">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="px-5 py-16 text-center"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                      <Inbox size={24} className="text-slate-400" />
                    </div>
                    <p className="text-sm text-slate-500 font-medium">{resolvedEmptyMessage}</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr
                  key={keyExtractor ? keyExtractor(row, rowIndex) : rowIndex}
                  onClick={() => onRowClick?.(row)}
                  className={`
                    transition-colors
                    ${onRowClick ? 'cursor-pointer hover:bg-[#FF5533]/[0.03]' : 'hover:bg-[#FF5533]/[0.02]'}
                  `}
                >
                  {columns.map((col) => {
                    const value = col.accessor(row);
                    return (
                      <td key={col.key} className={`px-5 py-3.5 text-slate-700 ${col.className || ''}`}>
                        {col.render ? col.render(value, row) : value}
                      </td>
                    );
                  })}
                  {actions && (
                    <td className="px-5 py-3.5 text-end">
                      <div className={`flex items-center gap-1 ${isRTL ? 'justify-start' : 'justify-end'}`}>
                        {actions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {sortedData.length > pageSize && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-slate-100 bg-slate-50/30">
          <p className="text-xs text-slate-500">
            {t(
              `Showing ${(safePage - 1) * pageSize + 1} to ${Math.min(safePage * pageSize, sortedData.length)} of ${sortedData.length} results`,
              `عرض ${(safePage - 1) * pageSize + 1} إلى ${Math.min(safePage * pageSize, sortedData.length)} من ${sortedData.length} نتيجة`,
              `Affichage de ${(safePage - 1) * pageSize + 1} à ${Math.min(safePage * pageSize, sortedData.length)} sur ${sortedData.length} résultats`
            )}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isRTL ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
            {getPageNumbers().map((page, i) =>
              page === '...' ? (
                <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-xs text-slate-400">
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`
                    w-9 h-9 rounded-lg text-xs font-semibold transition-all
                    ${
                      safePage === page
                        ? 'bg-[#FF5533] text-white shadow-sm shadow-[#FF5533]/25'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                    }
                  `}
                >
                  {page}
                </button>
              )
            )}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {isRTL ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
