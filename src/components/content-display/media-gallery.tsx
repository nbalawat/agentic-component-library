import React, { useState } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { X, ChevronLeft, ChevronRight, ZoomIn, Download } from 'lucide-react';

export interface MediaItem {
  id: string;
  src: string;
  alt?: string;
  type: 'image' | 'video';
  thumbnail?: string;
}

export interface MediaGalleryProps {
  items: MediaItem[];
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}

export function MediaGallery({ items, columns = 3, className }: MediaGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const openLightbox = (index: number) => {
    setSelectedIndex(index);
  };

  const closeLightbox = () => {
    setSelectedIndex(null);
  };

  const goToPrevious = () => {
    if (selectedIndex !== null && selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  const goToNext = () => {
    if (selectedIndex !== null && selectedIndex < items.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  };

  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
  };

  const selectedItem = selectedIndex !== null ? items[selectedIndex] : null;

  return (
    <>
      <div className={cn(`grid ${columnClasses[columns]} gap-4`, className)}>
        {items.map((item, index) => (
          <div
            key={item.id}
            className="relative aspect-square overflow-hidden rounded-lg cursor-pointer group"
            onClick={() => openLightbox(index)}
          >
            <img
              src={item.thumbnail || item.src}
              alt={item.alt}
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = `data:image/svg+xml;base64,${btoa(`
                  <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100%" height="100%" fill="#f3f4f6"/>
                    <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="16" fill="#6b7280" text-anchor="middle" dy="0.3em">
                      ${item.alt || 'Image'}
                    </text>
                  </svg>
                `)}`;
              }}
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <ZoomIn className="h-6 w-6 text-white" />
            </div>
            {item.type === 'video' && (
              <div className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                VIDEO
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center">
          <Button
            size="sm"
            variant="ghost"
            className="absolute top-4 right-4 text-white hover:bg-white/20"
            onClick={closeLightbox}
          >
            <X className="h-6 w-6" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
            onClick={goToPrevious}
            disabled={selectedIndex === 0}
          >
            <ChevronLeft className="h-8 w-8" />
          </Button>

          <Button
            size="sm"
            variant="ghost"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20"
            onClick={goToNext}
            disabled={selectedIndex === items.length - 1}
          >
            <ChevronRight className="h-8 w-8" />
          </Button>

          <div className="max-w-[90vw] max-h-[90vh]">
            {selectedItem.type === 'image' ? (
              <img
                src={selectedItem.src}
                alt={selectedItem.alt}
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <video
                src={selectedItem.src}
                controls
                className="max-w-full max-h-full"
              />
            )}
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-center">
            <p className="text-sm mb-2">{selectedItem.alt}</p>
            <p className="text-xs opacity-70">
              {selectedIndex! + 1} of {items.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
}