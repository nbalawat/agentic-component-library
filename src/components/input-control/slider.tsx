import { useState, useRef, useCallback, useEffect } from 'react';

interface SliderProps {
  value?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValue?: boolean;
  showTicks?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'green' | 'red' | 'purple' | 'yellow';
  marks?: { value: number; label: string }[];
  className?: string;
}

export function Slider({
  value = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  showTicks = false,
  disabled = false,
  size = 'md',
  color = 'blue',
  marks = [],
  className = ''
}: SliderProps) {
  const [isDragging, setIsDragging] = useState(false);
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

  const colorClasses = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    red: 'bg-red-600',
    purple: 'bg-purple-600',
    yellow: 'bg-yellow-600'
  };

  const percentage = ((value - min) / (max - min)) * 100;

  const calculateValue = useCallback((clientX: number) => {
    if (!sliderRef.current) return value;
    
    const rect = sliderRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const rawValue = min + percent * (max - min);
    
    // Snap to step
    const steppedValue = Math.round(rawValue / step) * step;
    return Math.max(min, Math.min(max, steppedValue));
  }, [min, max, step, value]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled) return;
    
    setIsDragging(true);
    const newValue = calculateValue(e.clientX);
    onChange?.(newValue);
  }, [disabled, calculateValue, onChange]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || disabled) return;
    
    const newValue = calculateValue(e.clientX);
    onChange?.(newValue);
  }, [isDragging, disabled, calculateValue, onChange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add global mouse event listeners when dragging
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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    
    let newValue = value;
    const stepSize = step || 1;
    
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        newValue = Math.max(min, value - stepSize);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        newValue = Math.min(max, value + stepSize);
        break;
      case 'Home':
        e.preventDefault();
        newValue = min;
        break;
      case 'End':
        e.preventDefault();
        newValue = max;
        break;
      case 'PageDown':
        e.preventDefault();
        newValue = Math.max(min, value - stepSize * 10);
        break;
      case 'PageUp':
        e.preventDefault();
        newValue = Math.min(max, value + stepSize * 10);
        break;
    }
    
    if (newValue !== value) {
      onChange?.(newValue);
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {(label || showValue) && (
        <div className="flex items-center justify-between">
          {label && (
            <label className="text-sm font-medium text-gray-700">
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-sm text-gray-600 font-mono">
              {value.toFixed(step < 1 ? 2 : 0)}
            </span>
          )}
        </div>
      )}
      
      <div className="relative">
        <div
          ref={sliderRef}
          className={`relative w-full bg-gray-200 rounded-full cursor-pointer ${sizeClasses[size]} ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          onMouseDown={handleMouseDown}
          tabIndex={disabled ? -1 : 0}
          onKeyDown={handleKeyDown}
          role="slider"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-disabled={disabled}
        >
          {/* Progress track */}
          <div
            className={`absolute top-0 left-0 h-full rounded-full ${colorClasses[color]}`}
            style={{ width: `${percentage}%` }}
          />
          
          {/* Thumb */}
          <div
            className={`absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 ${thumbSizeClasses[size]} ${colorClasses[color]} border-2 border-white rounded-full shadow-lg cursor-grab ${
              isDragging ? 'cursor-grabbing scale-110' : ''
            } ${disabled ? 'cursor-not-allowed' : ''} transition-transform`}
            style={{ left: `${percentage}%` }}
          />
          
          {/* Ticks */}
          {showTicks && (
            <div className="absolute top-full mt-2 w-full">
              <div className="relative">
                {Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => {
                  const tickValue = min + i * step;
                  const tickPercentage = ((tickValue - min) / (max - min)) * 100;
                  
                  return (
                    <div
                      key={i}
                      className="absolute transform -translate-x-1/2"
                      style={{ left: `${tickPercentage}%` }}
                    >
                      <div className="w-px h-2 bg-gray-300" />
                      <div className="text-xs text-gray-500 mt-1 text-center">
                        {tickValue}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          {/* Custom marks */}
          {marks.length > 0 && (
            <div className="absolute top-full mt-2 w-full">
              <div className="relative">
                {marks.map((mark, i) => {
                  const markPercentage = ((mark.value - min) / (max - min)) * 100;
                  
                  return (
                    <div
                      key={i}
                      className="absolute transform -translate-x-1/2"
                      style={{ left: `${markPercentage}%` }}
                    >
                      <div className="w-0.5 h-3 bg-gray-400" />
                      <div className="text-xs text-gray-600 mt-1 text-center font-medium">
                        {mark.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}