import React, { useState, useEffect } from 'react';
import { cn } from '../../ui/utils';

type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface ResponsiveLayoutProps {
  children: React.ReactNode;
  breakpoint?: Breakpoint;
  mobileLayout?: React.ReactNode;
  tabletLayout?: React.ReactNode;
  desktopLayout?: React.ReactNode;
  className?: string;
}

const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536
};

export const ResponsiveLayout: React.FC<ResponsiveLayoutProps> = ({
  children,
  breakpoint = 'md',
  mobileLayout,
  tabletLayout,
  desktopLayout,
  className
}) => {
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      setIsMobile(width < breakpoints.md);
      setIsTablet(width >= breakpoints.md && width < breakpoints.lg);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCurrentLayout = () => {
    if (isMobile && mobileLayout) return mobileLayout;
    if (isTablet && tabletLayout) return tabletLayout;
    if (!isMobile && !isTablet && desktopLayout) return desktopLayout;
    return children;
  };

  return (
    <div className={cn("w-full", className)}>
      {getCurrentLayout()}
    </div>
  );
};

// Hook for responsive behavior
export const useResponsive = () => {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1024,
    height: typeof window !== 'undefined' ? window.innerHeight : 768
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    width: windowSize.width,
    height: windowSize.height,
    isMobile: windowSize.width < breakpoints.md,
    isTablet: windowSize.width >= breakpoints.md && windowSize.width < breakpoints.lg,
    isDesktop: windowSize.width >= breakpoints.lg,
    isSmallScreen: windowSize.width < breakpoints.lg,
    breakpoint: Object.entries(breakpoints).find(([_, width]) => 
      windowSize.width >= width
    )?.[0] as Breakpoint || 'sm'
  };
};

// Responsive Grid Component
interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
    '2xl'?: number;
  };
  gap?: string | number;
  className?: string;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  cols = { sm: 1, md: 2, lg: 3, xl: 4 },
  gap = 4,
  className
}) => {
  const { breakpoint } = useResponsive();
  const currentCols = cols[breakpoint] || cols.sm || 1;
  
  const gridClass = `grid-cols-${currentCols}`;
  const gapClass = typeof gap === 'number' ? `gap-${gap}` : '';

  return (
    <div 
      className={cn('grid', gridClass, gapClass, className)}
      style={typeof gap === 'string' ? { gap } : {}}
    >
      {children}
    </div>
  );
};

// Responsive Stack Component
interface ResponsiveStackProps {
  children: React.ReactNode;
  direction?: {
    sm?: 'row' | 'column';
    md?: 'row' | 'column';
    lg?: 'row' | 'column';
    xl?: 'row' | 'column';
    '2xl'?: 'row' | 'column';
  };
  spacing?: string | number;
  className?: string;
}

export const ResponsiveStack: React.FC<ResponsiveStackProps> = ({
  children,
  direction = { sm: 'column', md: 'row' },
  spacing = 4,
  className
}) => {
  const { breakpoint, isMobile } = useResponsive();
  const currentDirection = direction[breakpoint] || direction.sm || 'column';
  
  const directionClass = currentDirection === 'row' ? 'flex-row' : 'flex-col';
  const spacingClass = typeof spacing === 'number' ? `gap-${spacing}` : '';

  return (
    <div 
      className={cn('flex', directionClass, spacingClass, className)}
      style={typeof spacing === 'string' ? { gap: spacing } : {}}
    >
      {children}
    </div>
  );
};

// Responsive Container
interface ResponsiveContainerProps {
  children: React.ReactNode;
  maxWidth?: {
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
  padding?: {
    sm?: string;
    md?: string;
    lg?: string;
    xl?: string;
    '2xl'?: string;
  };
  className?: string;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  maxWidth = { sm: '100%', md: '768px', lg: '1024px', xl: '1280px' },
  padding = { sm: '1rem', md: '1.5rem', lg: '2rem' },
  className
}) => {
  const { breakpoint } = useResponsive();
  
  const currentMaxWidth = maxWidth[breakpoint] || maxWidth.sm || '100%';
  const currentPadding = padding[breakpoint] || padding.sm || '1rem';

  return (
    <div 
      className={cn('mx-auto w-full', className)}
      style={{
        maxWidth: currentMaxWidth,
        padding: currentPadding
      }}
    >
      {children}
    </div>
  );
};