import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search, AlertCircle, X } from 'lucide-react';

export interface Option {
  value: string | number;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: React.ReactNode;
  group?: string;
}

interface SelectInputProps {
  options: Option[];
  value?: string | number;
  onChange?: (value: string | number, option: Option) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  maxHeight?: number;
  groupBy?: string;
  renderOption?: (option: Option) => React.ReactNode;
  className?: string;
}

export function SelectInput({
  options = [],
  value,
  onChange,
  placeholder = 'Select an option...',
  label,
  error,
  hint,
  size = 'md',
  variant = 'default',
  searchable = false,
  clearable = false,
  disabled = false,
  loading = false,
  maxHeight = 200,
  groupBy,
  renderOption,
  className = ''
}: SelectInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-4 text-base'
  };

  const variantClasses = {
    default: 'border border-gray-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
    filled: 'border-0 bg-gray-100 focus:ring-2 focus:ring-blue-500 focus:bg-white',
    outlined: 'border-2 border-gray-300 bg-transparent focus:border-blue-500'
  };

  const selectedOption = options.find(opt => opt.value === value);
  
  const filteredOptions = searchable && searchQuery
    ? options.filter(opt => 
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;

  const groupedOptions = groupBy
    ? filteredOptions.reduce((groups: Record<string, Option[]>, option) => {
        const group = (option as any)[groupBy] || 'Other';
        if (!groups[group]) groups[group] = [];
        groups[group].push(option);
        return groups;
      }, {})
    : { '': filteredOptions };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option: Option) => {
    if (option.disabled) return;
    
    onChange?.(option.value, option);
    setIsOpen(false);
    setSearchQuery('');
    setHighlightedIndex(-1);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.('', {} as Option);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        if (isOpen && highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          handleSelect(filteredOptions[highlightedIndex]);
        } else {
          setIsOpen(!isOpen);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSearchQuery('');
        setHighlightedIndex(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) {
          setIsOpen(true);
        } else {
          setHighlightedIndex(prev => 
            prev < filteredOptions.length - 1 ? prev + 1 : 0
          );
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (isOpen) {
          setHighlightedIndex(prev => 
            prev > 0 ? prev - 1 : filteredOptions.length - 1
          );
        }
        break;
    }
  };

  const getButtonClasses = () => {
    let classes = `w-full flex items-center justify-between rounded-md transition-colors cursor-pointer ${sizeClasses[size]} ${variantClasses[variant]}`;
    
    if (error) {
      classes += ' border-red-500 focus:ring-red-500 focus:border-red-500';
    }
    
    if (disabled) {
      classes += ' opacity-50 cursor-not-allowed';
    }
    
    if (isOpen) {
      classes += ' ring-2 ring-blue-500 border-blue-500';
    }
    
    return classes;
  };

  const renderOptionContent = (option: Option) => {
    if (renderOption) {
      return renderOption(option);
    }

    return (
      <div className="flex items-center space-x-3">
        {option.icon && <div className="flex-shrink-0">{option.icon}</div>}
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900">{option.label}</div>
          {option.description && (
            <div className="text-xs text-gray-500 truncate">{option.description}</div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      
      <div ref={containerRef} className="relative">
        <div
          className={getButtonClasses()}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          tabIndex={disabled ? -1 : 0}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
        >
          <div className="flex items-center flex-1 min-w-0">
            {selectedOption ? (
              renderOptionContent(selectedOption)
            ) : (
              <span className="text-gray-500">{placeholder}</span>
            )}
          </div>
          
          <div className="flex items-center space-x-1">
            {loading && (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
            )}
            
            {clearable && selectedOption && !loading && (
              <button
                type="button"
                onClick={handleClear}
                className="text-gray-400 hover:text-gray-600 focus:outline-none p-1 rounded"
              >
                <X className="w-3 h-3" />
              </button>
            )}
            
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </div>
        </div>

        {isOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
            {searchable && (
              <div className="p-2 border-b">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search options..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                </div>
              </div>
            )}
            
            <div
              ref={optionsRef}
              className="max-h-60 overflow-auto py-1"
              style={{ maxHeight: `${maxHeight}px` }}
              role="listbox"
            >
              {Object.entries(groupedOptions).map(([groupName, groupOptions]) => (
                <div key={groupName}>
                  {groupName && groupBy && (
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase bg-gray-50">
                      {groupName}
                    </div>
                  )}
                  
                  {groupOptions.map((option, index) => {
                    const globalIndex = filteredOptions.indexOf(option);
                    const isHighlighted = highlightedIndex === globalIndex;
                    const isSelected = option.value === value;
                    
                    return (
                      <div
                        key={option.value}
                        className={`px-3 py-2 cursor-pointer flex items-center justify-between ${
                          isHighlighted ? 'bg-blue-50' : ''
                        } ${
                          isSelected ? 'bg-blue-100 text-blue-900' : 'text-gray-900'
                        } ${
                          option.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => handleSelect(option)}
                        role="option"
                        aria-selected={isSelected}
                      >
                        {renderOptionContent(option)}
                        {isSelected && <Check className="w-4 h-4 text-blue-600" />}
                      </div>
                    );
                  })}
                </div>
              ))}
              
              {filteredOptions.length === 0 && (
                <div className="px-3 py-6 text-center text-gray-500">
                  {searchQuery ? 'No options match your search' : 'No options available'}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}
      
      {hint && !error && (
        <p className="text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
}