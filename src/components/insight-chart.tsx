import { Card } from '../ui/card';

interface DataPoint {
  label: string;
  value: number;
  confidence?: number;
  trend?: 'up' | 'down' | 'stable';
}

interface InsightChartProps {
  data: DataPoint[];
  title?: string;
  type?: 'bar' | 'trend' | 'gauge';
  maxValue?: number;
  thresholds?: {
    low: number;
    medium: number;
    high: number;
  };
  className?: string;
}

export function InsightChart({ 
  data, 
  title,
  type = 'bar',
  maxValue,
  thresholds,
  className = '' 
}: InsightChartProps) {
  const max = maxValue || Math.max(...data.map(d => d.value));
  
  const getBarColor = (value: number, confidence?: number) => {
    if (thresholds) {
      if (value >= thresholds.high) return 'bg-red-400';
      if (value >= thresholds.medium) return 'bg-yellow-400';
      return 'bg-green-400';
    }
    
    if (confidence) {
      if (confidence >= 0.8) return 'bg-blue-500';
      if (confidence >= 0.6) return 'bg-blue-300';
      return 'bg-blue-200';
    }
    
    return 'bg-slate-400';
  };

  const getTrendIcon = (trend?: string) => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      case 'stable': return '➡️';
      default: return '';
    }
  };

  const renderBarChart = () => (
    <div className="space-y-3">
      {data.map((item, index) => (
        <div key={index} className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-700">{item.label}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-slate-900">{item.value}</span>
              {item.trend && (
                <span className="text-xs">{getTrendIcon(item.trend)}</span>
              )}
            </div>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full transition-all duration-700 ease-out ${getBarColor(item.value, item.confidence)}`}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
          {item.confidence && (
            <div className="text-xs text-slate-500">
              Confidence: {Math.round(item.confidence * 100)}%
            </div>
          )}
        </div>
      ))}
    </div>
  );

  const renderTrendChart = () => (
    <div className="flex items-end justify-between h-32 gap-2">
      {data.map((item, index) => (
        <div key={index} className="flex-1 flex flex-col items-center">
          <div 
            className={`w-full transition-all duration-700 ease-out rounded-t ${getBarColor(item.value, item.confidence)}`}
            style={{ height: `${(item.value / max) * 100}%` }}
          />
          <div className="text-xs text-center mt-2 text-slate-600">
            {item.label}
          </div>
          <div className="text-xs font-mono text-slate-900">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );

  const renderGauge = () => {
    const primaryData = data[0];
    if (!primaryData) return null;

    const percentage = (primaryData.value / max) * 100;
    const strokeDasharray = 2 * Math.PI * 45;
    const strokeDashoffset = strokeDasharray - (strokeDasharray * percentage) / 100;

    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="relative w-32 h-32">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="transparent"
              stroke="#e2e8f0"
              strokeWidth="10"
            />
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="transparent"
              stroke={percentage >= 80 ? '#ef4444' : percentage >= 60 ? '#f59e0b' : '#10b981'}
              strokeWidth="10"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-slate-900">{primaryData.value}</span>
            {primaryData.confidence && (
              <span className="text-xs text-slate-500">{Math.round(primaryData.confidence * 100)}%</span>
            )}
          </div>
        </div>
        <div className="text-center">
          <div className="font-medium text-slate-900">{primaryData.label}</div>
        </div>
      </div>
    );
  };

  return (
    <Card className={`p-4 ${className}`}>
      {title && (
        <h3 className="font-semibold text-slate-900 mb-4">{title}</h3>
      )}
      
      {type === 'bar' && renderBarChart()}
      {type === 'trend' && renderTrendChart()}
      {type === 'gauge' && renderGauge()}
      
      {thresholds && (
        <div className="flex items-center gap-4 mt-4 pt-4 border-t text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-400 rounded-full" />
            <span>Low (&lt;{thresholds.medium})</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-400 rounded-full" />
            <span>Medium ({thresholds.medium}-{thresholds.high})</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-400 rounded-full" />
            <span>High (&gt;{thresholds.high})</span>
          </div>
        </div>
      )}
    </Card>
  );
}