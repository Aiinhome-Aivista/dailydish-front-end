import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage?: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  itemsPerPage = 12,
  onPageChange,
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startItem = (safePage - 1) * itemsPerPage + 1;
  const endItem = Math.min(safePage * itemsPerPage, totalItems);

  const goTo = (page: number) => {
    if (page < 1 || page > totalPages || page === safePage) return;
    onPageChange(page);
  };

  // Build compact page number list (with ellipsis when > 7 pages)
  const getPages = (): Array<number | '...'> => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | '...'> = [1];
    if (safePage > 3) pages.push('...');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let p = start; p <= end; p++) pages.push(p);
    if (safePage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="max-w-7xl mt-8 pt-4 pb-6 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#E85D04]/15">
      <p className="text-xs font-semibold text-[#6B5344]">
        Showing <span className="text-[#231915] font-bold">{startItem}–{endItem}</span> of{' '}
        <span className="text-[#231915] font-bold">{totalItems}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => goTo(safePage - 1)}
          disabled={safePage === 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFF0E5] text-[#9C6644] border border-[#E85D04]/20 hover:bg-[#FFE4D1] hover:text-[#E85D04] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={14} />
          <span>Prev</span>
        </button>

        {getPages().map((p, idx) =>
          p === '...' ? (
            <span key={`ellipsis-${idx}`} className="px-2 text-xs font-bold text-[#9C6644]">
              ...
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => goTo(p)}
              className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                p === safePage
                  ? 'bg-[#E85D04] text-white shadow-sm'
                  : 'bg-[#FFFBF5] text-[#6B5344] border border-[#E85D04]/20 hover:bg-[#FFF0E5] hover:text-[#E85D04]'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => goTo(safePage + 1)}
          disabled={safePage === totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFF0E5] text-[#9C6644] border border-[#E85D04]/20 hover:bg-[#FFE4D1] hover:text-[#E85D04] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <span>Next</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
