import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '../../ui/utils';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click' | 'focus';
  delay?: number;
  className?: string;
  contentClassName?: string;
  arrow?: boolean;
  maxWidth?: number;
  disabled?: boolean;
}

export function Tooltip({
  content,
  children,
  position = 'top',
  trigger = 'hover',
  delay = 200,
  className,
  contentClassName,
  arrow = true,
  maxWidth = 200,
  disabled = false
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [actualPosition, setActualPosition] = useState(position);
  const triggerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const showTooltip = useCallback(() => {
    if (disabled) return;
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delay);
  }, [disabled, delay]);

  const hideTooltip = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(false);
    }, 100);
  }, []);

  // Calculate position to avoid viewport overflow
  useEffect(() => {
    if (!isVisible || !triggerRef.current || !contentRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let newPosition = position;

    // Check if tooltip would overflow viewport
    switch (position) {
      case 'top':
        if (triggerRect.top - contentRect.height < 0) {
          newPosition = 'bottom';
        }
        break;
      case 'bottom':
        if (triggerRect.bottom + contentRect.height > viewportHeight) {
          newPosition = 'top';
        }
        break;
      case 'left':
        if (triggerRect.left - contentRect.width < 0) {
          newPosition = 'right';
        }
        break;
      case 'right':
        if (triggerRect.right + contentRect.width > viewportWidth) {
          newPosition = 'left';
        }
        break;
    }

    setActualPosition(newPosition);
  }, [isVisible, position]);

  const getPositionClasses = () => {
    const base = 'absolute z-50';
    switch (actualPosition) {
      case 'top':
        return `${base} bottom-full left-1/2 transform -translate-x-1/2 mb-2`;
      case 'bottom':
        return `${base} top-full left-1/2 transform -translate-x-1/2 mt-2`;
      case 'left':
        return `${base} right-full top-1/2 transform -translate-y-1/2 mr-2`;
      case 'right':
        return `${base} left-full top-1/2 transform -translate-y-1/2 ml-2`;
      default:
        return base;
    }
  };

  const getArrowClasses = () => {
    const base = 'absolute w-2 h-2 bg-gray-900 transform rotate-45';
    switch (actualPosition) {
      case 'top':
        return `${base} top-full left-1/2 -translate-x-1/2 -translate-y-1/2`;
      case 'bottom':
        return `${base} bottom-full left-1/2 -translate-x-1/2 translate-y-1/2`;
      case 'left':
        return `${base} left-full top-1/2 -translate-y-1/2 -translate-x-1/2`;
      case 'right':
        return `${base} right-full top-1/2 -translate-y-1/2 translate-x-1/2`;
      default:
        return base;
    }
  };

  const handleTriggerEvent = {
    ...(trigger === 'hover' && {
      onMouseEnter: showTooltip,
      onMouseLeave: hideTooltip
    }),
    ...(trigger === 'click' && {
      onClick: () => setIsVisible(!isVisible)
    }),
    ...(trigger === 'focus' && {
      onFocus: showTooltip,
      onBlur: hideTooltip
    })
  };

  return (
    <div
      ref={triggerRef}
      className={cn('relative inline-block', className)}
      {...handleTriggerEvent}
    >
      {children}
      
      {isVisible && (
        <div
          ref={contentRef}
          className={getPositionClasses()}
          onMouseEnter={() => trigger === 'hover' && showTooltip()}
          onMouseLeave={() => trigger === 'hover' && hideTooltip()}
        >
          <div
            className={cn(
              'bg-gray-900 text-white text-sm rounded px-2 py-1 shadow-lg',
              'animate-in fade-in-0 zoom-in-95 duration-200',
              contentClassName
            )}
            style={{ maxWidth }}
          >
            {content}
            {arrow && <div className={getArrowClasses()} />}
          </div>
        </div>
      )}
    </div>
  );
}