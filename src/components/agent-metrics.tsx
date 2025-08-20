import { Card } from '../ui/card';
import { ConfidenceIndicator } from './confidence-indicator';

interface MetricItem {
  id: string;
  label: string;
  value: string | number;
  change?: number; // percentage change
  trend?: 'up' | 'down' | 'stable';
  confidence?: number;
  format?: 'number' | 'percentage' | 'currency' | 'time';
}

interface AgentMetricsProps {
  metrics: MetricItem[];
  title?: string;
  layout?: 'grid' | 'list';
  columns?: 2 | 3 | 4;
  className?: string;
}

export function AgentMetrics({ 
  metrics, 
  title = "Key Metrics",
  layout = 'grid',
  columns = 2,
  className = '' 
}: AgentMetricsProps) {
  const formatValue = (value: string | number, format?: string) => {
    if (typeof value === 'string') return value;
    
    switch (format) {
      case 'percentage':
        return `${value}%`;
      case 'currency':
        return new Intl.NumberFormat('en-US', { 
          style: 'currency', 
          currency: 'USD' 
        }).format(value);
      case 'time':
        return `${value}s`;
      default:
        return new Intl.NumberFormat().format(value);
    }
  };

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
      default: return '';
    }
  };

  const getTrendColor = (change?: number) => {
    if (!change) return 'text-slate-500';
    return change > 0 ? 'text-green-600' : 'text-red-600';
  };

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4'
  };

  return (
    <Card className={className}>
      {title && (
        <div className="p-4 pb-0">
          <h3 className="font-semibold text-slate-900">{title}</h3>
        </div>
      )}
      
      <div className={`p-4 ${
        layout === 'grid' 
          ? `grid ${gridCols[columns]} gap-4` 
          : 'space-y-3'
      }`}>
        {metrics.map((metric) => (
          <div key={metric.id} className={`${
            layout === 'list' ? 'flex items-center justify-between p-3 bg-slate-50 rounded-lg' : 'text-center'
          }`}>
            <div className={layout === 'list' ? '' : 'space-y-1'}>
              <div className={`text-sm text-slate-600 ${layout === 'list' ? '' : 'mb-1'}`}>
                {metric.label}
              </div>
              
              <div className={`font-bold ${layout === 'list' ? 'text-right' : 'text-2xl text-slate-900'}`}>
                {formatValue(metric.value, metric.format)}
              </div>
              
              <div className="flex items-center gap-2 text-xs">
                {metric.change !== undefined && (
                  <span className={`font-medium ${getTrendColor(metric.change)}`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                )}
                
                {metric.trend && (
                  <span className="opacity-60">
                    {getTrendIcon(metric.trend)}
                  </span>
                )}
                
                {metric.confidence && (
                  <ConfidenceIndicator 
                    confidence={metric.confidence} 
                    size="sm"
                    showLabel={false}
                  />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}