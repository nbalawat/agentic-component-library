import React, { useState } from 'react';
import { cn } from '../../ui/utils';
import { ChevronDown, Search } from 'lucide-react';

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
  defaultOpen?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  type?: 'single' | 'multiple';
  enableSearch?: boolean;
  className?: string;
}

export function Accordion({ items, type = 'multiple', enableSearch = false, className }: AccordionProps) {
  const [openItems, setOpenItems] = useState<Set<string>>(
    new Set(items.filter(item => item.defaultOpen).map(item => item.id))
  );
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = enableSearch && searchTerm
    ? items.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : items;

  const toggleItem = (id: string) => {
    setOpenItems(prev => {
      const newSet = new Set(prev);
      if (type === 'single') {
        newSet.clear();
        if (!prev.has(id)) newSet.add(id);
      } else {
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
      }
      return newSet;
    });
  };

  return (
    <div className={cn('space-y-2', className)}>
      {enableSearch && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search accordion items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-md"
          />
        </div>
      )}

      {filteredItems.map((item) => {
        const isOpen = openItems.has(item.id);
        
        return (
          <div key={item.id} className="border rounded-lg overflow-hidden">
            <button
              onClick={() => !item.disabled && toggleItem(item.id)}
              disabled={item.disabled}
              className={cn(
                'w-full flex items-center justify-between p-4 text-left bg-white hover:bg-muted/20 transition-colors',
                item.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              <span className="font-medium">{item.title}</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 transition-transform',
                  isOpen && 'transform rotate-180'
                )}
              />
            </button>
            
            {isOpen && (
              <div className="p-4 border-t bg-muted/5">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}