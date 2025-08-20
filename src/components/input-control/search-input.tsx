import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, X, Filter, Clock, TrendingUp, AlertCircle, Loader2 } from 'lucide-react';

export interface SearchSuggestion {
  id: string;
  text: string;
  category?: string;
  count?: number;
  icon?: React.ReactNode;
  meta?: string;
}

export interface SearchFilter {
  key: string;
  label: string;
  options: { value: string; label: string; count?: number }[];
  type: 'select' | 'multiselect' | 'range';
}

interface SearchInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onSearch?: (query: string, filters?: Record<string, any>) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  showClearButton?: boolean;
  debounceMs?: number;
  className?: string;
  // Enhanced search features
  suggestions?: SearchSuggestion[];
  recentSearches?: string[];
  popularSearches?: string[];
  filters?: SearchFilter[];
  showFilters?: boolean;
  maxSuggestions?: number;
  onSuggestionSelect?: (suggestion: SearchSuggestion) => void;
  onRecentSelect?: (search: string) => void;
  // AI Agent specific props
  aiSuggestions?: string[];
  smartComplete?: boolean;
  contextualSuggestions?: SearchSuggestion[];
  searchAnalytics?: {
    totalResults?: number;
    searchTime?: number;
    suggestions?: number;
  };
}

export function SearchInput({
  value = '',
  onChange,
  onSearch,
  placeholder = 'Search...',
  label,
  error,
  hint,
  size = 'md',
  disabled = false,
  loading = false,
  showClearButton = true,
  debounceMs = 300,
  className = '',
  suggestions = [],
  recentSearches = [],
  popularSearches = [],
  filters = [],
  showFilters = false,
  maxSuggestions = 8,
  onSuggestionSelect,
  onRecentSelect,
  aiSuggestions = [],
  smartComplete = false,
  contextualSuggestions = [],
  searchAnalytics
}: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, any>>({});
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-4 text-base'
  };

  // Debounced search
  useEffect(() => {
    if (!value.trim()) return;

    const timer = setTimeout(() => {
      if (onSearch) {
        onSearch(value, activeFilters);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [value, activeFilters, onSearch, debounceMs]);

  // Combine all suggestions
  const allSuggestions = [
    ...aiSuggestions.map((text, index) => ({
      id: `ai-${index}`,
      text,
      category: 'AI Suggested',
      icon: <TrendingUp className="w-4 h-4 text-blue-500" />
    })),
    ...contextualSuggestions,
    ...suggestions.filter(s => 
      s.text.toLowerCase().includes(value.toLowerCase())
    ),
    ...recentSearches
      .filter(search => 
        search.toLowerCase().includes(value.toLowerCase()) && 
        search !== value
      )
      .map((text, index) => ({
        id: `recent-${index}`,
        text,
        category: 'Recent',
        icon: <Clock className="w-4 h-4 text-gray-400" />
      })),
    ...popularSearches
      .filter(search => 
        search.toLowerCase().includes(value.toLowerCase()) && 
        search !== value &&
        !recentSearches.includes(search)
      )
      .map((text, index) => ({
        id: `popular-${index}`,
        text,
        category: 'Popular',
        icon: <TrendingUp className="w-4 h-4 text-green-500" />
      }))
  ].slice(0, maxSuggestions);

  const groupedSuggestions = allSuggestions.reduce((groups: Record<string, SearchSuggestion[]>, suggestion) => {
    const category = suggestion.category || 'Suggestions';
    if (!groups[category]) groups[category] = [];
    groups[category].push(suggestion);
    return groups;
  }, {});

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setShowFilterPanel(false);
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange?.(newValue);
    setShowSuggestions(true);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || allSuggestions.length === 0) {
      if (e.key === 'Enter') {
        handleSearch();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < allSuggestions.length) {
          selectSuggestion(allSuggestions[highlightedIndex]);
        } else {
          handleSearch();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setHighlightedIndex(-1);
        break;
    }
  };

  const handleSearch = () => {
    if (value.trim() && onSearch) {
      onSearch(value.trim(), activeFilters);
    }
    setShowSuggestions(false);
    setHighlightedIndex(-1);
  };

  const selectSuggestion = (suggestion: SearchSuggestion) => {
    onChange?.(suggestion.text);
    onSuggestionSelect?.(suggestion);
    
    if (suggestion.category === 'Recent') {
      onRecentSelect?.(suggestion.text);
    }
    
    setShowSuggestions(false);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const clearSearch = () => {
    onChange?.('');
    inputRef.current?.focus();
  };

  const toggleFilter = (filterKey: string, optionValue: string) => {
    setActiveFilters(prev => {
      const filter = filters.find(f => f.key === filterKey);
      if (!filter) return prev;

      if (filter.type === 'multiselect') {
        const currentValues = prev[filterKey] || [];
        const newValues = currentValues.includes(optionValue)
          ? currentValues.filter((v: string) => v !== optionValue)
          : [...currentValues, optionValue];
        
        return { ...prev, [filterKey]: newValues };
      } else {
        return { ...prev, [filterKey]: optionValue };
      }
    });
  };

  const clearFilters = () => {
    setActiveFilters({});
  };

  const activeFilterCount = Object.values(activeFilters).filter(v => 
    Array.isArray(v) ? v.length > 0 : v
  ).length;

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {loading ? (
            <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
          ) : (
            <Search className="w-4 h-4 text-gray-400" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true);
            setShowSuggestions(true);
          }}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled || loading}
          className={`
            w-full pl-10 border rounded-md transition-colors
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            ${sizeClasses[size]}
            ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}
            ${disabled ? 'bg-gray-50 cursor-not-allowed opacity-50' : 'bg-white'}
            ${showClearButton && value ? 'pr-20' : filters.length > 0 ? 'pr-12' : 'pr-4'}
          `}
        />

        <div className="absolute inset-y-0 right-0 flex items-center">
          {showClearButton && value && (
            <button
              type="button"
              onClick={clearSearch}
              disabled={disabled}
              className="p-1 mr-1 text-gray-400 hover:text-gray-600 rounded disabled:opacity-50"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {filters.length > 0 && (
            <button
              type="button"
              onClick={() => setShowFilterPanel(!showFilterPanel)}
              disabled={disabled}
              className={`
                p-1 mr-2 rounded transition-colors disabled:opacity-50
                ${activeFilterCount > 0 
                  ? 'text-blue-500 bg-blue-50' 
                  : 'text-gray-400 hover:text-gray-600'
                }
              `}
              title="Filters"
            >
              <Filter className="w-4 h-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Search Analytics */}
      {searchAnalytics && (
        <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
          {searchAnalytics.totalResults !== undefined && (
            <span>{searchAnalytics.totalResults.toLocaleString()} results</span>
          )}
          {searchAnalytics.searchTime !== undefined && (
            <span>{searchAnalytics.searchTime}ms</span>
          )}
          {searchAnalytics.suggestions !== undefined && (
            <span>{searchAnalytics.suggestions} suggestions</span>
          )}
        </div>
      )}

      {/* Suggestions Dropdown */}
      {showSuggestions && (isFocused || showSuggestions) && allSuggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-64 overflow-y-auto"
        >
          {Object.entries(groupedSuggestions).map(([category, categorySuggestions]) => (
            <div key={category}>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50 border-b">
                {category}
              </div>
              {categorySuggestions.map((suggestion, index) => {
                const globalIndex = allSuggestions.indexOf(suggestion);
                const isHighlighted = highlightedIndex === globalIndex;
                
                return (
                  <button
                    key={suggestion.id}
                    className={`
                      w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0
                      ${isHighlighted ? 'bg-blue-50 text-blue-900' : 'text-gray-900'}
                    `}
                    onClick={() => selectSuggestion(suggestion)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {suggestion.icon}
                        <span className="text-sm">{suggestion.text}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {suggestion.count && (
                          <span className="text-xs text-gray-400">
                            {suggestion.count.toLocaleString()}
                          </span>
                        )}
                        {suggestion.meta && (
                          <span className="text-xs text-gray-400">
                            {suggestion.meta}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* Filters Panel */}
      {showFilterPanel && filters.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-900">Filters</h3>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="space-y-4">
            {filters.map((filter) => (
              <div key={filter.key}>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  {filter.label}
                </label>
                <div className="flex flex-wrap gap-2">
                  {filter.options.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => toggleFilter(filter.key, option.value)}
                      className={`
                        px-3 py-1 text-sm rounded-full border transition-colors
                        ${(filter.type === 'multiselect' 
                          ? (activeFilters[filter.key] || []).includes(option.value)
                          : activeFilters[filter.key] === option.value)
                          ? 'bg-blue-100 border-blue-300 text-blue-800'
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      {option.label}
                      {option.count && (
                        <span className="ml-1 text-xs opacity-60">
                          ({option.count})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}

      {hint && !error && (
        <p className="mt-2 text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
}