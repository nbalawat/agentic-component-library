import React, { useState, useEffect } from 'react';
import { cn } from '../../ui/utils';
import { Button } from '../../ui/button';

export interface FeedbackData {
  id?: string;
  rating: number; // 1-5 stars
  sentiment?: 'positive' | 'neutral' | 'negative';
  category: string;
  subject?: string;
  message: string;
  tags?: string[];
  metadata?: {
    agentId?: string;
    conversationId?: string;
    messageId?: string;
    feature?: string;
    version?: string;
    sessionDuration?: number;
    userAgent?: string;
  };
  attachments?: File[];
  contactInfo?: {
    email?: string;
    followUp?: boolean;
  };
  timestamp: string;
  status?: 'pending' | 'acknowledged' | 'resolved';
}

export interface FeedbackCollectorProps {
  variant?: 'inline' | 'modal' | 'sidebar' | 'floating';
  isOpen?: boolean;
  onClose?: () => void;
  onSubmit?: (feedback: FeedbackData) => void;
  onSentimentAnalysis?: (text: string) => Promise<{ sentiment: FeedbackData['sentiment']; confidence: number }>;
  categories?: string[];
  tags?: string[];
  allowAttachments?: boolean;
  allowContactInfo?: boolean;
  showSentimentAnalysis?: boolean;
  autoAnalyzeSentiment?: boolean;
  requiredFields?: Array<keyof FeedbackData>;
  placeholder?: string;
  title?: string;
  subtitle?: string;
  thankYouMessage?: string;
  agentContext?: {
    agentId: string;
    agentName: string;
    conversationId?: string;
    messageId?: string;
  };
  className?: string;
}

export function FeedbackCollector({
  variant = 'inline',
  isOpen = true,
  onClose,
  onSubmit,
  onSentimentAnalysis,
  categories = ['Bug Report', 'Feature Request', 'General Feedback', 'Complaint', 'Praise'],
  tags = ['ui', 'performance', 'accuracy', 'helpful', 'confusing', 'slow'],
  allowAttachments = true,
  allowContactInfo = true,
  showSentimentAnalysis = true,
  autoAnalyzeSentiment = true,
  requiredFields = ['rating', 'category', 'message'],
  placeholder = 'Tell us about your experience...',
  title = 'Share Your Feedback',
  subtitle = 'Help us improve by sharing your thoughts',
  thankYouMessage = 'Thank you for your feedback! We appreciate your input.',
  agentContext,
  className = ''
}: FeedbackCollectorProps) {
  const [formData, setFormData] = useState<Partial<FeedbackData>>({
    rating: 0,
    category: '',
    message: '',
    tags: [],
    attachments: [],
    contactInfo: { followUp: false }
  });

  const [sentiment, setSentiment] = useState<{
    value: FeedbackData['sentiment'];
    confidence: number;
  } | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Auto-analyze sentiment when message changes
  useEffect(() => {
    if (autoAnalyzeSentiment && formData.message && formData.message.length > 10) {
      analyzeSentiment(formData.message);
    }
  }, [formData.message, autoAnalyzeSentiment]);

  const analyzeSentiment = async (text: string) => {
    if (!onSentimentAnalysis) return;

    setIsAnalyzing(true);
    try {
      const result = await onSentimentAnalysis(text);
      setSentiment({ value: result.sentiment, confidence: result.confidence });
      setFormData(prev => ({ ...prev, sentiment: result.sentiment }));
    } catch (error) {
      console.error('Sentiment analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    requiredFields.forEach(field => {
      if (!formData[field] || (Array.isArray(formData[field]) && (formData[field] as any[]).length === 0)) {
        newErrors[field] = `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
      }
    });

    if (formData.rating && (formData.rating < 1 || formData.rating > 5)) {
      newErrors.rating = 'Rating must be between 1 and 5';
    }

    if (formData.contactInfo?.email && !/\S+@\S+\.\S+/.test(formData.contactInfo.email)) {
      newErrors.email = 'Invalid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      const feedbackData: FeedbackData = {
        ...formData,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        tags: selectedTags,
        metadata: {
          ...formData.metadata,
          ...agentContext,
          userAgent: navigator.userAgent,
          sessionDuration: Date.now() - (window as any).sessionStartTime || 0
        },
        status: 'pending'
      } as FeedbackData;

      await onSubmit?.(feedbackData);
      setIsSubmitted(true);
      
      // Auto-close after 3 seconds if it's a modal
      if (variant === 'modal') {
        setTimeout(() => {
          onClose?.();
        }, 3000);
      }
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRatingClick = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFormData(prev => ({ 
      ...prev, 
      attachments: [...(prev.attachments || []), ...files] 
    }));
  };

  const removeAttachment = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments?.filter((_, i) => i !== index)
    }));
  };

  const getSentimentColor = (sentiment?: FeedbackData['sentiment']) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 dark:text-green-400';
      case 'negative': return 'text-red-600 dark:text-red-400';
      case 'neutral': return 'text-gray-600 dark:text-gray-400';
      default: return 'text-gray-400';
    }
  };

  const getSentimentEmoji = (sentiment?: FeedbackData['sentiment']) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😞';
      case 'neutral': return '😐';
      default: return '🤔';
    }
  };

  const renderStars = () => (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => handleRatingClick(star)}
          className={cn(
            'text-2xl transition-colors',
            star <= (formData.rating || 0) 
              ? 'text-yellow-400 hover:text-yellow-500' 
              : 'text-gray-300 hover:text-gray-400'
          )}
        >
          ⭐
        </button>
      ))}
      {(formData.rating ?? 0) > 0 && (
        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
          {formData.rating}/5 stars
        </span>
      )}
    </div>
  );

  const formContent = (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          {title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {subtitle}
        </p>
        {agentContext && (
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            Feedback for {agentContext.agentName}
          </p>
        )}
      </div>

      {/* Rating */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Overall Rating {requiredFields.includes('rating') && <span className="text-red-500">*</span>}
        </label>
        {renderStars()}
        {errors.rating && <p className="text-red-500 text-xs mt-1">{errors.rating}</p>}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Category {requiredFields.includes('category') && <span className="text-red-500">*</span>}
        </label>
        <select
          value={formData.category}
          onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
          className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
      </div>

      {/* Subject (optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Subject (optional)
        </label>
        <input
          type="text"
          value={formData.subject || ''}
          onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
          className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          placeholder="Brief summary of your feedback"
        />
      </div>

      {/* Message */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Your Feedback {requiredFields.includes('message') && <span className="text-red-500">*</span>}
        </label>
        <textarea
          value={formData.message}
          onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
          rows={4}
          className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
          placeholder={placeholder}
        />
        {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
        
        {/* Sentiment Analysis */}
        {showSentimentAnalysis && (
          <div className="mt-2 flex items-center space-x-2">
            {isAnalyzing ? (
              <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full" />
                <span>Analyzing sentiment...</span>
              </div>
            ) : sentiment ? (
              <div className="flex items-center space-x-2 text-sm">
                <span className={getSentimentColor(sentiment.value)}>
                  {getSentimentEmoji(sentiment.value)} {sentiment.value} 
                  ({Math.round(sentiment.confidence * 100)}% confident)
                </span>
              </div>
            ) : formData.message && formData.message.length > 10 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => analyzeSentiment(formData.message!)}
                className="text-blue-600 dark:text-blue-400"
              >
                Analyze Sentiment
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tags (optional)
          </label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleTagToggle(tag)}
                className={cn(
                  'px-3 py-1 rounded-full text-sm border transition-colors',
                  selectedTags.includes(tag)
                    ? 'bg-blue-500 text-white border-blue-500'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700'
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Attachments */}
      {allowAttachments && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Attachments (optional)
          </label>
          <input
            type="file"
            multiple
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
            accept="image/*,.pdf,.doc,.docx,.txt"
          />
          <label
            htmlFor="file-upload"
            className="inline-flex items-center px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
          >
            📎 Attach Files
          </label>
          
          {formData.attachments && formData.attachments.length > 0 && (
            <div className="mt-2 space-y-1">
              {formData.attachments.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                  <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                    {file.name} ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    className="text-red-500 hover:text-red-700 ml-2"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Contact Info */}
      {allowContactInfo && (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Contact Information (optional)
          </label>
          
          <div>
            <input
              type="email"
              value={formData.contactInfo?.email || ''}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                contactInfo: { ...prev.contactInfo, email: e.target.value }
              }))}
              className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              placeholder="your.email@example.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.contactInfo?.followUp || false}
              onChange={(e) => setFormData(prev => ({
                ...prev,
                contactInfo: { ...prev.contactInfo, followUp: e.target.checked }
              }))}
              className="rounded"
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              I would like to be contacted about this feedback
            </span>
          </label>
        </div>
      )}
    </div>
  );

  if (isSubmitted) {
    return (
      <div className={cn(
        'flex flex-col items-center justify-center p-8 text-center',
        variant === 'modal' && 'min-h-64',
        className
      )}>
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Feedback Submitted!
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          {thankYouMessage}
        </p>
        {variant === 'modal' && (
          <Button onClick={onClose} variant="ghost" size="sm">
            Close
          </Button>
        )}
      </div>
    );
  }

  if (variant === 'modal' && !isOpen) {
    return null;
  }

  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div className={cn(
          'w-full max-w-md max-h-[90vh] bg-white dark:bg-gray-900 rounded-lg shadow-xl overflow-y-auto',
          className
        )}>
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <span /> {/* Spacer */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0"
              >
                ×
              </Button>
            </div>
            
            <form onSubmit={handleSubmit}>
              {formContent}
              
              <div className="flex justify-end space-x-3 mt-6">
                <Button variant="ghost" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="min-w-24"
                >
                  {isSubmitting ? '...' : 'Submit'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg',
      variant === 'floating' && 'shadow-lg',
      variant === 'sidebar' && 'h-full',
      className
    )}>
      <div className="p-6">
        <form onSubmit={handleSubmit}>
          {formContent}
          
          <div className="flex justify-end space-x-3 mt-6">
            {variant !== 'inline' && (
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
            )}
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="min-w-24"
            >
              {isSubmitting ? '...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}