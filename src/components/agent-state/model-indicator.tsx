interface ModelInfo {
  name: string;
  version?: string;
  provider?: string;
  capabilities?: string[];
  parameters?: string;
  isActive?: boolean;
}

interface ModelIndicatorProps {
  model: ModelInfo;
  showDetails?: boolean;
  compact?: boolean;
  onClick?: () => void;
  className?: string;
}

export function ModelIndicator({ 
  model, 
  showDetails = false,
  compact = false,
  onClick,
  className = '' 
}: ModelIndicatorProps) {
  const getProviderIcon = (provider?: string) => {
    const icons: Record<string, string> = {
      'OpenAI': '🤖',
      'Anthropic': '🎭',
      'Google': '🔍',
      'Meta': '📘',
      'Cohere': '💫',
      'HuggingFace': '🤗'
    };
    return icons[provider || ''] || '🧠';
  };

  const getModelColor = (name: string) => {
    if (name.toLowerCase().includes('gpt')) return 'text-green-600 bg-green-100';
    if (name.toLowerCase().includes('claude')) return 'text-purple-600 bg-purple-100';
    if (name.toLowerCase().includes('gemini')) return 'text-blue-600 bg-blue-100';
    if (name.toLowerCase().includes('llama')) return 'text-orange-600 bg-orange-100';
    return 'text-gray-600 bg-gray-100';
  };

  const colorClasses = getModelColor(model.name);

  if (compact) {
    return (
      <div 
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${colorClasses} ${onClick ? 'cursor-pointer hover:opacity-80' : ''} ${className}`}
        onClick={onClick}
        title={`${model.name}${model.version ? ` v${model.version}` : ''}`}
      >
        <span>{getProviderIcon(model.provider)}</span>
        <span>{model.name}</span>
        {model.isActive && <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />}
      </div>
    );
  }

  return (
    <div 
      className={`p-3 rounded-lg border ${colorClasses.replace('text-', 'border-').replace('bg-', 'border-').replace('-600', '-200').replace('-100', '-50')} ${colorClasses} ${onClick ? 'cursor-pointer hover:opacity-80' : ''} ${className}`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{getProviderIcon(model.provider)}</span>
          <div>
            <span className="font-semibold">{model.name}</span>
            {model.version && (
              <span className="ml-1 text-sm opacity-75">v{model.version}</span>
            )}
          </div>
        </div>
        {model.isActive && (
          <div className="flex items-center gap-1 text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span>Active</span>
          </div>
        )}
      </div>

      {model.provider && (
        <div className="text-sm opacity-75 mb-1">
          Provider: {model.provider}
        </div>
      )}

      {model.parameters && (
        <div className="text-sm opacity-75 mb-2 font-mono">
          {model.parameters}
        </div>
      )}

      {showDetails && model.capabilities && model.capabilities.length > 0 && (
        <div className="space-y-1">
          <div className="text-sm font-medium">Capabilities:</div>
          <div className="flex flex-wrap gap-1">
            {model.capabilities.map((capability, index) => (
              <span 
                key={index}
                className="px-2 py-0.5 text-xs bg-white bg-opacity-50 rounded-full"
              >
                {capability}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}