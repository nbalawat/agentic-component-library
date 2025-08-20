interface ConnectionStatusProps {
  status: 'connected' | 'connecting' | 'disconnected' | 'error';
  quality?: 'excellent' | 'good' | 'fair' | 'poor';
  latency?: number; // ms
  showDetails?: boolean;
  className?: string;
}

export function ConnectionStatus({ 
  status, 
  quality,
  latency,
  showDetails = false,
  className = '' 
}: ConnectionStatusProps) {
  const statusConfig = {
    connected: { color: 'text-green-600', bg: 'bg-green-100', icon: '🟢', label: 'Connected' },
    connecting: { color: 'text-yellow-600', bg: 'bg-yellow-100', icon: '🟡', label: 'Connecting' },
    disconnected: { color: 'text-gray-600', bg: 'bg-gray-100', icon: '⚪', label: 'Disconnected' },
    error: { color: 'text-red-600', bg: 'bg-red-100', icon: '🔴', label: 'Error' }
  };

  const qualityConfig = {
    excellent: { bars: 4, color: 'text-green-500' },
    good: { bars: 3, color: 'text-green-500' },
    fair: { bars: 2, color: 'text-yellow-500' },
    poor: { bars: 1, color: 'text-red-500' }
  };

  const config = statusConfig[status];
  const qConfig = quality ? qualityConfig[quality] : null;

  const renderSignalBars = () => {
    if (!qConfig) return null;
    
    return (
      <div className="flex items-end gap-0.5">
        {[1, 2, 3, 4].map(bar => (
          <div
            key={bar}
            className={`w-1 ${bar <= qConfig.bars ? qConfig.color : 'text-gray-300'} transition-colors`}
            style={{ height: `${bar * 3}px` }}
          >
            <div className="w-full h-full bg-current rounded-sm" />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`flex items-center gap-2 px-2 py-1 rounded ${config.bg}`}>
        <span className="text-sm">{config.icon}</span>
        <span className={`text-sm font-medium ${config.color}`}>
          {config.label}
        </span>
      </div>

      {quality && renderSignalBars()}

      {showDetails && latency && (
        <span className="text-xs text-gray-500">
          {latency}ms
        </span>
      )}

      {status === 'connecting' && (
        <div className="w-4 h-4">
          <div className="w-full h-full border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}