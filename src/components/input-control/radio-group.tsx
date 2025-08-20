import { useState } from 'react';
import { AlertCircle } from 'lucide-react';

export interface RadioOption {
  value: string | number;
  label: string;
  description?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

interface RadioGroupProps {
  options: RadioOption[];
  value?: string | number;
  onChange?: (value: string | number, option: RadioOption) => void;
  name: string;
  label?: string;
  description?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  layout?: 'vertical' | 'horizontal' | 'grid';
  gridCols?: 2 | 3 | 4;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  // AI Agent specific props
  aiSuggestion?: string | number;
  confidenceLevel?: number;
  onAISuggestionApply?: () => void;
  reasoning?: Record<string | number, string>;
}

export function RadioGroup({
  options = [],
  value,
  onChange,
  name,
  label,
  description,
  error,
  hint,
  size = 'md',
  layout = 'vertical',
  gridCols = 2,
  disabled = false,
  required = false,
  className = '',
  aiSuggestion,
  confidenceLevel,
  onAISuggestionApply,
  reasoning = {}
}: RadioGroupProps) {
  const [focusedIndex, setFocusedIndex] = useState(-1);

  const sizeClasses = {
    sm: {
      radio: 'w-4 h-4',
      text: 'text-sm',
      gap: 'gap-2'
    },
    md: {
      radio: 'w-5 h-5',
      text: 'text-sm',
      gap: 'gap-3'
    },
    lg: {
      radio: 'w-6 h-6',
      text: 'text-base',
      gap: 'gap-4'
    }
  };

  const layoutClasses = {
    vertical: 'flex flex-col space-y-3',
    horizontal: 'flex flex-wrap gap-4',
    grid: `grid grid-cols-${gridCols} gap-3`
  };

  const handleChange = (selectedValue: string | number, option: RadioOption) => {
    if (disabled || option.disabled) return;
    onChange?.(selectedValue, option);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        e.preventDefault();
        const nextIndex = (index + 1) % options.length;
        setFocusedIndex(nextIndex);
        if (!options[nextIndex].disabled) {
          handleChange(options[nextIndex].value, options[nextIndex]);
        }
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        e.preventDefault();
        const prevIndex = index === 0 ? options.length - 1 : index - 1;
        setFocusedIndex(prevIndex);
        if (!options[prevIndex].disabled) {
          handleChange(options[prevIndex].value, options[prevIndex]);
        }
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (!options[index].disabled) {
          handleChange(options[index].value, options[index]);
        }
        break;
    }
  };

  const handleAISuggestion = () => {
    if (aiSuggestion !== undefined) {
      const option = options.find(opt => opt.value === aiSuggestion);
      if (option) {
        onChange?.(aiSuggestion, option);
        onAISuggestionApply?.();
      }
    }
  };

  const getRadioClasses = (option: RadioOption, isChecked: boolean) => {
    let classes = `
      ${sizeClasses[size].radio}
      border-2 rounded-full cursor-pointer transition-colors duration-200
      flex items-center justify-center relative
      focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
    `;

    if (isChecked) {
      classes += ' bg-blue-600 border-blue-600';
    } else {
      classes += ' border-gray-300 bg-white hover:border-gray-400';
    }

    if (option.disabled || disabled) {
      classes += ' opacity-50 cursor-not-allowed';
    }

    if (error) {
      classes += ' border-red-500 focus:ring-red-500';
    }

    return classes;
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {label && (
        <div>
          <label className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {description && (
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          )}
        </div>
      )}

      {/* AI Suggestion */}
      {aiSuggestion !== undefined && aiSuggestion !== value && (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-sm text-blue-800">
                AI recommends: {options.find(opt => opt.value === aiSuggestion)?.label}
              </span>
              {confidenceLevel && (
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  {Math.round(confidenceLevel * 100)}% confidence
                </span>
              )}
            </div>
            <button
              onClick={handleAISuggestion}
              disabled={disabled}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Apply
            </button>
          </div>
          {reasoning[aiSuggestion] && (
            <p className="mt-2 text-xs text-blue-700">
              {reasoning[aiSuggestion]}
            </p>
          )}
        </div>
      )}

      <div 
        className={layoutClasses[layout]}
        role="radiogroup"
        aria-labelledby={label ? `${name}-label` : undefined}
        aria-required={required}
        aria-invalid={!!error}
      >
        {options.map((option, index) => {
          const isChecked = option.value === value;
          const isAISuggested = option.value === aiSuggestion;
          
          return (
            <div
              key={option.value}
              className={`
                flex items-start ${sizeClasses[size].gap}
                ${isAISuggested ? 'ring-2 ring-blue-200 rounded-lg p-2' : ''}
              `}
            >
              <div className="relative flex-shrink-0 pt-0.5">
                <input
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={isChecked}
                  onChange={() => handleChange(option.value, option)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() => setFocusedIndex(-1)}
                  disabled={option.disabled || disabled}
                  className="sr-only"
                  id={`${name}-${option.value}`}
                />
                <div
                  className={getRadioClasses(option, isChecked)}
                  onClick={() => handleChange(option.value, option)}
                >
                  {isChecked && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <label
                  htmlFor={`${name}-${option.value}`}
                  className={`
                    flex items-center cursor-pointer font-medium
                    ${sizeClasses[size].text}
                    ${option.disabled || disabled ? 'text-gray-400' : 'text-gray-700'}
                  `}
                >
                  {option.icon && (
                    <span className="mr-2 flex-shrink-0">
                      {option.icon}
                    </span>
                  )}
                  {option.label}
                </label>
                
                {option.description && (
                  <p className={`mt-1 text-sm ${
                    option.disabled || disabled ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {option.description}
                  </p>
                )}

                {reasoning[option.value] && (
                  <p className="mt-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block">
                    {reasoning[option.value]}
                  </p>
                )}

                {isAISuggested && (
                  <div className="mt-1 text-xs text-blue-600 flex items-center gap-1">
                    <div className="w-1 h-1 bg-blue-500 rounded-full" />
                    AI Recommended
                  </div>
                )}
              </div>
            </div>
          );
        })}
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