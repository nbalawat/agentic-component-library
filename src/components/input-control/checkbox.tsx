import { forwardRef, InputHTMLAttributes } from 'react';
import { Check, Minus, AlertCircle } from 'lucide-react';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  description?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'danger';
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
  // AI Agent specific props
  aiSuggestion?: boolean | 'indeterminate';
  confidenceLevel?: number;
  onAISuggestionApply?: () => void;
  reasoning?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  description,
  error,
  hint,
  size = 'md',
  variant = 'default',
  indeterminate = false,
  disabled = false,
  checked = false,
  onChange,
  className = '',
  aiSuggestion,
  confidenceLevel,
  onAISuggestionApply,
  reasoning,
  ...props
}, ref) => {
  const sizeClasses = {
    sm: {
      checkbox: 'w-4 h-4',
      icon: 'w-3 h-3',
      text: 'text-sm'
    },
    md: {
      checkbox: 'w-5 h-5',
      icon: 'w-4 h-4',
      text: 'text-sm'
    },
    lg: {
      checkbox: 'w-6 h-6',
      icon: 'w-5 h-5',
      text: 'text-base'
    }
  };

  const variantClasses = {
    default: {
      checked: 'bg-blue-600 border-blue-600',
      unchecked: 'border-gray-300 bg-white',
      focus: 'focus:ring-blue-500'
    },
    success: {
      checked: 'bg-green-600 border-green-600',
      unchecked: 'border-gray-300 bg-white',
      focus: 'focus:ring-green-500'
    },
    warning: {
      checked: 'bg-yellow-500 border-yellow-500',
      unchecked: 'border-gray-300 bg-white',
      focus: 'focus:ring-yellow-500'
    },
    danger: {
      checked: 'bg-red-600 border-red-600',
      unchecked: 'border-gray-300 bg-white',
      focus: 'focus:ring-red-500'
    }
  };

  const isChecked = indeterminate ? false : checked;
  const showCheck = (checked && !indeterminate) || indeterminate;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    onChange?.(e);
  };

  const handleAISuggestion = () => {
    if (aiSuggestion === 'indeterminate') {
      // Handle indeterminate suggestion if needed
      return;
    }
    
    if (aiSuggestion !== undefined) {
      const event = {
        target: { checked: aiSuggestion }
      } as React.ChangeEvent<HTMLInputElement>;
      onChange?.(event);
      onAISuggestionApply?.();
    }
  };

  const getCheckboxClasses = () => {
    const baseClasses = `
      ${sizeClasses[size].checkbox}
      border-2 rounded cursor-pointer transition-colors duration-200 ease-in-out
      flex items-center justify-center
      ${variantClasses[variant].focus}
      focus:outline-none focus:ring-2 focus:ring-offset-2
    `;

    let stateClasses = '';
    if (showCheck) {
      stateClasses = variantClasses[variant].checked;
    } else {
      stateClasses = variantClasses[variant].unchecked;
    }

    if (disabled) {
      stateClasses += ' opacity-50 cursor-not-allowed';
    }

    if (error) {
      stateClasses += ' border-red-500 focus:ring-red-500';
    }

    return `${baseClasses} ${stateClasses}`;
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-start space-x-3">
        <div className="relative flex-shrink-0 pt-0.5">
          <input
            ref={ref}
            type="checkbox"
            checked={isChecked}
            onChange={handleChange}
            disabled={disabled}
            className="sr-only"
            {...props}
          />
          <div
            className={getCheckboxClasses()}
            onClick={() => !disabled && handleChange({ target: { checked: !checked } } as any)}
          >
            {indeterminate && (
              <Minus className={`${sizeClasses[size].icon} text-white`} />
            )}
            {checked && !indeterminate && (
              <Check className={`${sizeClasses[size].icon} text-white`} />
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          {label && (
            <label 
              className={`block font-medium cursor-pointer ${sizeClasses[size].text} ${
                disabled ? 'text-gray-400' : 'text-gray-700'
              }`}
              onClick={() => !disabled && handleChange({ target: { checked: !checked } } as any)}
            >
              {label}
            </label>
          )}
          
          {description && (
            <p className={`mt-1 text-sm ${disabled ? 'text-gray-400' : 'text-gray-500'}`}>
              {description}
            </p>
          )}

          {reasoning && (
            <p className="mt-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block">
              {reasoning}
            </p>
          )}
        </div>
      </div>

      {/* AI Suggestion */}
      {aiSuggestion !== undefined && (
        <div className="ml-8">
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-sm text-blue-800">
                AI recommends: {
                  aiSuggestion === 'indeterminate' 
                    ? 'Partial selection' 
                    : aiSuggestion 
                      ? 'Check this option' 
                      : 'Uncheck this option'
                }
              </span>
              {confidenceLevel && (
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  {Math.round(confidenceLevel * 100)}% confidence
                </span>
              )}
            </div>
            {aiSuggestion !== 'indeterminate' && (
              <button
                onClick={handleAISuggestion}
                disabled={disabled}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Apply
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="ml-8 text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}

      {hint && !error && (
        <p className="ml-8 text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
});