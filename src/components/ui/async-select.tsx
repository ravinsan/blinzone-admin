import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Loader2, Search, X } from "lucide-react";

export interface AsyncOption {
  value: string | number;
  label: string;
  subLabel?: string;
  data?: any;
}

export interface AsyncSelectProps {
  value?: string | number | null;
  onChange: (value: string, option?: AsyncOption | null) => void;
  loadOptions: (
    search: string,
    page: number
  ) => Promise<{ options: AsyncOption[]; hasMore: boolean }>;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  prefixIcon?: React.ReactNode;
  isClearable?: boolean;
  className?: string;
  triggerClassName?: string;
  allOptionLabel?: string; // Optional "All" choice at top (e.g. "All Countries")
  initialSelectedOption?: AsyncOption | null;
}

export const AsyncSelect: React.FC<AsyncSelectProps> = ({
  value,
  onChange,
  loadOptions,
  placeholder = "Select an option...",
  searchPlaceholder = "Type to search...",
  disabled = false,
  prefixIcon,
  isClearable = false,
  className = "",
  triggerClassName = "",
  allOptionLabel,
  initialSelectedOption = null,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [options, setOptions] = useState<AsyncOption[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedOption, setSelectedOption] = useState<AsyncOption | null>(
    initialSelectedOption
  );
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Stable reference to loadOptions to avoid re-triggering effects on parent re-renders
  const loadOptionsRef = useRef(loadOptions);
  useEffect(() => {
    loadOptionsRef.current = loadOptions;
  }, [loadOptions]);

  // Sync initialSelectedOption
  useEffect(() => {
    if (initialSelectedOption) {
      setSelectedOption(initialSelectedOption);
    }
  }, [initialSelectedOption]);

  // Keep selectedOption in sync if value matches one of the options
  useEffect(() => {
    if (value === "" || value === null || value === undefined) {
      setSelectedOption(null);
      return;
    }
    const found = options.find((opt) => String(opt.value) === String(value));
    if (found) {
      setSelectedOption(found);
    }
  }, [value, options]);

  // If value is provided on mount but selectedOption is not yet set and options are empty, load first page
  useEffect(() => {
    if (value && value !== "All" && !selectedOption && options.length === 0) {
      loadOptionsRef.current("", 1)
        .then((res) => {
          setOptions(res.options || []);
          setHasMore(Boolean(res.hasMore));
          const found = (res.options || []).find(
            (opt) => String(opt.value) === String(value)
          );
          if (found) {
            setSelectedOption(found);
          }
        })
        .catch((err) => console.error("AsyncSelect auto-resolve error:", err));
    }
  }, [value, selectedOption, options.length]);

  // Calculate dropdown position dynamically (for React Portal)
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const dropdownEstimatedHeight = 280;
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    // Flip upward if insufficient space below
    const openUpward = spaceBelow < dropdownEstimatedHeight && spaceAbove > spaceBelow;

    if (openUpward) {
      setMenuStyle({
        position: "fixed",
        bottom: `${Math.round(window.innerHeight - rect.top + 6)}px`,
        left: `${Math.round(rect.left)}px`,
        width: `${Math.round(rect.width)}px`,
        minWidth: "260px",
        zIndex: 99999,
      });
    } else {
      setMenuStyle({
        position: "fixed",
        top: `${Math.round(rect.bottom + 6)}px`,
        left: `${Math.round(rect.left)}px`,
        width: `${Math.round(rect.width)}px`,
        minWidth: "260px",
        zIndex: 99999,
      });
    }
  }, []);

  // Update position on window scroll / resize when dropdown is open
  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleWindowChange = (e: Event) => {
      // Don't reposition if scrolling inside the options list itself
      if (dropdownRef.current && dropdownRef.current.contains(e.target as Node)) {
        return;
      }
      updatePosition();
    };

    window.addEventListener("resize", handleWindowChange);
    window.addEventListener("scroll", handleWindowChange, true);

    return () => {
      window.removeEventListener("resize", handleWindowChange);
      window.removeEventListener("scroll", handleWindowChange, true);
    };
  }, [isOpen, updatePosition]);

  // Debounce search term (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch initial/first page on open or search change
  const fetchFirstPage = useCallback(
    async (query: string) => {
      setLoading(true);
      setPage(1);
      try {
        const result = await loadOptionsRef.current(query, 1);
        setOptions(result.options || []);
        setHasMore(Boolean(result.hasMore));

        // If an active value is set, try to match it
        if (value) {
          const match = (result.options || []).find(
            (opt) => String(opt.value) === String(value)
          );
          if (match) setSelectedOption(match);
        }
      } catch (err) {
        console.error("Failed to fetch options:", err);
        setOptions([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [value]
  );

  // Trigger search when debounced term changes or when dropdown opens
  useEffect(() => {
    if (isOpen) {
      fetchFirstPage(debouncedSearch);
    }
  }, [debouncedSearch, isOpen, fetchFirstPage]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchTerm("");
      setDebouncedSearch("");
    }
  }, [isOpen]);

  // Close when clicking outside both trigger and portal dropdown
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Infinite Scroll Handler (load next page)
  const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isBottom =
      target.scrollHeight - target.scrollTop <= target.clientHeight + 35;

    if (isBottom && hasMore && !loading && !loadingMore) {
      setLoadingMore(true);
      const nextPage = page + 1;
      try {
        const result = await loadOptionsRef.current(debouncedSearch, nextPage);
        setOptions((prev) => {
          const existingKeys = new Set(prev.map((o) => String(o.value)));
          const uniqueNew = (result.options || []).filter(
            (o) => !existingKeys.has(String(o.value))
          );
          return [...prev, ...uniqueNew];
        });
        setPage(nextPage);
        setHasMore(Boolean(result.hasMore));
      } catch (err) {
        console.error("Failed to load more options:", err);
      } finally {
        setLoadingMore(false);
      }
    }
  };

  // Option selection
  const handleSelectOption = (option: AsyncOption | null) => {
    setSelectedOption(option);
    onChange(option ? String(option.value) : "", option);
    setIsOpen(false);
  };

  // Clear value
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedOption(null);
    onChange("", null);
  };

  const displayText = selectedOption
    ? selectedOption.label
    : allOptionLabel && (!value || value === "All")
    ? allOptionLabel
    : placeholder;

  const isSelected = (val: string | number) =>
    String(val) === String(value);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!isOpen) updatePosition();
          setIsOpen((prev) => !prev);
        }}
        className={`flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 text-left text-sm transition outline-none hover:border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 cursor-pointer ${
          isOpen ? "border-blue-400 ring-2 ring-blue-100" : ""
        } ${triggerClassName}`}
      >
        <div className="flex items-center gap-2 overflow-hidden pr-2">
          {prefixIcon && (
            <span className="flex-shrink-0 text-slate-400">{prefixIcon}</span>
          )}
          <span
            className={`truncate font-medium ${
              selectedOption || (allOptionLabel && (!value || value === "All"))
                ? "text-slate-800"
                : "text-slate-400"
            }`}
          >
            {displayText}
          </span>
          {selectedOption?.subLabel && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
              {selectedOption.subLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 flex-shrink-0 text-slate-400">
          {isClearable && (selectedOption || value) && (
            <span
              onClick={handleClear}
              role="button"
              tabIndex={0}
              title="Clear selection"
              className="rounded p-1 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-blue-600" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu rendered via Portal into document.body to avoid clipping by overflow-hidden */}
      {isOpen &&
        createPortal(
          <div
            ref={dropdownRef}
            style={menuStyle}
            className="rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-100"
          >
            {/* Search Header with Debounce */}
            <div className="p-2 border-b border-slate-100">
              <div className="relative">
                {loading ? (
                  <Loader2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-blue-600" />
                ) : (
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                )}
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {/* Top Search Loading Bar */}
              {loading && (
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-blue-50">
                  <div className="h-full w-full bg-gradient-to-r from-blue-600 via-emerald-500 to-blue-600 animate-pulse rounded-full" />
                </div>
              )}
            </div>

            {/* Options List with Infinite Scroll */}
            <div
              ref={listRef}
              onScroll={handleScroll}
              className="max-h-60 overflow-y-auto p-1.5 scrollbar-thin scrollbar-thumb-slate-200"
            >
              {/* Optional "All" item */}
              {allOptionLabel && (
                <button
                  type="button"
                  onClick={() => handleSelectOption(null)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition cursor-pointer ${
                    !value || value === "All"
                      ? "bg-blue-50 text-blue-600 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{allOptionLabel}</span>
                  {(!value || value === "All") && (
                    <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                  )}
                </button>
              )}

              {/* Initial Loading Spinner */}
              {loading ? (
                <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>Searching...</span>
                </div>
              ) : options.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No results found
                </div>
              ) : (
                options.map((option) => {
                  const active = isSelected(option.value);
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectOption(option)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition cursor-pointer ${
                        active
                          ? "bg-blue-50 text-blue-600 font-semibold"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <span className="truncate">{option.label}</span>
                        {option.subLabel && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500">
                            {option.subLabel}
                          </span>
                        )}
                      </div>
                      {active && (
                        <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      )}
                    </button>
                  );
                })
              )}

              {/* Infinite Scroll Bottom Loading Bar */}
              {loadingMore && (
                <div className="sticky bottom-0 -mx-1.5 -mb-1.5 mt-1 border-t border-slate-100 bg-white/95 px-3 py-2 shadow-sm backdrop-blur">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                      <span>Loading more data from API...</span>
                    </div>
                    <span className="text-[10px] font-semibold text-blue-600">
                      Page {page + 1}
                    </span>
                  </div>
                  {/* Animated loading progress bar */}
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full w-full bg-gradient-to-r from-blue-600 via-emerald-500 to-blue-600 animate-pulse rounded-full" />
                  </div>
                </div>
              )}

              {!loadingMore && !hasMore && options.length > 8 && (
                <div className="py-2 text-center text-[10px] font-medium text-slate-400">
                  All {options.length} options loaded
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default AsyncSelect;
