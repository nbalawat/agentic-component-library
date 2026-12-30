import React, { useState, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface AlertBannerProps {
  id?: string;
  title?: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error' | 'maintenance' | 'announcement';
  severity?: 'low' | 'medium' | 'high' | 'critical';
  persistent?: boolean;
  dismissible?: boolean;
  autoHide?: boolean;
  duration?: number; // in seconds
  actions?: {
    id: string;
    label: string;
    variant?: 'primary' | 'secondary' | 'link';
    handler: () => void;
  }[];
  onDismiss?: (id?: string) => void;
  onAction?: (actionId: string, bannerId?: string) => void;
  showIcon?: boolean;
  showProgress?: boolean;
  position?: 'top' | 'bottom';
  fullWidth?: boolean;
  centered?: boolean;
  animated?: boolean;
  blinking?: boolean;
  className?: string;
}

export function AlertBanner({
  id,
  title,
  message,
  type = 'info',
  severity = 'medium',
  persistent = false,
  dismissible = true,
  autoHide = false,
  duration = 5,
  actions = [],
  onDismiss,
  onAction,
  showIcon = true,
  showProgress = false,
  position = 'top',
  fullWidth = true,
  centered = false,
  animated = true,
  blinking = false,
  className = ''
}: AlertBannerProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [progress, setProgress] = useState(100);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (autoHide && !persistent && duration > 0) {
      const interval = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - (100 / (duration * 10));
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
  }, [autoHide, persistent, duration]);

  useEffect(() => {
    if (animated) {
      setIsAnimating(true);
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [animated]);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.(id);
  };

  const handleAction = (actionId: string) => {
    onAction?.(actionId, id);
  };

  if (!isVisible) return null;

  const getIcon = (type: string, severity: string) => {
    if (severity === 'critical') {
      return '🚨';
    }

    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'maintenance': return '🔧';
      case 'announcement': return '📢';
      default: return 'ℹ️';
    }
  };

  const getTypeStyles = (type: string, severity: string) => {
    const baseStyles = {
      'info': 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
      'success': 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
      'warning': 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200',
      'error': 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
      'maintenance': 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-800 dark:text-purple-200',
      'announcement': 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200'
    }[type];

    // Add severity-specific styling
    if (severity === 'critical') {
      return `${baseStyles} ring-2 ring-red-500 dark:ring-red-400 shadow-lg`;
    } else if (severity === 'high') {
      return `${baseStyles} shadow-md`;
    }

    return baseStyles;
  };

  const positionClasses = {
    top: 'top-0',
    bottom: 'bottom-0'
  };

  const animationClasses = cn(
    animated && 'transition-all duration-300 ease-in-out',
    isAnimating && position === 'top' && 'animate-slideDown',
    isAnimating && position === 'bottom' && 'animate-slideUp',
    blinking && severity === 'critical' && 'animate-pulse'
  );

  return (
    <div className={cn(
      'relative',
      fullWidth ? 'w-full' : 'max-w-4xl',
      centered && 'mx-auto',
      position === 'top' && 'mb-4',
      position === 'bottom' && 'mt-4',
      className
    )}>
      <div className={cn(
        'border-l-4 p-4 rounded-lg border',
        getTypeStyles(type, severity),
        animationClasses,
        'relative overflow-hidden'
      )}>
        {/* Progress bar */}
        {showProgress && autoHide && (
          <div className="absolute top-0 left-0 h-1 bg-black/10 w-full">
            <div 
              className="h-full bg-black/20 transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3 flex-1 min-w-0">
            {showIcon && (
              <span className={cn(
                'text-xl flex-shrink-0',
                severity === 'critical' && blinking && 'animate-bounce'
              )}>
                {getIcon(type, severity)}
              </span>
            )}
            
            <div className="flex-1 min-w-0">
              {title && (
                <h3 className={cn(
                  'font-semibold mb-1',
                  severity === 'critical' && 'text-lg'
                )}>
                  {title}
                </h3>
              )}
              
              <div className={cn(
                'text-sm leading-relaxed',
                !title && 'font-medium'
              )}>
                {message}
              </div>

              {/* Severity indicator */}
              {severity === 'critical' && (
                <div className="flex items-center space-x-2 mt-2">
                  <span className="px-2 py-1 text-xs font-bold bg-red-600 text-white rounded-full uppercase tracking-wide">
                    Critical
                  </span>
                  <span className="text-xs opacity-75">
                    Immediate attention required
                  </span>
                </div>
              )}

              {severity === 'high' && (
                <div className="flex items-center space-x-2 mt-2">
                  <span className="px-2 py-1 text-xs font-semibold bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 rounded uppercase tracking-wide">
                    High Priority
                  </span>
                </div>
              )}

              {/* Actions */}
              {actions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {actions.map((action) => (
                    <Button
                      key={action.id}
                      size="sm"
                      variant={
                        action.variant === 'primary' ? 'default' : 
                        action.variant === 'link' ? 'ghost' : 'secondary'
                      }
                      onClick={() => handleAction(action.id)}
                      className={cn(
                        'h-8 px-3 text-xs font-medium',
                        action.variant === 'link' && 'underline hover:no-underline p-0 h-auto'
                      )}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}

              {/* Auto-hide timer display */}
              {autoHide && !persistent && duration > 0 && (
                <div className="mt-2 text-xs opacity-60">
                  This alert will dismiss in {Math.ceil(progress / (100 / duration))} seconds
                </div>
              )}
            </div>
          </div>

          {/* Dismiss button */}
          {dismissible && !persistent && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className={cn(
                'h-6 w-6 p-0 flex-shrink-0 ml-2',
                'text-current opacity-50 hover:opacity-100'
              )}
              aria-label="Dismiss alert"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          )}
        </div>

        {/* Additional metadata for system alerts */}
        {type === 'maintenance' && (
          <div className="mt-3 pt-3 border-t border-current/20">
            <div className="text-xs space-y-1 opacity-80">
              <div>Scheduled maintenance window</div>
              <div>Expected duration: 30-60 minutes</div>
              <div>Services may be temporarily unavailable</div>
            </div>
          </div>
        )}

        {type === 'error' && severity === 'critical' && (
          <div className="mt-3 pt-3 border-t border-current/20">
            <div className="text-xs space-y-1 opacity-80">
              <div>Error ID: {id || 'Unknown'}</div>
              <div>Please contact support if this persists</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Compound component for managing multiple banners
export interface AlertBannerStackProps {
  alerts: (AlertBannerProps & { id: string })[];
  onDismiss?: (id?: string) => void;
  onAction?: (actionId: string, bannerId?: string) => void;
  maxVisible?: number;
  position?: 'top' | 'bottom';
  spacing?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AlertBannerStack({
  alerts = [],
  onDismiss,
  onAction,
  maxVisible = 3,
  position = 'top',
  spacing = 'md',
  className = ''
}: AlertBannerStackProps) {
  const visibleAlerts = alerts.slice(0, maxVisible);
  const hiddenCount = alerts.length - maxVisible;

  const spacingClasses = {
    sm: 'space-y-2',
    md: 'space-y-4',
    lg: 'space-y-6'
  };

  return (
    <div className={cn(
      spacingClasses[spacing],
      position === 'top' ? 'mb-6' : 'mt-6',
      className
    )}>
      {visibleAlerts.map((alert) => (
        <AlertBanner
          key={alert.id}
          {...alert}
          onDismiss={onDismiss}
          onAction={onAction}
          position={position}
        />
      ))}
      
      {hiddenCount > 0 && (
        <div className="text-center">
          <Button variant="ghost" size="sm" className="text-xs text-gray-500 dark:text-gray-400">
            +{hiddenCount} more alert{hiddenCount !== 1 ? 's' : ''}
          </Button>
        </div>
      )}
    </div>
  );
}