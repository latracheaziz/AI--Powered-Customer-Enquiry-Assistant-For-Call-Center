/**
 * DataTable — sortable, searchable, paginated table component.
 *
 * Props:
 *   columns  — array of { key, label, width?, sortable?, render? }
 *   data     — array of row objects
 *   pageSize — rows per page (default 8)
 */
import { useState, useMemo } from 'react';
import './DataTable.css';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineChevronUp, HiOutlineChevronDown,
  HiOutlineChevronLeft, HiOutlineChevronRight,
} from 'react-icons/hi2';

export default function DataTable({ columns = [], data = [], pageSize = 8 }) {
  const [search,  setSearch]  = useState('');
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page,    setPage]    = useState(1);

  // Filter rows that match the search query across all columns
  const filtered = useMemo(() => {
    if (!search.trim()) return data;
    const q = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => String(row[col.key] ?? '').toLowerCase().includes(q))
    );
  }, [data, search, columns]);

  // Sort the filtered rows by the selected column
  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey] ?? '', bv = b[sortKey] ?? '';
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ?  1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  // Slice into the current page
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  // Build page number buttons with ellipsis gaps
  const pageButtons = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
    .reduce((acc, p, idx, arr) => {
      if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
      acc.push(p);
      return acc;
    }, []);

  return (
    <div className="data-table-wrapper">
      {/* Search toolbar */}
      <div className="data-table-toolbar">
        <div className="data-table-search">
          <HiOutlineMagnifyingGlass className="dt-search-icon" />
          <input type="text" placeholder="Search..." value={search} onChange={handleSearch} />
        </div>
        <span className="data-table-count">
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Scrollable table */}
      <div className="data-table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={col.sortable !== false ? 'sortable' : ''}
                  style={{ width: col.width }}
                >
                  <span className="th-inner">
                    {col.label}
                    {col.sortable !== false && (
                      <span className="sort-icons">
                        <HiOutlineChevronUp   className={sortKey === col.key && sortDir === 'asc'  ? 'active' : ''} />
                        <HiOutlineChevronDown className={sortKey === col.key && sortDir === 'desc' ? 'active' : ''} />
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={columns.length} className="dt-empty">No records found</td></tr>
            ) : (
              paginated.map((row, i) => (
                <tr key={row.id ?? i} style={{ animationDelay: `${i * 30}ms` }}>
                  {columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row[col.key], row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      <div className="data-table-footer">
        <span className="dt-page-info">Page {page} of {totalPages}</span>
        <div className="dt-pagination">
          <button className="dt-page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <HiOutlineChevronLeft />
          </button>
          {pageButtons.map((item, idx) =>
            item === '...' ? (
              <span key={`ellipsis-${idx}`} className="dt-ellipsis">…</span>
            ) : (
              <button
                key={item}
                className={`dt-page-btn ${page === item ? 'active' : ''}`}
                onClick={() => setPage(item)}
              >
                {item}
              </button>
            )
          )}
          <button className="dt-page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            <HiOutlineChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
