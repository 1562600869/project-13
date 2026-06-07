import React, { useState, useEffect, useCallback, useRef } from 'react';

// ---- Types ----

export interface Country {
  code: string;
  name: string;
  flag: string;
}

export interface CountrySelectorProps {
  /** Callback when a country is selected */
  onSelect?: (country: Country | null) => void;
  /** Placeholder text */
  placeholder?: string;
  /** API URL override (defaults to restcountries.com) */
  apiUrl?: string;
}

// ---- SVG Icons ----

const IconChevronDown = ({ flipped }: { flipped?: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    style={{
      transition: 'transform 0.2s',
      transform: flipped ? 'rotate(180deg)' : 'rotate(0deg)',
    }}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const IconSearch = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const IconClear = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconError = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <circle cx="12" cy="16" r="0.5" fill="currentColor" />
  </svg>
);

const IconEmpty = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M21 10H3M21 6H3M21 14H3M21 18H3" />
  </svg>
);

// ---- Styles ----

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    position: 'relative',
    width: 320,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: 14,
  },
  trigger: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #d0d5dd',
    borderRadius: 8,
    backgroundColor: '#fff',
    cursor: 'pointer',
    fontSize: 14,
    color: '#344054',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  },
  triggerOpen: {
    borderColor: '#4a90d9',
    boxShadow: '0 0 0 3px rgba(74, 144, 217, 0.15)',
  },
  triggerPlaceholder: {
    color: '#98a2b3',
  },
  triggerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    overflow: 'hidden',
  },
  triggerFlag: {
    fontSize: 18,
    lineHeight: 1,
    flexShrink: 0,
  },
  triggerName: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  triggerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
    marginLeft: 8,
  },
  clearButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 20,
    height: 20,
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    color: '#98a2b3',
    padding: 0,
    borderRadius: 4,
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 4px)',
    left: 0,
    width: '100%',
    backgroundColor: '#fff',
    border: '1px solid #e4e7ec',
    borderRadius: 8,
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
    zIndex: 100,
    overflow: 'hidden',
    boxSizing: 'border-box',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 12px',
    borderBottom: '1px solid #e4e7ec',
    color: '#98a2b3',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: 14,
    color: '#344054',
    backgroundColor: 'transparent',
  },
  list: {
    maxHeight: 240,
    overflowY: 'auto',
    padding: '4px 0',
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '8px 12px',
    cursor: 'pointer',
    transition: 'background-color 0.1s',
    fontSize: 14,
    color: '#344054',
  },
  optionHighlighted: {
    backgroundColor: '#f2f4f7',
  },
  optionSelected: {
    backgroundColor: '#eff8ff',
    fontWeight: 500,
  },
  optionFlag: {
    fontSize: 18,
    lineHeight: 1,
    flexShrink: 0,
  },
  optionName: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  // States
  stateContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px 12px',
    gap: 8,
    color: '#98a2b3',
    fontSize: 13,
  },
  errorColor: {
    color: '#d32f2f',
  },
  retryButton: {
    padding: '4px 14px',
    backgroundColor: '#4a90d9',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 500,
    marginTop: 4,
  },
  spinner: {
    width: 20,
    height: 20,
    border: '2px solid #e0e0e0',
    borderTopColor: '#4a90d9',
    borderRadius: '50%',
    animation: 'country-selector-spin 0.8s linear infinite',
  },
  triggerSpinner: {
    width: 16,
    height: 16,
    border: '2px solid #e0e0e0',
    borderTopColor: '#4a90d9',
    borderRadius: '50%',
    animation: 'country-selector-spin 0.8s linear infinite',
  },
};

// ---- Keyframe injection ----

const KEYFRAME_ID = 'country-selector-keyframes';

function ensureKeyframes() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(KEYFRAME_ID)) return;
  const style = document.createElement('style');
  style.id = KEYFRAME_ID;
  style.textContent = `
    @keyframes country-selector-spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

// ---- Default API URL ----

const DEFAULT_API_URL = 'https://restcountries.com/v3.1/all?fields=name,cca2,flag';

// ---- Component ----

export function CountrySelector({
  onSelect,
  placeholder = 'Select a country...',
  apiUrl = DEFAULT_API_URL,
}: CountrySelectorProps) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Country | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Fetch countries
  const fetchCountries = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const data = await response.json();
      const parsed: Country[] = data
        .map((item: { cca2: string; name: { common: string }; flag: string }) => ({
          code: item.cca2,
          name: item.name.common,
          flag: item.flag,
        }))
        .sort((a: Country, b: Country) => a.name.localeCompare(b.name));
      setCountries(parsed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load countries');
    } finally {
      setLoading(false);
    }
  }, [apiUrl]);

  useEffect(() => {
    ensureKeyframes();
    fetchCountries();
  }, [fetchCountries]);

  // Filtered list
  const filtered = countries.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  // Close on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch('');
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightedIndex < 0 || !listRef.current) return;
    const items = listRef.current.querySelectorAll('[data-option]');
    const item = items[highlightedIndex] as HTMLElement | undefined;
    item?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filtered.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filtered.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filtered.length) {
          handleSelect(filtered[highlightedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearch('');
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleSelect = (country: Country) => {
    setSelected(country);
    setIsOpen(false);
    setSearch('');
    setHighlightedIndex(-1);
    onSelect?.(country);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected(null);
    onSelect?.(null);
  };

  const toggleOpen = () => {
    if (loading) return;
    setIsOpen((prev) => !prev);
    if (isOpen) {
      setSearch('');
      setHighlightedIndex(-1);
    }
  };

  // Reset highlight when search changes
  useEffect(() => {
    setHighlightedIndex(-1);
  }, [search]);

  // ---- Render dropdown content ----

  const renderDropdownContent = () => {
    if (loading) {
      return (
        <div style={styles.stateContainer}>
          <div style={styles.spinner} />
          <span>Loading countries...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div style={{ ...styles.stateContainer, ...styles.errorColor }}>
          <IconError />
          <span>{error}</span>
          <button
            style={styles.retryButton}
            onClick={(e) => {
              e.stopPropagation();
              fetchCountries();
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#357abd';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#4a90d9';
            }}
          >
            Retry
          </button>
        </div>
      );
    }

    if (countries.length === 0) {
      return (
        <div style={styles.stateContainer}>
          <IconEmpty />
          <span>No countries available</span>
        </div>
      );
    }

    return (
      <>
        <div style={styles.searchBox}>
          <IconSearch />
          <input
            ref={searchInputRef}
            type="text"
            style={styles.searchInput}
            placeholder="Search countries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {search && (
            <button
              style={styles.clearButton}
              onClick={() => {
                setSearch('');
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <IconClear />
            </button>
          )}
        </div>
        <div style={styles.list} ref={listRef}>
          {filtered.length === 0 ? (
            <div style={styles.stateContainer}>
              <IconEmpty />
              <span>No countries match "{search}"</span>
            </div>
          ) : (
            filtered.map((country, index) => {
              const isSelected = selected?.code === country.code;
              const isHighlighted = index === highlightedIndex;
              return (
                <div
                  key={country.code}
                  data-option
                  style={{
                    ...styles.option,
                    ...(isHighlighted ? styles.optionHighlighted : {}),
                    ...(isSelected ? styles.optionSelected : {}),
                  }}
                  onClick={() => handleSelect(country)}
                  onMouseEnter={() => setHighlightedIndex(index)}
                >
                  <span style={styles.optionFlag}>{country.flag}</span>
                  <span style={styles.optionName}>{country.name}</span>
                </div>
              );
            })
          )}
        </div>
      </>
    );
  };

  // ---- Render ----

  return (
    <div ref={wrapperRef} style={styles.wrapper} onKeyDown={handleKeyDown}>
      {/* Trigger */}
      <div
        style={{
          ...styles.trigger,
          ...(isOpen ? styles.triggerOpen : {}),
        }}
        onClick={toggleOpen}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        tabIndex={0}
      >
        <div style={styles.triggerContent}>
          {loading ? (
            <>
              <div style={styles.triggerSpinner} />
              <span style={styles.triggerPlaceholder}>Loading...</span>
            </>
          ) : selected ? (
            <>
              <span style={styles.triggerFlag}>{selected.flag}</span>
              <span style={styles.triggerName}>{selected.name}</span>
            </>
          ) : (
            <span style={styles.triggerPlaceholder}>{placeholder}</span>
          )}
        </div>
        <div style={styles.triggerRight}>
          {selected && !loading && (
            <button
              style={styles.clearButton}
              onClick={handleClear}
              aria-label="Clear selection"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#667085';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#98a2b3';
              }}
            >
              <IconClear />
            </button>
          )}
          <IconChevronDown flipped={isOpen} />
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && <div style={styles.dropdown}>{renderDropdownContent()}</div>}
    </div>
  );
}

export default CountrySelector;
