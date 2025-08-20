import { useState, useRef, useEffect, useCallback } from 'react';
import { AlertCircle, Minus, Plus } from 'lucide-react';

interface RangeSliderProps {
  min?: number;
  max?: number;
  step?: number;
  value?: [number, number];
  onChange?: (value: [number, number]) => void;
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  formatValue?: (value: number) => string;
  showLabels?: boolean;
  showInputs?: boolean;
  marks?: { value: number; label?: string }[];
  className?: string;
  // AI Agent specific props
  aiSuggestions?: [number, number][];
  onAISuggestionApply?: (suggestion: [number, number]) => void;
  unitLabel?: string;
}

export function RangeSlider({
  min = 0,
  max = 100,
  step = 1,
  value = [min, max],
  onChange,
  label,
  error,
  hint,
  size = 'md',
  disabled = false,
  formatValue = (val) => val.toString(),
  showLabels = true,
  showInputs = false,
  marks = [],
  className = '',
  aiSuggestions = [],
  onAISuggestionApply,
  unitLabel = ''
}: RangeSliderProps) {
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);
  const [localValue, setLocalValue] = useState<[number, number]>(value);
  const sliderRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  const thumbSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const getPercentage = useCallback((val: number) => {
    return ((val - min) / (max - min)) * 100;
  }, [min, max]);

  const getValue = useCallback((percentage: number) => {
    const val = (percentage / 100) * (max - min) + min;
    return Math.round(val / step) * step;
  }, [min, max, step]);

  const handleMouseDown = (type: 'min' | 'max') => {
    if (disabled) return;
    setIsDragging(type);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !sliderRef.current || disabled) return;

    const rect = sliderRef.current.getBoundingClientRect();
    const percentage = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const newValue = getValue(percentage);

    setLocalValue(prev => {
      let newRange: [number, number] = [...prev];
      
      if (isDragging === 'min') {
        newRange[0] = Math.min(newValue, prev[1]);
      } else {
        newRange[1] = Math.max(newValue, prev[0]);
      }
      
      onChange?.(newRange);
      return newRange;
    });
  }, [isDragging, getValue, onChange, disabled]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleInputChange = (type: 'min' | 'max', inputValue: string) => {
    const numValue = parseFloat(inputValue);
    if (isNaN(numValue)) return;

    const clampedValue = Math.max(min, Math.min(max, numValue));
    setLocalValue(prev => {
      const newRange: [number, number] = [...prev];
      if (type === 'min') {
        newRange[0] = Math.min(clampedValue, prev[1]);
      } else {
        newRange[1] = Math.max(clampedValue, prev[0]);
      }
      onChange?.(newRange);
      return newRange;
    });
  };

  const handleKeyDown = (type: 'min' | 'max', e: React.KeyboardEvent) => {
    if (disabled) return;
    
    let delta = 0;
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        delta = -step;
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        delta = step;
        break;
      case 'PageDown':
        delta = -step * 10;
        break;
      case 'PageUp':
        delta = step * 10;
        break;
      case 'Home':
        delta = min - localValue[type === 'min' ? 0 : 1];
        break;
      case 'End':
        delta = max - localValue[type === 'min' ? 0 : 1];
        break;
      default:
        return;
    }

    e.preventDefault();
    const currentValue = localValue[type === 'min' ? 0 : 1];
    const newValue = Math.max(min, Math.min(max, currentValue + delta));
    
    setLocalValue(prev => {
      const newRange: [number, number] = [...prev];
      if (type === 'min') {
        newRange[0] = Math.min(newValue, prev[1]);
      } else {
        newRange[1] = Math.max(newValue, prev[0]);
      }
      onChange?.(newRange);
      return newRange;
    });
  };

  const applySuggestion = (suggestion: [number, number]) => {
    setLocalValue(suggestion);
    onChange?.(suggestion);
    onAISuggestionApply?.(suggestion);
  };

  const minPercentage = getPercentage(localValue[0]);
  const maxPercentage = getPercentage(localValue[1]);

  return (
    <div className={`space-y-4 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {/* AI Suggestions */}
      {aiSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">AI Suggestions:</span>
          {aiSuggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => applySuggestion(suggestion)}
              disabled={disabled}
              className="px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {formatValue(suggestion[0])} - {formatValue(suggestion[1])} {unitLabel}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-4">
        {/* Range Display */}
        {showLabels && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {formatValue(localValue[0])} {unitLabel}
            </span>
            <span className="text-sm text-gray-600">
              {formatValue(localValue[1])} {unitLabel}
            </span>
          </div>
        )}

        {/* Slider */}
        <div className="relative px-2">
          <div
            ref={sliderRef}
            className={`relative bg-gray-200 rounded-full ${sizeClasses[size]} ${
              disabled ? 'opacity-50' : ''
            }`}
          >
            {/* Track fill */}
            <div
              className="absolute bg-blue-500 rounded-full h-full"
              style={{
                left: `${minPercentage}%`,
                width: `${maxPercentage - minPercentage}%`
              }}
            />

            {/* Marks */}
            {marks.map((mark) => (
              <div
                key={mark.value}
                className="absolute top-1/2 transform -translate-y-1/2 w-0.5 h-4 bg-gray-400"
                style={{ left: `${getPercentage(mark.value)}%` }}
              >
                {mark.label && (
                  <div className="absolute top-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-500 whitespace-nowrap">
                    {mark.label}
                  </div>
                )}
              </div>
            ))}

            {/* Min Thumb */}
            <div
              className={`absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 bg-white border-2 border-blue-500 rounded-full cursor-pointer shadow-md ${thumbSizeClasses[size]} ${
                disabled ? 'cursor-not-allowed' : 'hover:shadow-lg'
              } ${isDragging === 'min' ? 'ring-2 ring-blue-200' : ''}`}
              style={{ left: `${minPercentage}%` }}
              onMouseDown={() => handleMouseDown('min')}
              onKeyDown={(e) => handleKeyDown('min', e)}
              tabIndex={disabled ? -1 : 0}
              role="slider"
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={localValue[0]}
              aria-label={`Minimum value: ${formatValue(localValue[0])}`}
            />

            {/* Max Thumb */}
            <div
              className={`absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 bg-white border-2 border-blue-500 rounded-full cursor-pointer shadow-md ${thumbSizeClasses[size]} ${
                disabled ? 'cursor-not-allowed' : 'hover:shadow-lg'
              } ${isDragging === 'max' ? 'ring-2 ring-blue-200' : ''}`}
              style={{ left: `${maxPercentage}%` }}
              onMouseDown={() => handleMouseDown('max')}
              onKeyDown={(e) => handleKeyDown('max', e)}
              tabIndex={disabled ? -1 : 0}
              role="slider"
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={localValue[1]}
              aria-label={`Maximum value: ${formatValue(localValue[1])}`}
            />
          </div>
        </div>

        {/* Min/Max Labels */}
        <div className="flex justify-between text-xs text-gray-500">
          <span>{formatValue(min)} {unitLabel}</span>
          <span>{formatValue(max)} {unitLabel}</span>
        </div>

        {/* Input Controls */}
        {showInputs && (
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Minus className="w-4 h-4 text-gray-400" />
              <input
                type="number"
                min={min}
                max={localValue[1]}
                step={step}
                value={localValue[0]}
                onChange={(e) => handleInputChange('min', e.target.value)}
                disabled={disabled}
                className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                aria-label="Minimum value input"
              />
            </div>
            <span className="text-sm text-gray-400">to</span>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min={localValue[0]}
                max={max}
                step={step}
                value={localValue[1]}
                onChange={(e) => handleInputChange('max', e.target.value)}
                disabled={disabled}
                className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                aria-label="Maximum value input"
              />
              <Plus className="w-4 h-4 text-gray-400" />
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