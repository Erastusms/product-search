'use client';

import { useState, useRef, KeyboardEvent, ChangeEvent } from 'react';
import { Search, X, Loader2 } from 'lucide-react';

interface SearchBarProps {
  defaultValue?: string;
  loading?: boolean;
  onSearch: (query: string) => void;
  /** Compact mode: smaller bar used in the results header */
  compact?: boolean;
}

export default function SearchBar({
  defaultValue = '',
  loading = false,
  onSearch,
  compact = false,
}: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    setValue('');
    onSearch('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch(value.trim());
    }
    if (e.key === 'Escape') {
      handleClear();
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  return (
    <div
      className={`
        search-input flex items-center gap-2
        bg-white border border-google-border rounded-full
        transition-search hover:shadow-search-hover
        ${compact ? 'px-4 py-2 text-sm' : 'px-5 py-3 text-base'}
      `}
      style={{ boxShadow: '0 1px 6px rgba(32,33,36,.28)' }}
    >
      {/* Left icon */}
      <span className="flex-shrink-0 text-google-text-secondary">
        {loading ? (
          <Loader2
            size={compact ? 16 : 20}
            className="animate-spin text-google-blue"
          />
        ) : (
          <Search size={compact ? 16 : 20} />
        )}
      </span>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Cari produk..."
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className={`
          flex-1 outline-none bg-transparent text-google-text
          placeholder:text-google-text-secondary
          ${compact ? 'text-sm' : 'text-base'}
        `}
      />

      {/* Clear button */}
      {value && !loading && (
        <button
          onClick={handleClear}
          aria-label="Hapus pencarian"
          className="flex-shrink-0 text-google-text-secondary hover:text-google-text transition-colors p-0.5 rounded-full"
        >
          <X size={compact ? 14 : 18} />
        </button>
      )}

      {/* Divider + Search button */}
      {!compact && (
        <>
          <div className="w-px h-5 bg-google-border mx-1 flex-shrink-0" />
          <button
            onClick={() => onSearch(value.trim())}
            aria-label="Cari"
            className="flex-shrink-0 text-google-text-secondary hover:text-google-blue transition-colors"
          >
            <Search size={20} />
          </button>
        </>
      )}
    </div>
  );
}
