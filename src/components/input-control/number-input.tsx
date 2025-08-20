import { forwardRef, InputHTMLAttributes, useState } from 'react';
import { Plus, Minus, AlertCircle, Calculator } from 'lucide-react';

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'outlined';
  showControls?: boolean;
  precision?: number;
  format?: 'number' | 'currency' | 'percentage';
  currency?: string;
  allowNegative?: boolean;
  onIncrement?: () => void;
  onDecrement?: () => void;
  className?: string;
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(({
  label,
  error,
  hint,
  size = 'md',
  variant = 'default',
  showControls = true,
  precision = 0,
  format = 'number',
  currency = 'USD',
  allowNegative = true,
  onIncrement,
  onDecrement,
  className = '',
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled,
  placeholder,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);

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

  const getInputClasses = () => {
    let classes = `w-full rounded-md transition-colors ${sizeClasses[size]} ${variantClasses[variant]}`;
    
    if (error) {
      classes += ' border-red-500 focus:ring-red-500 focus:border-red-500';
    }
    
    if (disabled) {
      classes += ' opacity-50 cursor-not-allowed';
    }
    
    if (showControls) {
      classes += ' pr-16';
    }
    
    return classes;
  };

  const formatDisplayValue = (val: string | number) => {
    if (!val && val !== 0) return '';
    
    const numValue = typeof val === 'string' ? parseFloat(val) : val;
    if (isNaN(numValue)) return '';

    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currency,
          minimumFractionDigits: precision,
          maximumFractionDigits: precision,
        }).format(numValue);
      case 'percentage':
        return new Intl.NumberFormat('en-US', {
          style: 'percent',
          minimumFractionDigits: precision,
          maximumFractionDigits: precision,
        }).format(numValue / 100);
      default:
        return numValue.toFixed(precision);
    }
  };

  const handleIncrement = () => {
    if (disabled) return;
    
    if (onIncrement) {
      onIncrement();
    } else if (onChange) {
      const currentValue = typeof value === 'string' ? parseFloat(value) || 0 : (value as number) || 0;
      const newValue = currentValue + Number(step);
      
      if (max === undefined || newValue <= Number(max)) {
        onChange({ target: { value: newValue.toString() } } as any);
      }
    }
  };

  const handleDecrement = () => {
    if (disabled) return;
    
    if (onDecrement) {
      onDecrement();
    } else if (onChange) {
      const currentValue = typeof value === 'string' ? parseFloat(value) || 0 : (value as number) || 0;
      const newValue = currentValue - Number(step);
      
      if ((min === undefined || newValue >= Number(min)) && (allowNegative || newValue >= 0)) {
        onChange({ target: { value: newValue.toString() } } as any);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Allow empty input
    if (inputValue === '') {
      onChange?.(e);
      return;
    }
    
    // Basic number validation
    const numberRegex = allowNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/;
    if (numberRegex.test(inputValue)) {
      onChange?.(e);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleIncrement();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleDecrement();
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Calculator className="w-4 h-4 text-gray-400" />
        </div>
        
        <input
          ref={ref}
          type="text"
          value={isFocused ? String(value || '') : (value ? formatDisplayValue(value as string | number) : '')}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          className={`pl-10 ${getInputClasses()}`}
          {...props}
        />
        
        {showControls && (
          <div className="absolute inset-y-0 right-0 flex">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={disabled}
              className="flex items-center justify-center w-8 text-gray-400 hover:text-gray-600 focus:outline-none disabled:opacity-50"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleIncrement}
              disabled={disabled}
              className="flex items-center justify-center w-8 text-gray-400 hover:text-gray-600 focus:outline-none disabled:opacity-50"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <AlertCircle className="w-4 h-4 text-red-500" />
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
});