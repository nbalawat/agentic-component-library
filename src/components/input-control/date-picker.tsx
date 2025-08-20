import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  showTime?: boolean;
  format?: 'short' | 'medium' | 'long';
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Select a date...',
  label,
  error,
  hint,
  size = 'md',
  disabled = false,
  minDate,
  maxDate,
  showTime = false,
  format = 'medium',
  className = ''
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState({ hours: 12, minutes: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const sizeClasses = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-4 text-base'
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDate = (date: Date) => {
    if (!date) return '';
    
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: format === 'short' ? 'numeric' : format === 'medium' ? 'short' : 'long',
      day: 'numeric',
    };

    if (showTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }

    return new Intl.DateTimeFormat('en-US', options).format(date);
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isDateInRange = (date: Date) => {
    if (minDate && date < minDate) return false;
    if (maxDate && date > maxDate) return false;
    return true;
  };

  const handleDateSelect = (day: number) => {
    const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    
    if (showTime) {
      selectedDate.setHours(selectedTime.hours, selectedTime.minutes);
    }
    
    if (isDateInRange(selectedDate)) {
      onChange?.(selectedDate);
      if (!showTime) {
        setIsOpen(false);
      }
    }
  };

  const handleTimeChange = () => {
    if (value && showTime) {
      const newDate = new Date(value);
      newDate.setHours(selectedTime.hours, selectedTime.minutes);
      onChange?.(newDate);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const today = new Date();
    
    const days = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const isSelected = value && 
        value.getDate() === day && 
        value.getMonth() === currentDate.getMonth() && 
        value.getFullYear() === currentDate.getFullYear();
      const isToday = 
        today.getDate() === day && 
        today.getMonth() === currentDate.getMonth() && 
        today.getFullYear() === currentDate.getFullYear();
      const isDisabled = !isDateInRange(date);
      
      days.push(
        <button
          key={day}
          type="button"
          onClick={() => handleDateSelect(day)}
          disabled={isDisabled}
          className={`p-2 w-8 h-8 text-sm rounded hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            isSelected ? 'bg-blue-600 text-white hover:bg-blue-700' : 
            isToday ? 'bg-blue-100 text-blue-900' : 'text-gray-700'
          } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          {day}
        </button>
      );
    }
    
    return days;
  };

  const getInputClasses = () => {
    let classes = `w-full rounded-md border border-gray-300 bg-white transition-colors cursor-pointer ${sizeClasses[size]}`;
    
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
          className={getInputClasses()}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          tabIndex={disabled ? -1 : 0}
        >
          <div className="flex items-center justify-between">
            <span className={value ? 'text-gray-900' : 'text-gray-500'}>
              {value ? formatDate(value) : placeholder}
            </span>
            <Calendar className="w-4 h-4 text-gray-400" />
          </div>
        </div>

        {isOpen && (
          <div className="absolute z-50 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={() => navigateMonth('prev')}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="text-sm font-semibold">
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </div>
              
              <button
                type="button"
                onClick={() => navigateMonth('next')}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                <div key={day} className="p-2 text-xs font-medium text-gray-500 text-center">
                  {day}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-1">
              {renderCalendar()}
            </div>
            
            {showTime && (
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <select
                    value={selectedTime.hours}
                    onChange={(e) => {
                      setSelectedTime(prev => ({ ...prev, hours: parseInt(e.target.value) }));
                      handleTimeChange();
                    }}
                    className="text-sm border rounded px-2 py-1"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {i.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                  <span>:</span>
                  <select
                    value={selectedTime.minutes}
                    onChange={(e) => {
                      setSelectedTime(prev => ({ ...prev, minutes: parseInt(e.target.value) }));
                      handleTimeChange();
                    }}
                    className="text-sm border rounded px-2 py-1"
                  >
                    {Array.from({ length: 60 }, (_, i) => (
                      <option key={i} value={i}>
                        {i.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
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