import React, { useState, useMemo, useCallback, useRef } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';
import { 
  Search, 
  Filter, 
  SortAsc, 
  SortDesc, 
  Download, 
  RefreshCw, 
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  EyeOff,
  MoreHorizontal,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  ArrowUpDown,
  Grid,
  List,
  BarChart3,
  Zap
} from 'lucide-react';

export interface DataGridColumn {
  id: string;
  header: string;
  accessor: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  type?: 'text' | 'number' | 'date' | 'boolean' | 'custom';
  formatter?: (value: any, row: any) => React.ReactNode;
  filter?: 'text' | 'select' | 'range' | 'date' | 'custom';
  filterOptions?: string[];
  hidden?: boolean;
  pinned?: 'left' | 'right';
  resizable?: boolean;
  editable?: boolean;
  validator?: (value: any) => string | null;
}

export interface DataGridProps {
  data: any[];
  columns: DataGridColumn[];
  className?: string;
  height?: number;
  pageSize?: number;
  enablePagination?: boolean;
  enableSearch?: boolean;
  enableFiltering?: boolean;
  enableSorting?: boolean;
  enableExport?: boolean;
  enableColumnResize?: boolean;
  enableColumnReorder?: boolean;
  enableRowSelection?: boolean;
  enableInlineEdit?: boolean;
  enableVirtualization?: boolean;
  loading?: boolean;
  error?: string;
  title?: string;
  onRowSelect?: (selectedRows: any[]) => void;
  onRowClick?: (row: any, index: number) => void;
  onCellEdit?: (rowId: string, columnId: string, value: any) => void;
  onExport?: (data: any[], format: 'csv' | 'json' | 'excel') => void;
  onRefresh?: () => void;
  customActions?: React.ReactNode;
  aiEnabled?: boolean;
  onAiAnalysis?: (data: any[]) => Promise<string>;
  striped?: boolean;
  bordered?: boolean;
  compact?: boolean;
}

interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

interface FilterConfig {
  [key: string]: any;
}

export function DataGrid({
  data,
  columns,
  className,
  height = 400,
  pageSize = 10,
  enablePagination = true,
  enableSearch = true,
  enableFiltering = true,
  enableSorting = true,
  enableExport = true,
  enableColumnResize = false,
  enableColumnReorder = false,
  enableRowSelection = false,
  enableInlineEdit = false,
  enableVirtualization = false,
  loading = false,
  error,
  title,
  onRowSelect,
  onRowClick,
  onCellEdit,
  onExport,
  onRefresh,
  customActions,
  aiEnabled = false,
  onAiAnalysis,
  striped = true,
  bordered = true,
  compact = false
}: DataGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);
  const [filters, setFilters] = useState<FilterConfig>({});
  const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());
  const [editingCell, setEditingCell] = useState<{ row: number; column: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'list'>('table');
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);

  // Memoized filtered and sorted data
  const processedData = useMemo(() => {
    let result = [...data];

    // Apply search
    if (searchTerm) {
      result = result.filter(row =>
        columns.some(column => {
          if (!column.searchable) return false;
          const value = row[column.accessor];
          return String(value).toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, filterValue]) => {
      if (filterValue !== undefined && filterValue !== '') {
        result = result.filter(row => {
          const cellValue = row[key];
          const column = columns.find(col => col.accessor === key);
          
          if (!column) return true;
          
          switch (column.type) {
            case 'number':
              return Number(cellValue) === Number(filterValue);
            case 'boolean':
              return Boolean(cellValue) === Boolean(filterValue);
            default:
              return String(cellValue).toLowerCase().includes(String(filterValue).toLowerCase());
          }
        });
      }
    });

    // Apply sorting
    if (sortConfig) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [data, searchTerm, filters, sortConfig, columns]);

  // Pagination
  const totalPages = Math.ceil(processedData.length / pageSize);
  const paginatedData = enablePagination 
    ? processedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : processedData;

  // Visible columns
  const visibleColumns = useMemo(() => 
    columns.filter(col => !hiddenColumns.has(col.id)),
    [columns, hiddenColumns]
  );

  // Handle sorting
  const handleSort = useCallback((columnId: string) => {
    setSortConfig(prevConfig => {
      if (prevConfig?.key === columnId) {
        return prevConfig.direction === 'asc' 
          ? { key: columnId, direction: 'desc' }
          : null;
      }
      return { key: columnId, direction: 'asc' };
    });
  }, []);

  // Handle row selection
  const handleRowSelect = useCallback((rowIndex: number, isSelected: boolean) => {
    setSelectedRows(prev => {
      const newSelection = new Set(prev);
      if (isSelected) {
        newSelection.add(rowIndex);
      } else {
        newSelection.delete(rowIndex);
      }
      
      const selectedData = Array.from(newSelection).map(index => processedData[index]);
      onRowSelect?.(selectedData);
      
      return newSelection;
    });
  }, [processedData, onRowSelect]);

  // Handle select all
  const handleSelectAll = useCallback((isSelected: boolean) => {
    if (isSelected) {
      const allIndexes = new Set(paginatedData.map((_, index) => index));
      setSelectedRows(allIndexes);
      onRowSelect?.(paginatedData);
    } else {
      setSelectedRows(new Set());
      onRowSelect?.([]);
    }
  }, [paginatedData, onRowSelect]);

  // Handle inline editing
  const handleCellEdit = useCallback((rowIndex: number, columnId: string) => {
    const row = paginatedData[rowIndex];
    const value = row[columns.find(col => col.id === columnId)?.accessor || ''];
    setEditingCell({ row: rowIndex, column: columnId });
    setEditValue(String(value));
  }, [paginatedData, columns]);

  const handleEditSave = useCallback(() => {
    if (!editingCell) return;
    
    const column = columns.find(col => col.id === editingCell.column);
    if (column?.validator) {
      const error = column.validator(editValue);
      if (error) {
        alert(error);
        return;
      }
    }
    
    const row = paginatedData[editingCell.row];
    onCellEdit?.(row.id, editingCell.column, editValue);
    setEditingCell(null);
  }, [editingCell, editValue, columns, paginatedData, onCellEdit]);

  // Handle export
  const handleExport = useCallback((format: 'csv' | 'json' | 'excel') => {
    onExport?.(processedData, format);
  }, [processedData, onExport]);

  // Handle AI analysis
  const handleAiAnalysis = useCallback(async () => {
    if (!onAiAnalysis) return;
    
    setIsAnalyzing(true);
    try {
      const insights = await onAiAnalysis(processedData);
      setAiInsights(insights);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [processedData, onAiAnalysis]);

  // Render cell content
  const renderCell = (row: any, column: DataGridColumn, rowIndex: number) => {
    const value = row[column.accessor];
    const isEditing = editingCell?.row === rowIndex && editingCell?.column === column.id;

    if (isEditing && enableInlineEdit && column.editable) {
      return (
        <div className="flex items-center gap-1">
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="flex-1 px-2 py-1 text-sm border rounded"
            autoFocus
          />
          <Button size="sm" onClick={handleEditSave}>
            <Check className="h-3 w-3" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEditingCell(null)}>
            <X className="h-3 w-3" />
          </Button>
        </div>
      );
    }

    if (column.formatter) {
      return column.formatter(value, row);
    }

    return (
      <div 
        className={cn(
          'truncate',
          enableInlineEdit && column.editable && 'cursor-pointer hover:bg-muted/20 p-1 rounded'
        )}
        onClick={() => enableInlineEdit && column.editable && handleCellEdit(rowIndex, column.id)}
      >
        {String(value)}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        <span className="ml-2">Loading data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <div className="text-red-500 mb-2">Error loading data</div>
        <p className="text-muted-foreground mb-4">{error}</p>
        {onRefresh && (
          <Button onClick={onRefresh}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={cn('bg-white border rounded-lg shadow-sm', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Grid className="h-4 w-4 text-muted-foreground" />
          {title && <h3 className="font-semibold">{title}</h3>}
          <span className="text-sm text-muted-foreground">
            {processedData.length} {processedData.length === 1 ? 'row' : 'rows'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          {enableSearch && (
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-4 py-2 text-sm border rounded-md w-48"
              />
            </div>
          )}

          {/* View mode toggle */}
          <div className="flex items-center border rounded-md">
            <Button
              size="sm"
              variant={viewMode === 'table' ? 'default' : 'ghost'}
              onClick={() => setViewMode('table')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {/* AI Analysis */}
          {aiEnabled && (
            <Button
              size="sm"
              variant="ghost"
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
            </Button>
          )}

          {/* Export */}
          {enableExport && (
            <div className="relative group">
              <Button size="sm" variant="ghost">
                <Download className="h-4 w-4" />
              </Button>
              <div className="absolute right-0 top-full mt-1 bg-white border rounded-md shadow-lg py-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={() => handleExport('csv')}
                  className="block w-full px-3 py-1 text-sm hover:bg-muted text-left"
                >
                  Export as CSV
                </button>
                <button
                  onClick={() => handleExport('json')}
                  className="block w-full px-3 py-1 text-sm hover:bg-muted text-left"
                >
                  Export as JSON
                </button>
              </div>
            </div>
          )}

          {onRefresh && (
            <Button size="sm" variant="ghost" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          )}

          {customActions}
        </div>
      </div>

      {/* Table */}
      <div 
        ref={tableRef}
        className="overflow-auto"
        style={{ height }}
      >
        <table className={cn(
          'w-full',
          striped && 'divide-y divide-border',
          bordered && 'border-collapse'
        )}>
          <thead className="bg-muted/20 sticky top-0 z-10">
            <tr>
              {enableRowSelection && (
                <th className="w-12 px-3 py-2">
                  <input
                    type="checkbox"
                    checked={selectedRows.size === paginatedData.length && paginatedData.length > 0}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  />
                </th>
              )}
              {visibleColumns.map((column) => (
                <th
                  key={column.id}
                  className={cn(
                    'px-3 py-2 text-left text-sm font-medium text-muted-foreground',
                    column.sortable && 'cursor-pointer hover:bg-muted/40 select-none'
                  )}
                  style={{ 
                    width: columnWidths[column.id] || column.width,
                    minWidth: column.minWidth,
                    maxWidth: column.maxWidth 
                  }}
                  onClick={() => column.sortable && handleSort(column.accessor)}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.header}</span>
                    {column.sortable && (
                      <div className="flex flex-col">
                        {sortConfig?.key === column.accessor ? (
                          sortConfig.direction === 'asc' ? (
                            <SortAsc className="h-3 w-3" />
                          ) : (
                            <SortDesc className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-50" />
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Column filter */}
                  {enableFiltering && column.filterable && (
                    <div className="mt-1">
                      <input
                        type="text"
                        placeholder="Filter..."
                        className="w-full px-2 py-1 text-xs border rounded"
                        value={filters[column.accessor] || ''}
                        onChange={(e) => setFilters(prev => ({
                          ...prev,
                          [column.accessor]: e.target.value
                        }))}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          
          <tbody className="divide-y divide-border">
            {paginatedData.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={cn(
                  'hover:bg-muted/20 transition-colors',
                  selectedRows.has(rowIndex) && 'bg-accent/10',
                  onRowClick && 'cursor-pointer',
                  striped && rowIndex % 2 === 0 && 'bg-muted/5'
                )}
                onClick={() => onRowClick?.(row, rowIndex)}
              >
                {enableRowSelection && (
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selectedRows.has(rowIndex)}
                      onChange={(e) => handleRowSelect(rowIndex, e.target.checked)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                )}
                {visibleColumns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      'px-3 py-2 text-sm',
                      compact ? 'py-1' : 'py-2'
                    )}
                  >
                    {renderCell(row, column, rowIndex)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* AI Insights */}
      {aiInsights && (
        <div className="p-4 border-t bg-accent/5">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              AI Insights
            </h4>
            <Button size="sm" variant="ghost" onClick={() => setAiInsights(null)}>
              ×
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">{aiInsights}</p>
        </div>
      )}

      {/* Pagination */}
      {enablePagination && totalPages > 1 && (
        <div className="flex items-center justify-between p-4 border-t">
          <div className="text-sm text-muted-foreground">
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, processedData.length)} of {processedData.length} entries
          </div>
          
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <span className="px-3 py-1 text-sm">
              {currentPage} of {totalPages}
            </span>
            
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}