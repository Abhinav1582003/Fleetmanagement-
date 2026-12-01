import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function TablePagination({ page, pageSize, total, onPageChange, onPageSizeChange }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, total)

  return (
    <div className="table-pagination" aria-label="Table pagination">
      <span className="pagination-summary">Showing {firstItem}–{lastItem} of {total}</span>
      <div className="pagination-controls">
        <label className="pagination-page-size">Rows
          <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))} aria-label="Rows per page">
            {[10, 25, 50].map((size) => <option value={size} key={size}>{size}</option>)}
          </select>
        </label>
        <span className="pagination-page-count">Page {page} of {pageCount}</span>
        <button type="button" className="pagination-button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft size={15} />
        </button>
        <button type="button" className="pagination-button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount} aria-label="Next page">
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
