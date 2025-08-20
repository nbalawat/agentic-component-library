import { forwardRef } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface SwitchProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'danger';
  disabled?: boolean;
  loading?: boolean;
  labelPosition?: 'left' | 'right';
  className?: string;
  id?: string;
  // AI Agent specific props
  aiRecommendation?: boolean;
  confidenceLevel?: number;
  onAIRecommendationApply?: () => void;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(({
  checked = false,
  onChange,
  label,
  description,
  error,
  hint,
  size = 'md',
  variant = 'default',
  disabled = false,
  loading = false,
  labelPosition = 'right',
  className = '',
  id,
  aiRecommendation,
  confidenceLevel,
  onAIRecommendationApply,
  ...props
}, ref) => {
  const sizeClasses = {
    sm: {
      track: 'w-8 h-4',
      thumb: 'w-3 h-3',
      translate: 'translate-x-4'
    },
    md: {
      track: 'w-11 h-6',
      thumb: 'w-5 h-5',
      translate: 'translate-x-5'
    },
    lg: {
      track: 'w-14 h-8',
      thumb: 'w-6 h-6',
      translate: 'translate-x-6'
    }
  };

  const variantClasses = {
    default: {
      checked: 'bg-blue-600',
      unchecked: 'bg-gray-200'
    },
    success: {
      checked: 'bg-green-600',
      unchecked: 'bg-gray-200'
    },
    warning: {
      checked: 'bg-yellow-500',
      unchecked: 'bg-gray-200'
    },
    danger: {
      checked: 'bg-red-600',
      unchecked: 'bg-gray-200'
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled || loading) return;
    onChange?.(e.target.checked);
  };

  const handleAIRecommendation = () => {
    if (aiRecommendation !== undefined) {
      onChange?.(aiRecommendation);
      onAIRecommendationApply?.();
    }
  };

  const switchElement = (
    <div className="relative">
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        disabled={disabled || loading}
        className="sr-only"
        id={id}
        {...props}
      />
      <div
        className={`
          ${sizeClasses[size].track} 
          ${checked 
            ? variantClasses[variant].checked 
            : variantClasses[variant].unchecked
          } 
          relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent 
          transition-colors duration-200 ease-in-out focus-within:outline-none focus-within:ring-2 
          focus-within:ring-offset-2 focus-within:ring-blue-500
          ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}
          ${error ? 'ring-2 ring-red-500' : ''}
        `}
        onClick={() => !disabled && !loading && handleChange({ target: { checked: !checked } } as any)}
      >
        <span
          className={`
            ${sizeClasses[size].thumb}
            ${checked ? sizeClasses[size].translate : 'translate-x-0'}
            pointer-events-none inline-block transform rounded-full bg-white shadow-lg ring-0 
            transition duration-200 ease-in-out flex items-center justify-center
          `}
        >
          {loading && (
            <div className="animate-spin rounded-full h-3 w-3 border border-gray-400 border-t-transparent" />
          )}
        </span>
      </div>
    </div>
  );

  const labelElement = (label || description) && (
    <div className="flex-1">
      {label && (
        <label 
          htmlFor={id}
          className={`block text-sm font-medium cursor-pointer ${
            disabled ? 'text-gray-400' : 'text-gray-700'
          }`}
        >
          {label}
        </label>
      )}
      {description && (
        <p className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-500'}`}>
          {description}
        </p>
      )}
    </div>
  );

  return (
    <div className={`space-y-2 ${className}`}>
      <div className={`flex items-center gap-3 ${
        labelPosition === 'left' ? 'flex-row-reverse' : ''
      }`}>
        {switchElement}
        {labelElement}
      </div>

      {/* AI Recommendation */}
      {aiRecommendation !== undefined && aiRecommendation !== checked && (
        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            <span className="text-sm text-blue-800">
              AI recommends: {aiRecommendation ? 'Enable' : 'Disable'}
            </span>
            {confidenceLevel && (
              <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                {Math.round(confidenceLevel * 100)}% confidence
              </span>
            )}
          </div>
          <button
            onClick={handleAIRecommendation}
            disabled={disabled || loading}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Apply
          </button>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}

      {!error && checked && variant === 'success' && (
        <p className="text-sm text-green-600 flex items-center gap-1">
          <CheckCircle className="w-4 h-4" />
          Enabled successfully
        </p>
      )}

      {hint && !error && (
        <p className="text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
});