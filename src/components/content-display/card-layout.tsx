import React, { useState, useMemo } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { 
  Grid, 
  List, 
  Eye, 
  Heart, 
  Share, 
  Bookmark, 
  MoreHorizontal, 
  Star,
  Clock,
  User,
  Tag,
  ArrowRight,
  ExternalLink,
  Zap
} from 'lucide-react';

export interface CardData {
  id: string;
  title: string;
  content?: string;
  image?: string;
  author?: string;
  date?: Date;
  tags?: string[];
  category?: string;
  status?: 'draft' | 'published' | 'archived';
  priority?: 'low' | 'medium' | 'high';
  metadata?: Record<string, any>;
  actions?: Array<{
    label: string;
    icon?: React.ComponentType<any>;
    onClick: () => void;
  }>;
}

export interface CardLayoutProps {
  cards: CardData[];
  className?: string;
  layout?: 'grid' | 'masonry' | 'list' | 'timeline';
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'sm' | 'md' | 'lg';
  cardSize?: 'sm' | 'md' | 'lg';
  showImages?: boolean;
  showAuthor?: boolean;
  showDate?: boolean;
  showTags?: boolean;
  showActions?: boolean;
  enableSearch?: boolean;
  enableFiltering?: boolean;
  enableSorting?: boolean;
  onCardClick?: (card: CardData) => void;
  onCardAction?: (cardId: string, action: string) => void;
  customCardRenderer?: (card: CardData) => React.ReactNode;
  loading?: boolean;
  emptyMessage?: string;
  aiEnhanced?: boolean;
  onAiRecommendation?: (cards: CardData[]) => Promise<string[]>;
}

export function CardLayout({
  cards,
  className,
  layout = 'grid',
  columns = 3,
  gap = 'md',
  cardSize = 'md',
  showImages = true,
  showAuthor = true,
  showDate = true,
  showTags = true,
  showActions = true,
  enableSearch = true,
  enableFiltering = true,
  enableSorting = true,
  onCardClick,
  onCardAction,
  customCardRenderer,
  loading = false,
  emptyMessage = 'No cards to display',
  aiEnhanced = false,
  onAiRecommendation
}: CardLayoutProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'date' | 'author'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewLayout, setViewLayout] = useState(layout);
  const [aiRecommendations, setAiRecommendations] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Get unique categories and statuses for filtering
  const categories = useMemo(() => 
    [...new Set(cards.map(card => card.category).filter(Boolean))],
    [cards]
  );
  
  const statuses = useMemo(() => 
    [...new Set(cards.map(card => card.status).filter(Boolean))],
    [cards]
  );

  // Filter and sort cards
  const processedCards = useMemo(() => {
    let filtered = cards;

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(card =>
        card.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.content?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(card => card.category === selectedCategory);
    }

    // Apply status filter
    if (selectedStatus) {
      filtered = filtered.filter(card => card.status === selectedStatus);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case 'title':
          aValue = a.title;
          bValue = b.title;
          break;
        case 'date':
          aValue = a.date?.getTime() || 0;
          bValue = b.date?.getTime() || 0;
          break;
        case 'author':
          aValue = a.author || '';
          bValue = b.author || '';
          break;
        default:
          return 0;
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [cards, searchTerm, selectedCategory, selectedStatus, sortBy, sortOrder]);

  // Handle AI recommendations
  const handleAiRecommendation = async () => {
    if (!onAiRecommendation) return;
    
    setIsAnalyzing(true);
    try {
      const recommendations = await onAiRecommendation(processedCards);
      setAiRecommendations(recommendations);
    } catch (error) {
      console.error('AI recommendation failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Get grid columns class
  const getGridClass = () => {
    const columnMap = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
      5: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
      6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6'
    };
    return columnMap[columns];
  };

  // Get gap class
  const getGapClass = () => {
    const gapMap = {
      sm: 'gap-2',
      md: 'gap-4',
      lg: 'gap-6'
    };
    return gapMap[gap];
  };

  // Render individual card
  const renderCard = (card: CardData, index: number) => {
    if (customCardRenderer) {
      return customCardRenderer(card);
    }

    const isRecommended = aiRecommendations.includes(card.id);

    return (
      <div
        key={card.id}
        className={cn(
          'bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group cursor-pointer',
          isRecommended && 'ring-2 ring-accent ring-opacity-50',
          cardSize === 'sm' && 'text-sm',
          cardSize === 'lg' && 'text-lg'
        )}
        onClick={() => onCardClick?.(card)}
      >
        {/* Image */}
        {showImages && card.image && (
          <div className="relative overflow-hidden">
            <img
              src={card.image}
              alt={card.title}
              className={cn(
                'w-full object-cover group-hover:scale-105 transition-transform duration-300',
                cardSize === 'sm' && 'h-32',
                cardSize === 'md' && 'h-48',
                cardSize === 'lg' && 'h-64'
              )}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = `data:image/svg+xml;base64,${btoa(`
                  <svg width="300" height="200" xmlns="http://www.w3.org/2000/svg">
                    <rect width="100%" height="100%" fill="#f3f4f6"/>
                    <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="14" fill="#6b7280" text-anchor="middle" dy="0.3em">
                      ${card.title}
                    </text>
                  </svg>
                `)}`;
              }}
            />
            {isRecommended && (
              <div className="absolute top-2 right-2">
                <div className="bg-accent text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  AI Pick
                </div>
              </div>
            )}
          </div>
        )}

        <div className={cn(
          'p-4',
          cardSize === 'sm' && 'p-3',
          cardSize === 'lg' && 'p-6'
        )}>
          {/* Header */}
          <div className="flex items-start justify-between mb-2">
            <h3 className={cn(
              'font-semibold line-clamp-2 flex-1',
              cardSize === 'sm' && 'text-sm',
              cardSize === 'md' && 'text-base',
              cardSize === 'lg' && 'text-lg'
            )}>
              {card.title}
            </h3>
            
            {showActions && card.actions && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {card.actions.map((action, actionIndex) => (
                  <Button
                    key={actionIndex}
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      action.onClick();
                      onCardAction?.(card.id, action.label);
                    }}
                  >
                    {action.icon && <action.icon className="h-4 w-4" />}
                  </Button>
                ))}
              </div>
            )}
          </div>

          {/* Content */}
          {card.content && (
            <p className={cn(
              'text-muted-foreground line-clamp-3 mb-3',
              cardSize === 'sm' && 'text-xs line-clamp-2',
              cardSize === 'lg' && 'text-base line-clamp-4'
            )}>
              {card.content}
            </p>
          )}

          {/* Tags */}
          {showTags && card.tags && card.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {card.tags.slice(0, 3).map((tag, tagIndex) => (
                <span
                  key={tagIndex}
                  className={cn(
                    'bg-muted px-2 py-1 rounded-full text-xs',
                    cardSize === 'sm' && 'text-xs px-1.5 py-0.5'
                  )}
                >
                  {tag}
                </span>
              ))}
              {card.tags.length > 3 && (
                <span className="text-xs text-muted-foreground">+{card.tags.length - 3} more</span>
              )}
            </div>
          )}

          {/* Meta info */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              {showAuthor && card.author && (
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {card.author}
                </span>
              )}
              {showDate && card.date && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {card.date.toLocaleDateString()}
                </span>
              )}
            </div>

            {card.status && (
              <span className={cn(
                'px-2 py-1 rounded-full text-xs',
                card.status === 'published' && 'bg-green-100 text-green-800',
                card.status === 'draft' && 'bg-yellow-100 text-yellow-800',
                card.status === 'archived' && 'bg-gray-100 text-gray-800'
              )}>
                {card.status}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        <span className="ml-2">Loading cards...</span>
      </div>
    );
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Search */}
          {enableSearch && (
            <div className="relative">
              <input
                type="text"
                placeholder="Search cards..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-4 py-2 text-sm border rounded-md w-64"
              />
              <div className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground">
                🔍
              </div>
            </div>
          )}

          {/* Filters */}
          {enableFiltering && (
            <div className="flex gap-2">
              {categories.length > 0 && (
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-sm border rounded-md px-3 py-2"
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              )}

              {statuses.length > 0 && (
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="text-sm border rounded-md px-3 py-2"
                >
                  <option value="">All Statuses</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* AI Recommendations */}
          {aiEnhanced && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleAiRecommendation}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
            </Button>
          )}

          {/* Sort */}
          {enableSorting && (
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field as any);
                setSortOrder(order as any);
              }}
              className="text-sm border rounded-md px-3 py-2"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="title-asc">Title A-Z</option>
              <option value="title-desc">Title Z-A</option>
              <option value="author-asc">Author A-Z</option>
              <option value="author-desc">Author Z-A</option>
            </select>
          )}

          {/* Layout toggle */}
          <div className="flex items-center border rounded-md">
            <Button
              size="sm"
              variant={viewLayout === 'grid' ? 'default' : 'ghost'}
              onClick={() => setViewLayout('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={viewLayout === 'list' ? 'default' : 'ghost'}
              onClick={() => setViewLayout('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results count */}
      {processedCards.length > 0 && (
        <div className="text-sm text-muted-foreground">
          {processedCards.length} {processedCards.length === 1 ? 'card' : 'cards'}
          {searchTerm && ` matching "${searchTerm}"`}
          {aiRecommendations.length > 0 && (
            <span className="ml-2 text-accent">
              • {aiRecommendations.length} AI recommended
            </span>
          )}
        </div>
      )}

      {/* Cards */}
      {processedCards.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="text-4xl mb-4">📭</div>
          <p className="text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        <div className={cn(
          viewLayout === 'grid' && `grid ${getGridClass()} ${getGapClass()}`,
          viewLayout === 'list' && 'space-y-4',
          viewLayout === 'masonry' && 'columns-1 md:columns-2 lg:columns-3 gap-4',
          viewLayout === 'timeline' && 'space-y-6'
        )}>
          {processedCards.map(renderCard)}
        </div>
      )}
    </div>
  );
}