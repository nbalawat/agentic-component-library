import { useState, useRef, useEffect } from 'react';
import { ChevronDown, X, Search, Check } from 'lucide-react';

export interface MultiSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: React.ReactNode;
}

interface MultiSelectProps {
  options: MultiSelectOption[];
  value?: (string | number)[];
  onChange?: (values: (string | number)[], selectedOptions: MultiSelectOption[]) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  searchable?: boolean;
  disabled?: boolean;
  maxSelected?: number;
  maxHeight?: number;
  showSelectAll?: boolean;
  className?: string;
}

export function MultiSelect({
  options = [],
  value = [],
  onChange,
  placeholder = 'Select options...',
  label,
  error,
  hint,
  size = 'md',
  searchable = true,
  disabled = false,
  maxSelected,
  maxHeight = 200,
  showSelectAll = true,
  className = ''
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'min-h-8 px-3 py-1 text-sm',
    md: 'min-h-10 px-4 py-2 text-sm',
    lg: 'min-h-12 px-4 py-3 text-base'
  };

  const selectedOptions = options.filter(opt => value.includes(opt.value));
  const filteredOptions = searchable && searchQuery
    ? options.filter(opt => 
        opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opt.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : options;

  const allSelected = filteredOptions.length > 0 && filteredOptions.every(opt => value.includes(opt.value) || opt.disabled);
  const someSelected = filteredOptions.some(opt => value.includes(opt.value));

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleOption = (option: MultiSelectOption) => {
    if (option.disabled || disabled) return;

    const isSelected = value.includes(option.value);
    let newValues: (string | number)[];

    if (isSelected) {
      newValues = value.filter(v => v !== option.value);
    } else {
      if (maxSelected && value.length >= maxSelected) return;
      newValues = [...value, option.value];
    }

    const newSelectedOptions = options.filter(opt => newValues.includes(opt.value));
    onChange?.(newValues, newSelectedOptions);
  };

  const handleSelectAll = () => {
    if (disabled) return;

    if (allSelected) {
      // Deselect all from filtered options
      const newValues = value.filter(v => !filteredOptions.some(opt => opt.value === v));
      const newSelectedOptions = options.filter(opt => newValues.includes(opt.value));
      onChange?.(newValues, newSelectedOptions);
    } else {
      // Select all from filtered options (respecting maxSelected)
      const availableOptions = filteredOptions.filter(opt => !opt.disabled);
      let newValues = [...value];
      
      for (const option of availableOptions) {
        if (!newValues.includes(option.value)) {
          if (!maxSelected || newValues.length < maxSelected) {
            newValues.push(option.value);
          }
        }
      }
      
      const newSelectedOptions = options.filter(opt => newValues.includes(opt.value));
      onChange?.(newValues, newSelectedOptions);
    }
  };

  const handleRemoveTag = (optionValue: string | number) => {
    const newValues = value.filter(v => v !== optionValue);
    const newSelectedOptions = options.filter(opt => newValues.includes(opt.value));
    onChange?.(newValues, newSelectedOptions);
  };

  const getButtonClasses = () => {
    let classes = `w-full flex items-start justify-between rounded-md border border-gray-300 bg-white transition-colors cursor-pointer ${sizeClasses[size]}`;
    
    if (error) {
      classes += ' border-red-500 focus:ring-red-500 focus:border-red-500';
    } else if (isOpen) {
      classes += ' ring-2 ring-blue-500 border-blue-500';
    } else {
      classes += ' focus:ring-2 focus:ring-blue-500 focus:border-blue-500';
    }
    
    if (disabled) {
      classes += ' opacity-50 cursor-not-allowed';
    }
    
    return classes;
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
          tabIndex={disabled ? -1 : 0}
        >
          <div className="flex-1 min-w-0">
            {selectedOptions.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {selectedOptions.map(option => (
                  <span
                    key={option.value}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                  >
                    {option.icon && <span className="w-3 h-3">{option.icon}</span>}
                    {option.label}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveTag(option.value);
                      }}
                      className="ml-1 hover:bg-blue-200 rounded-full p-0.5"
                      disabled={disabled}
                    >
                      <X className="w-2 h-2" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-500">{placeholder}</span>
            )}
          </div>
          
          <div className="flex items-center ml-2 flex-shrink-0">
            {maxSelected && (
              <span className="text-xs text-gray-500 mr-2">
                {value.length}/{maxSelected}
              </span>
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
              className="max-h-60 overflow-auto py-1"
              style={{ maxHeight: `${maxHeight}px` }}
            >
              {showSelectAll && filteredOptions.length > 1 && (
                <div
                  className="px-3 py-2 cursor-pointer hover:bg-gray-50 flex items-center border-b"
                  onClick={handleSelectAll}
                >
                  <div className={`w-4 h-4 border rounded mr-3 flex items-center justify-center ${
                    allSelected ? 'bg-blue-600 border-blue-600' : 
                    someSelected ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                  }`}>
                    {allSelected && <Check className="w-3 h-3 text-white" />}
                    {someSelected && !allSelected && (
                      <div className="w-2 h-2 bg-white rounded-sm" />
                    )}
                  </div>
                  <span className="font-medium text-gray-900">
                    {allSelected ? 'Deselect All' : 'Select All'}
                  </span>
                  <span className="ml-auto text-sm text-gray-500">
                    ({filteredOptions.filter(opt => !opt.disabled).length})
                  </span>
                </div>
              )}
              
              {filteredOptions.map(option => {
                const isSelected = value.includes(option.value);
                const isDisabled = option.disabled || (maxSelected && !isSelected && value.length >= maxSelected);
                
                return (
                  <div
                    key={option.value}
                    className={`px-3 py-2 cursor-pointer flex items-center ${
                      isDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleToggleOption(option)}
                  >
                    <div className={`w-4 h-4 border rounded mr-3 flex items-center justify-center ${
                      isSelected ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
                    }`}>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                    
                    <div className="flex items-center space-x-3 flex-1">
                      {option.icon && <div className="flex-shrink-0">{option.icon}</div>}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900">{option.label}</div>
                        {option.description && (
                          <div className="text-xs text-gray-500 truncate">{option.description}</div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              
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
        <p className="text-sm text-red-600">{error}</p>
      )}
      
      {hint && !error && (
        <p className="text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
}