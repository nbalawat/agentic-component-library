interface RiskIndicatorProps {
  risk: 'low' | 'medium' | 'high' | 'critical';
  score?: number; // 0-1000 
  showScore?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function RiskIndicator({ 
  risk, 
  score,
  showScore = false,
  size = 'md',
  className = '' 
}: RiskIndicatorProps) {
  const getRiskConfig = (riskLevel: string) => {
    const configs: Record<string, { color: string; icon: string }> = {
      low: { color: 'text-green-700 bg-green-50 border-green-200', icon: '✓' },
      medium: { color: 'text-yellow-700 bg-yellow-50 border-yellow-200', icon: '⚠' },
      high: { color: 'text-orange-700 bg-orange-50 border-orange-200', icon: '⚡' },
      critical: { color: 'text-red-700 bg-red-50 border-red-200', icon: '🚨' }
    };
    return configs[riskLevel] || configs.medium;
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  const config = getRiskConfig(risk);

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${config.color} ${sizeClasses[size]} ${className}`}>
      <span>{config.icon}</span>
      <span className="capitalize">{risk} Risk</span>
      {showScore && score !== undefined && (
        <span className="ml-1 text-xs opacity-75">({score})</span>
      )}
    </div>
  );
}