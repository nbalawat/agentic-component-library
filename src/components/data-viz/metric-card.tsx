interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  trend?: 'up' | 'down' | 'stable';
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
  format?: 'number' | 'percentage' | 'currency' | 'time';
  icon?: string;
  subtitle?: string;
  loading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function MetricCard({
  title,
  value,
  change,
  changeLabel,
  trend,
  color = 'blue',
  format = 'number',
  icon,
  subtitle,
  loading = false,
  size = 'md',
  className = ''
}: MetricCardProps) {
  const formatValue = (val: string | number) => {
    if (typeof val === 'string') return val;
    
    switch (format) {
      case 'percentage':
        return `${val}%`;
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD'
        }).format(val);
      case 'time':
        return `${val}s`;
      default:
        return new Intl.NumberFormat().format(val);
    }
  };

  const colorClasses = {
    blue: 'border-blue-200 bg-blue-50',
    green: 'border-green-200 bg-green-50',
    red: 'border-red-200 bg-red-50',
    yellow: 'border-yellow-200 bg-yellow-50',
    purple: 'border-purple-200 bg-purple-50'
  };

  const valueColorClasses = {
    blue: 'text-blue-700',
    green: 'text-green-700',
    red: 'text-red-700',
    yellow: 'text-yellow-700',
    purple: 'text-purple-700'
  };

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  const valueSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl'
  };

  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return '📈';
      case 'down': return '📉';
      case 'stable': return '➡️';
      default: return '';
    }
  };

  const getChangeColor = () => {
    if (!change) return 'text-gray-500';
    return change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-500';
  };

  if (loading) {
    return (
      <div className={`border rounded-lg ${sizeClasses[size]} ${colorClasses[color]} animate-pulse ${className}`}>
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          <div className="h-8 bg-gray-300 rounded w-1/2"></div>
          <div className="h-3 bg-gray-300 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={`border rounded-lg ${sizeClasses[size]} ${colorClasses[color]} transition-all duration-200 hover:shadow-md ${className}`}>
      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-600">{title}</h3>
          {icon && <span className="text-lg">{icon}</span>}
        </div>

        {/* Value */}
        <div className={`${valueSizeClasses[size]} font-bold ${valueColorClasses[color]}`}>
          {formatValue(value)}
        </div>

        {/* Subtitle */}
        {subtitle && (
          <div className="text-xs text-gray-500">{subtitle}</div>
        )}

        {/* Change indicator */}
        {(change !== undefined || trend) && (
          <div className="flex items-center justify-between">
            {change !== undefined && (
              <div className={`flex items-center gap-1 text-sm ${getChangeColor()}`}>
                <span>
                  {change > 0 ? '+' : ''}{change}%
                </span>
                {changeLabel && (
                  <span className="text-gray-500">{changeLabel}</span>
                )}
              </div>
            )}
            {trend && (
              <span className="text-sm">{getTrendIcon()}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}