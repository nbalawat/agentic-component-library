import React, { useState, useEffect, useRef } from 'react';
import { cn } from '../../ui/utils';

interface MasonryItem {
  id: string;
  content: React.ReactNode;
  height?: number;
  aspectRatio?: number;
}

interface MasonryLayoutProps {
  items: MasonryItem[];
  columns?: number;
  gap?: number;
  responsive?: {
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  className?: string;
}

export const MasonryLayout: React.FC<MasonryLayoutProps> = ({
  items,
  columns = 3,
  gap = 16,
  responsive,
  className
}) => {
  const [currentColumns, setCurrentColumns] = useState(columns);
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnHeights, setColumnHeights] = useState<number[]>([]);

  useEffect(() => {
    const updateColumns = () => {
      if (!responsive) return;
      
      const width = window.innerWidth;
      if (width >= 1280 && responsive.xl) setCurrentColumns(responsive.xl);
      else if (width >= 1024 && responsive.lg) setCurrentColumns(responsive.lg);
      else if (width >= 768 && responsive.md) setCurrentColumns(responsive.md);
      else if (width >= 640 && responsive.sm) setCurrentColumns(responsive.sm);
      else setCurrentColumns(columns);
    };

    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, [columns, responsive]);

  useEffect(() => {
    setColumnHeights(new Array(currentColumns).fill(0));
  }, [currentColumns]);

  // Calculate all item positions without causing re-renders
  const calculateLayout = () => {
    const tempColumnHeights = new Array(currentColumns).fill(0);
    const itemPositions: Array<{
      position: 'absolute';
      left: string;
      top: number;
      width: string;
      transition: string;
    }> = [];

    items.forEach((item) => {
      // Find shortest column
      let shortestIndex = 0;
      let shortestHeight = tempColumnHeights[0];
      
      for (let i = 1; i < tempColumnHeights.length; i++) {
        if (tempColumnHeights[i] < shortestHeight) {
          shortestHeight = tempColumnHeights[i];
          shortestIndex = i;
        }
      }

      const columnWidth = `calc((100% - ${(currentColumns - 1) * gap}px) / ${currentColumns})`;
      const left = `calc(${shortestIndex} * (${columnWidth} + ${gap}px))`;
      const top = tempColumnHeights[shortestIndex];
      
      // Calculate item height
      const itemHeight = item.height || 200;
      tempColumnHeights[shortestIndex] += itemHeight + gap;

      itemPositions.push({
        position: 'absolute' as const,
        left,
        top,
        width: columnWidth,
        transition: 'all 0.3s ease'
      });
    });

    return { itemPositions, finalColumnHeights: tempColumnHeights };
  };

  const { itemPositions, finalColumnHeights } = calculateLayout();
  const containerHeight = Math.max(...finalColumnHeights);

  return (
    <div 
      ref={containerRef}
      className={cn("relative w-full", className)}
      style={{ height: `${containerHeight}px` }}
    >
      {items.map((item, index) => {
        return (
          <div
            key={item.id}
            className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
            style={itemPositions[index]}
          >
            {item.content}
          </div>
        );
      })}
    </div>
  );
};

// Masonry Card Component
interface MasonryCardProps {
  image?: string;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  height?: number;
  className?: string;
}

export const MasonryCard: React.FC<MasonryCardProps> = ({
  image,
  title,
  description,
  children,
  height,
  className
}) => (
  <div 
    className={cn("overflow-hidden", className)}
    style={{ height: height ? `${height}px` : 'auto' }}
  >
    {image && (
      <div className="w-full h-48 bg-gray-200 bg-cover bg-center" style={{ backgroundImage: `url(${image})` }} />
    )}
    <div className="p-4">
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>}
      {description && <p className="text-gray-600 text-sm mb-4">{description}</p>}
      {children}
    </div>
  </div>
);

// CSS Grid Masonry Alternative (for better performance with many items)
interface CSSMasonryLayoutProps {
  children: React.ReactNode;
  columns?: number;
  gap?: string;
  className?: string;
}

export const CSSMasonryLayout: React.FC<CSSMasonryLayoutProps> = ({
  children,
  columns = 3,
  gap = '1rem',
  className
}) => {
  return (
    <div
      className={cn(className)}
      style={{
        columnCount: columns,
        columnGap: gap,
        columnFill: 'balance'
      }}
    >
      {React.Children.map(children, (child, index) => (
        <div
          key={index}
          style={{
            breakInside: 'avoid',
            marginBottom: gap
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
};

// Pinterest-style Masonry with infinite scroll capability
interface InfiniteScrollMasonryProps {
  items: MasonryItem[];
  loadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
  columns?: number;
  gap?: number;
  className?: string;
}

export const InfiniteScrollMasonry: React.FC<InfiniteScrollMasonryProps> = ({
  items,
  loadMore,
  hasMore = false,
  loading = false,
  columns = 3,
  gap = 16,
  className
}) => {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loadMore || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observerRef.current = observer;

    if (loadingRef.current) {
      observer.observe(loadingRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMore, hasMore, loading]);

  return (
    <div className={className}>
      <MasonryLayout items={items} columns={columns} gap={gap} />
      
      {hasMore && (
        <div ref={loadingRef} className="py-8 text-center">
          {loading ? (
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          ) : (
            <p className="text-gray-500">Load more items...</p>
          )}
        </div>
      )}
    </div>
  );
};