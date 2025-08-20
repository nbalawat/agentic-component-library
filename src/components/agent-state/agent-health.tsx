interface HealthMetric {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  value?: string;
  description?: string;
}

interface AgentHealthProps {
  metrics: HealthMetric[];
  overallStatus?: 'healthy' | 'warning' | 'critical';
  compact?: boolean;
  className?: string;
}

export function AgentHealth({ 
  metrics, 
  overallStatus,
  compact = false,
  className = '' 
}: AgentHealthProps) {
  const getOverallStatus = () => {
    if (overallStatus) return overallStatus;
    if (metrics.some(m => m.status === 'critical')) return 'critical';
    if (metrics.some(m => m.status === 'warning')) return 'warning';
    return 'healthy';
  };

  const statusConfig = {
    healthy: {
      color: 'text-green-600',
      bg: 'bg-green-100',
      icon: '💚',
      label: 'Healthy'
    },
    warning: {
      color: 'text-yellow-600',
      bg: 'bg-yellow-100',
      icon: '💛',
      label: 'Warning'
    },
    critical: {
      color: 'text-red-600',
      bg: 'bg-red-100',
      icon: '❤️‍🩹',
      label: 'Critical'
    }
  };

  const overall = getOverallStatus();
  const config = statusConfig[overall];

  const getStatusIndicator = (status: string) => {
    const indicators: Record<string, string> = {
      healthy: '🟢',
      warning: '🟡',
      critical: '🔴'
    };
    return indicators[status] || '⚪';
  };

  if (compact) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="text-lg">{config.icon}</span>
        <span className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </span>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Overall status */}
      <div className={`flex items-center gap-2 p-3 rounded-lg ${config.bg}`}>
        <span className="text-lg">{config.icon}</span>
        <div>
          <span className={`font-semibold ${config.color}`}>
            System Health: {config.label}
          </span>
        </div>
      </div>

      {/* Individual metrics */}
      <div className="space-y-2">
        {metrics.map((metric, index) => (
          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
            <div className="flex items-center gap-2">
              <span className="text-sm">{getStatusIndicator(metric.status)}</span>
              <span className="text-sm font-medium">{metric.name}</span>
            </div>
            <div className="text-right">
              {metric.value && (
                <div className="text-sm font-mono">{metric.value}</div>
              )}
              {metric.description && (
                <div className="text-xs text-gray-500">{metric.description}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}