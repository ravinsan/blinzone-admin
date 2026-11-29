import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  from?: number | null;
  to?: number | null;
  perPage?: number;
  itemName?: string;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  className?: string;
  showJump?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  from,
  to,
  perPage = 10,
  itemName = "items",
  onPageChange,
  disabled = false,
  className = "",
  showJump = true,
}) => {
  const [jumpInput, setJumpInput] = useState("");

  const safeCurrentPage = Math.max(1, Math.min(currentPage, Math.max(1, totalPages)));

  // Calculate start/end record
  const calculatedFrom =
    from !== undefined && from !== null
      ? from
      : totalItems === 0
      ? 0
      : (safeCurrentPage - 1) * perPage + 1;

  const calculatedTo =
    to !== undefined && to !== null
      ? to
      : totalItems !== undefined
      ? Math.min(safeCurrentPage * perPage, totalItems)
      : safeCurrentPage * perPage;

  // Handle jump to page
  const handleJumpSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const pageNum = parseInt(jumpInput, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setJumpInput("");
    }
  };

  // Generate page numbers with ellipses for any number of pages (e.g. 100 pages)
  const getPageItems = (): (number | { type: "ellipsis"; jumpTo: number })[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (safeCurrentPage <= 4) {
      return [
        1,
        2,
        3,
        4,
        5,
        { type: "ellipsis", jumpTo: Math.min(totalPages, safeCurrentPage + 5) },
        totalPages,
      ];
    }

    if (safeCurrentPage >= totalPages - 3) {
      return [
        1,
        { type: "ellipsis", jumpTo: Math.max(1, safeCurrentPage - 5) },
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }

    return [
      1,
      { type: "ellipsis", jumpTo: Math.max(1, safeCurrentPage - 5) },
      safeCurrentPage - 1,
      safeCurrentPage,
      safeCurrentPage + 1,
      { type: "ellipsis", jumpTo: Math.min(totalPages, safeCurrentPage + 5) },
      totalPages,
    ];
  };

  const pageItems = getPageItems();

  return (
    <div
      className={`flex flex-col gap-4 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      {/* Information text */}
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">{calculatedFrom}</span>{" "}
        to <span className="font-semibold text-slate-700">{calculatedTo}</span>
        {totalItems !== undefined && (
          <>
            {" "}
            of{" "}
            <span className="font-semibold text-slate-700">
              {totalItems}
            </span>{" "}
            {itemName}
          </>
        )}
      </p>

      {/* Controls Container */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Quick Jump for large page counts (e.g. 100 pages) */}
        {showJump && totalPages > 7 && (
          <form
            onSubmit={handleJumpSubmit}
            className="flex items-center gap-1.5 text-xs text-slate-500"
          >
            <span>Go to:</span>
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={String(safeCurrentPage)}
              className="h-8 w-14 rounded-lg border border-slate-200 bg-white px-1.5 text-center text-xs text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              disabled={disabled || !jumpInput}
              title="Jump to page"
              className="inline-flex h-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              Go
            </button>
          </form>
        )}

        {/* Page Navigation Controls */}
        {totalPages > 1 && (
          <div className="flex items-center gap-1">
            {/* First Page Button (<<) */}
            {totalPages > 5 && (
              <button
                type="button"
                disabled={disabled || safeCurrentPage <= 1}
                onClick={() => onPageChange(1)}
                title="First Page"
                aria-label="First Page"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <ChevronsLeft className="h-4 w-4" />
              </button>
            )}

            {/* Previous Page Button (<) */}
            <button
              type="button"
              disabled={disabled || safeCurrentPage <= 1}
              onClick={() => onPageChange(safeCurrentPage - 1)}
              title="Previous Page"
              aria-label="Previous Page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {/* Page Buttons & Clickable Ellipses */}
            {pageItems.map((item, idx) => {
              if (typeof item === "object") {
                return (
                  <button
                    type="button"
                    key={`ellipsis-${idx}`}
                    onClick={() => onPageChange(item.jumpTo)}
                    title={`Jump to page ${item.jumpTo}`}
                    className="inline-flex h-9 w-8 items-center justify-center rounded-lg text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-blue-600 cursor-pointer"
                  >
                    ...
                  </button>
                );
              }

              const isActive = item === safeCurrentPage;
              return (
                <button
                  type="button"
                  key={item}
                  disabled={disabled}
                  onClick={() => onPageChange(item)}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm font-semibold"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 hover:text-blue-600 disabled:hover:bg-transparent"
                  }`}
                >
                  {item}
                </button>
              );
            })}

            {/* Next Page Button (>) */}
            <button
              type="button"
              disabled={disabled || safeCurrentPage >= totalPages}
              onClick={() => onPageChange(safeCurrentPage + 1)}
              title="Next Page"
              aria-label="Next Page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Last Page Button (>>) */}
            {totalPages > 5 && (
              <button
                type="button"
                disabled={disabled || safeCurrentPage >= totalPages}
                onClick={() => onPageChange(totalPages)}
                title="Last Page"
                aria-label="Last Page"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <ChevronsRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Pagination;
