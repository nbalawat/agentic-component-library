interface CapabilityIndicatorProps {
  capabilities: Array<{
    name: string;
    enabled: boolean;
    level?: 'basic' | 'advanced' | 'expert';
    icon?: string;
  }>;
  layout?: 'horizontal' | 'vertical' | 'grid';
  className?: string;
}

export function CapabilityIndicator({ 
  capabilities, 
  layout = 'horizontal',
  className = '' 
}: CapabilityIndicatorProps) {
  const levelColors = {
    basic: 'bg-gray-200 text-gray-700',
    advanced: 'bg-blue-200 text-blue-700',
    expert: 'bg-purple-200 text-purple-700'
  };

  const layoutClasses = {
    horizontal: 'flex flex-wrap gap-2',
    vertical: 'flex flex-col space-y-2',
    grid: 'grid grid-cols-2 gap-2'
  };

  return (
    <div className={`${layoutClasses[layout]} ${className}`}>
      {capabilities.map((capability, index) => (
        <div
          key={index}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
            capability.enabled
              ? capability.level 
                ? levelColors[capability.level]
                : 'bg-green-200 text-green-700'
              : 'bg-gray-100 text-gray-400'
          } ${capability.enabled ? 'opacity-100' : 'opacity-50'}`}
        >
          {capability.icon && <span>{capability.icon}</span>}
          <span>{capability.name}</span>
          {capability.level && (
            <span className="text-xs opacity-75">
              {capability.level}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}