import React, { useState } from 'react';
import { cn } from '../../ui/utils';

interface AppShellProps {
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  sidebarCollapsed?: boolean;
  className?: string;
}

export const AppShell: React.FC<AppShellProps> = ({
  sidebar,
  header,
  footer,
  children,
  sidebarCollapsed = false,
  className
}) => {
  return (
    <div className={cn("min-h-screen flex flex-col", className)}>
      {header && (
        <header className="flex-shrink-0 z-30 border-b bg-white">
          {header}
        </header>
      )}
      <div className="flex flex-1 overflow-hidden">
        {sidebar && (
          <aside className={cn(
            "flex-shrink-0 border-r bg-gray-50 transition-all duration-200",
            sidebarCollapsed ? "w-16" : "w-64"
          )}>
            {sidebar}
          </aside>
        )}
        <main className="flex-1 overflow-auto p-6 bg-gray-50">
          {children}
        </main>
      </div>
      {footer && (
        <footer className="flex-shrink-0 border-t bg-white">
          {footer}
        </footer>
      )}
    </div>
  );
};