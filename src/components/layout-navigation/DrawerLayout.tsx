import React, { useState, useEffect } from 'react';
import { cn } from '../../ui/utils';

type DrawerPosition = 'left' | 'right' | 'top' | 'bottom';
type DrawerVariant = 'overlay' | 'push' | 'slide';

interface DrawerLayoutProps {
  children: React.ReactNode;
  drawer: React.ReactNode;
  isOpen?: boolean;
  onToggle?: () => void;
  position?: DrawerPosition;
  variant?: DrawerVariant;
  width?: string;
  height?: string;
  backdrop?: boolean;
  persistent?: boolean;
  className?: string;
}

export const DrawerLayout: React.FC<DrawerLayoutProps> = ({
  children,
  drawer,
  isOpen = false,
  onToggle,
  position = 'left',
  variant = 'overlay',
  width = '320px',
  height = '320px',
  backdrop = true,
  persistent = false,
  className
}) => {
  const [internalOpen, setInternalOpen] = useState(isOpen);
  const isControlled = isOpen !== undefined && onToggle !== undefined;
  const open = isControlled ? isOpen : internalOpen;

  const handleToggle = () => {
    if (isControlled) {
      onToggle?.();
    } else {
      setInternalOpen(!internalOpen);
    }
  };

  const handleBackdropClick = () => {
    if (!persistent) {
      handleToggle();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open && !persistent) {
        handleToggle();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open, persistent]);

  const isHorizontal = position === 'left' || position === 'right';
  const size = isHorizontal ? width : height;

  // Calculate transform values
  const getTransform = () => {
    if (!open) {
      switch (position) {
        case 'left': return 'translateX(-100%)';
        case 'right': return 'translateX(100%)';
        case 'top': return 'translateY(-100%)';
        case 'bottom': return 'translateY(100%)';
        default: return 'translateX(-100%)';
      }
    }
    return 'translate(0, 0)';
  };

  // Calculate main content transform for push variant
  const getMainTransform = () => {
    if (variant === 'push' && open) {
      switch (position) {
        case 'left': return `translateX(${width})`;
        case 'right': return `translateX(-${width})`;
        case 'top': return `translateY(${height})`;
        case 'bottom': return `translateY(-${height})`;
        default: return 'translateX(0)';
      }
    }
    return 'translateX(0)';
  };

  const drawerStyles: React.CSSProperties = {
    position: 'fixed',
    zIndex: 1000,
    transform: getTransform(),
    transition: 'transform 0.3s ease-in-out',
    [isHorizontal ? 'width' : 'height']: size,
    [position]: 0,
    ...(isHorizontal ? { top: 0, bottom: 0 } : { left: 0, right: 0 })
  };

  const mainStyles: React.CSSProperties = {
    transform: getMainTransform(),
    transition: variant === 'push' ? 'transform 0.3s ease-in-out' : 'none',
    ...(variant === 'slide' && open ? {
      [position === 'left' ? 'marginLeft' : 
       position === 'right' ? 'marginRight' : 
       position === 'top' ? 'marginTop' : 'marginBottom']: size
    } : {})
  };

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Backdrop */}
      {backdrop && open && variant === 'overlay' && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-999"
          onClick={handleBackdropClick}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          "bg-white border-gray-200 shadow-lg overflow-auto",
          position === 'left' && "border-r",
          position === 'right' && "border-l",
          position === 'top' && "border-b",
          position === 'bottom' && "border-t"
        )}
        style={drawerStyles}
      >
        {drawer}
      </div>

      {/* Main Content */}
      <div
        className="min-h-screen overflow-auto"
        style={mainStyles}
      >
        {children}
      </div>
    </div>
  );
};

// Drawer Header Component
interface DrawerHeaderProps {
  title?: string;
  onClose?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export const DrawerHeader: React.FC<DrawerHeaderProps> = ({
  title,
  onClose,
  children,
  className
}) => (
  <div className={cn("flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50", className)}>
    <div className="flex items-center space-x-3">
      {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
      {children}
    </div>
    {onClose && (
      <button
        onClick={onClose}
        className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    )}
  </div>
);

// Drawer Body Component
interface DrawerBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const DrawerBody: React.FC<DrawerBodyProps> = ({ children, className }) => (
  <div className={cn("p-4 flex-1 overflow-auto", className)}>
    {children}
  </div>
);

// Drawer Footer Component
interface DrawerFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const DrawerFooter: React.FC<DrawerFooterProps> = ({ children, className }) => (
  <div className={cn("flex items-center justify-end space-x-3 p-4 border-t border-gray-200 bg-gray-50", className)}>
    {children}
  </div>
);