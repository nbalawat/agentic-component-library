import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../ui/utils';

export interface PopoverProps {
  trigger: React.ReactNode;
  content: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  className?: string;
  contentClassName?: string;
}

export function Popover({
  trigger,
  content,
  position = 'bottom',
  align = 'center',
  className,
  contentClassName
}: PopoverProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        contentRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getPositionClasses = () => {
    const base = 'absolute z-50';
    
    switch (position) {
      case 'top':
        return `${base} bottom-full mb-2`;
      case 'bottom':
        return `${base} top-full mt-2`;
      case 'left':
        return `${base} right-full mr-2 top-0`;
      case 'right':
        return `${base} left-full ml-2 top-0`;
      default:
        return base;
    }
  };

  const getAlignClasses = () => {
    if (position === 'top' || position === 'bottom') {
      switch (align) {
        case 'start':
          return 'left-0';
        case 'end':
          return 'right-0';
        default:
          return 'left-1/2 transform -translate-x-1/2';
      }
    } else {
      switch (align) {
        case 'start':
          return 'top-0';
        case 'end':
          return 'bottom-0';
        default:
          return 'top-1/2 transform -translate-y-1/2';
      }
    }
  };

  return (
    <div className={cn('relative inline-block', className)}>
      <div
        ref={triggerRef}
        onClick={() => setIsOpen(!isOpen)}
        className="cursor-pointer"
      >
        {trigger}
      </div>
      
      {isOpen && (
        <div
          ref={contentRef}
          className={cn(
            getPositionClasses(),
            getAlignClasses(),
            'bg-white border rounded-lg shadow-lg p-3 min-w-48',
            'animate-in fade-in-0 zoom-in-95 duration-200',
            contentClassName
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}