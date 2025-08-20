import React, { useState, useEffect, createContext, useContext } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface Toast {
  id: string;
  title?: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error' | 'loading' | 'agent-update';
  duration?: number; // in milliseconds, 0 for persistent
  actions?: {
    id: string;
    label: string;
    variant?: 'primary' | 'secondary' | 'destructive';
    handler: () => void;
  }[];
  dismissible?: boolean;
  showProgress?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  metadata?: {
    agentId?: string;
    taskId?: string;
    source?: string;
  };
}

export interface ToastNotificationProps extends Toast {
  onDismiss: (id: string) => void;
  onAction?: (actionId: string, toastId: string) => void;
  className?: string;
}

export function ToastNotification({
  id,
  title,
  message,
  type = 'info',
  duration = 5000,
  actions = [],
  dismissible = true,
  showProgress = false,
  onDismiss,
  onAction,
  className = ''
}: ToastNotificationProps) {
  const [progress, setProgress] = useState(100);
  const [isVisible, setIsVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (duration > 0) {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - (100 / (duration / 100));
          if (newProgress <= 0) {
            clearInterval(interval);
            handleDismiss();
            return 0;
          }
          return newProgress;
        });
      }, 100);

      return () => clearInterval(interval);
    }
  }, [duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss(id);
    }, 300); // Match animation duration
  };

  const handleAction = (actionId: string) => {
    onAction?.(actionId, id);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'loading': return '⏳';
      case 'agent-update': return '🤖';
      default: return 'ℹ️';
    }
  };

  const getTypeStyles = (type: string) => {
    const styles = {
      'info': 'bg-blue-50 dark:bg-blue-900/90 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
      'success': 'bg-green-50 dark:bg-green-900/90 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
      'warning': 'bg-yellow-50 dark:bg-yellow-900/90 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
      'error': 'bg-red-50 dark:bg-red-900/90 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
      'loading': 'bg-gray-50 dark:bg-gray-900/90 border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200',
      'agent-update': 'bg-purple-50 dark:bg-purple-900/90 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200'
    }[type];

    return `${styles} shadow-lg backdrop-blur-sm`;
  };

  if (!isVisible) return null;

  return (
    <div className={cn(
      'relative max-w-sm w-full bg-white dark:bg-gray-900 border rounded-lg p-4 shadow-lg',
      'transition-all duration-300 ease-in-out',
      isExiting ? 'opacity-0 translate-x-full scale-95' : 'opacity-100 translate-x-0 scale-100',
      getTypeStyles(type),
      className
    )}>
      {/* Progress bar */}
      {showProgress && duration > 0 && (
        <div className="absolute top-0 left-0 h-1 w-full bg-black/10 rounded-t-lg overflow-hidden">
          <div 
            className="h-full bg-current transition-all duration-100 ease-linear opacity-30"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="flex items-start space-x-3">
        {/* Icon */}
        <span className={cn(
          'text-lg flex-shrink-0',
          type === 'loading' && 'animate-spin'
        )}>
          {getIcon(type)}
        </span>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <h4 className="font-semibold text-sm mb-1 leading-tight">
              {title}
            </h4>
          )}
          
          <p className="text-sm leading-relaxed">
            {message}
          </p>

          {/* Actions */}
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {actions.map((action) => (
                <Button
                  key={action.id}
                  size="sm"
                  variant={
                    action.variant === 'primary' ? 'default' : 
                    action.variant === 'destructive' ? 'secondary' : 'ghost'
                  }
                  onClick={() => handleAction(action.id)}
                  className="h-7 px-3 text-xs"
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )}

          {/* Agent-specific metadata */}
          {type === 'agent-update' && (
            <div className="mt-2 text-xs opacity-75">
              Agent update • {new Date().toLocaleTimeString()}
            </div>
          )}
        </div>

        {/* Dismiss button */}
        {dismissible && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            className="h-6 w-6 p-0 flex-shrink-0 text-current opacity-50 hover:opacity-100"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        )}
      </div>

      {/* Loading animation for loading type */}
      {type === 'loading' && (
        <div className="mt-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-current rounded-full animate-pulse opacity-40"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-75 opacity-40"></div>
            <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-150 opacity-40"></div>
          </div>
        </div>
      )}
    </div>
  );
}

// Toast Context for managing toast state
interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  clearAll: () => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

// Toast Provider
export interface ToastProviderProps {
  children: React.ReactNode;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
  maxToasts?: number;
}

export function ToastProvider({ 
  children, 
  position = 'top-right',
  maxToasts = 5 
}: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (toast: Omit<Toast, 'id'>): string => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const newToast = { ...toast, id };
    
    setToasts(prev => {
      const updated = [newToast, ...prev];
      return updated.slice(0, maxToasts); // Limit number of toasts
    });
    
    return id;
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const clearAll = () => {
    setToasts([]);
  };

  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'top-center': 'top-4 left-1/2 transform -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 transform -translate-x-1/2'
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearAll }}>
      {children}
      
      {/* Toast Container */}
      <div className={cn(
        'fixed z-50 flex flex-col space-y-2 pointer-events-none',
        positionClasses[position]
      )}>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastNotification
              {...toast}
              onDismiss={removeToast}
              onAction={(actionId, toastId) => {
                // Handle action and remove toast
                removeToast(toastId);
              }}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// Convenience hooks for common toast types
export function useToastHelpers() {
  const { addToast } = useToast();

  return {
    success: (message: string, options?: Partial<Toast>) => 
      addToast({ type: 'success', message, duration: 4000, ...options }),
    
    error: (message: string, options?: Partial<Toast>) => 
      addToast({ type: 'error', message, duration: 6000, ...options }),
    
    warning: (message: string, options?: Partial<Toast>) => 
      addToast({ type: 'warning', message, duration: 5000, ...options }),
    
    info: (message: string, options?: Partial<Toast>) => 
      addToast({ type: 'info', message, duration: 4000, ...options }),
    
    loading: (message: string, options?: Partial<Toast>) => 
      addToast({ type: 'loading', message, duration: 0, dismissible: false, ...options }),
    
    agentUpdate: (message: string, options?: Partial<Toast>) => 
      addToast({ type: 'agent-update', message, duration: 3000, ...options }),
    
    custom: (toast: Omit<Toast, 'id'>) => addToast(toast)
  };
}