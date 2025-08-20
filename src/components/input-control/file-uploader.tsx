import { useState, useRef, useCallback } from 'react';
import { Upload, X, FileText, Image, Film, Music, Archive, AlertCircle, CheckCircle, Eye } from 'lucide-react';

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  preview?: string;
  status: 'uploading' | 'success' | 'error';
  progress?: number;
  error?: string;
}

interface FileUploaderProps {
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number; // in bytes
  acceptedTypes?: string[];
  value?: UploadedFile[];
  onChange?: (files: UploadedFile[]) => void;
  onUpload?: (file: File) => Promise<void>;
  label?: string;
  description?: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  showPreview?: boolean;
  dragActiveText?: string;
  className?: string;
  // AI Agent specific props
  aiSuggestions?: {
    suggestedFiles?: string[];
    optimalFormats?: string[];
  };
  enableAutoProcess?: boolean;
  processingStatus?: 'idle' | 'processing' | 'complete' | 'error';
}

export function FileUploader({
  multiple = false,
  maxFiles = 10,
  maxSize = 10 * 1024 * 1024, // 10MB default
  acceptedTypes = [],
  value = [],
  onChange,
  onUpload,
  label,
  description,
  error,
  hint,
  disabled = false,
  showPreview = true,
  dragActiveText = 'Drop files here...',
  className = '',
  aiSuggestions,
  enableAutoProcess = false,
  processingStatus = 'idle'
}: FileUploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [dragCounter, setDragCounter] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <Image className="w-8 h-8" />;
    if (type.startsWith('video/')) return <Film className="w-8 h-8" />;
    if (type.startsWith('audio/')) return <Music className="w-8 h-8" />;
    if (type.includes('zip') || type.includes('rar') || type.includes('tar')) return <Archive className="w-8 h-8" />;
    return <FileText className="w-8 h-8" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateFile = (file: File): string | null => {
    if (maxSize && file.size > maxSize) {
      return `File size must be less than ${formatFileSize(maxSize)}`;
    }
    
    if (acceptedTypes.length > 0 && !acceptedTypes.some(type => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.slice(0, -1));
      }
      return file.type === type || file.name.toLowerCase().endsWith(type.toLowerCase());
    })) {
      return `File type not allowed. Accepted types: ${acceptedTypes.join(', ')}`;
    }

    return null;
  };

  const processFiles = async (fileList: FileList) => {
    const files = Array.from(fileList);
    const newFiles: UploadedFile[] = [];

    for (const file of files) {
      if (!multiple && value.length + newFiles.length >= 1) break;
      if (value.length + newFiles.length >= maxFiles) break;

      const validation = validateFile(file);
      const uploadedFile: UploadedFile = {
        id: Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        status: validation ? 'error' : 'uploading',
        progress: 0,
        error: validation || undefined
      };

      // Generate preview for images
      if (file.type.startsWith('image/') && !validation) {
        try {
          const preview = await createImagePreview(file);
          uploadedFile.preview = preview;
        } catch (err) {
          console.warn('Failed to create preview:', err);
        }
      }

      newFiles.push(uploadedFile);
    }

    const updatedFiles = [...value, ...newFiles];
    onChange?.(updatedFiles);

    // Upload valid files
    for (const uploadedFile of newFiles) {
      if (uploadedFile.status === 'uploading' && onUpload) {
        try {
          await onUpload(uploadedFile.file);
          uploadedFile.status = 'success';
          uploadedFile.progress = 100;
        } catch (err) {
          uploadedFile.status = 'error';
          uploadedFile.error = err instanceof Error ? err.message : 'Upload failed';
        }
        onChange?.(updatedFiles);
      }
    }
  };

  const createImagePreview = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (id: string) => {
    const updatedFiles = value.filter(file => file.id !== id);
    onChange?.(updatedFiles);
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => prev + 1);
    if (!isDragActive) {
      setIsDragActive(true);
    }
  }, [isDragActive]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragCounter(prev => prev - 1);
    if (dragCounter <= 1) {
      setIsDragActive(false);
    }
  }, [dragCounter]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    setDragCounter(0);

    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFiles(files);
    }
  }, [disabled, value, maxFiles, multiple]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
    // Reset the input value so the same file can be selected again
    e.target.value = '';
  };

  const openFileDialog = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {description && (
        <p className="text-sm text-gray-500">{description}</p>
      )}

      {/* AI Suggestions */}
      {aiSuggestions && (
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          {aiSuggestions.suggestedFiles && (
            <div className="mb-2">
              <span className="text-sm font-medium text-blue-800">Suggested files:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {aiSuggestions.suggestedFiles.map((file, index) => (
                  <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {file}
                  </span>
                ))}
              </div>
            </div>
          )}
          {aiSuggestions.optimalFormats && (
            <div>
              <span className="text-sm font-medium text-blue-800">Optimal formats:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {aiSuggestions.optimalFormats.map((format, index) => (
                  <span key={index} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    {format}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Drop Zone */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 transition-colors
          ${isDragActive 
            ? 'border-blue-400 bg-blue-50' 
            : disabled 
              ? 'border-gray-200 bg-gray-50' 
              : 'border-gray-300 hover:border-gray-400'
          }
          ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
          ${error ? 'border-red-300 bg-red-50' : ''}
        `}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          accept={acceptedTypes.join(',')}
          onChange={handleFileSelect}
          disabled={disabled}
          className="sr-only"
        />

        <div className="text-center">
          <Upload className={`mx-auto h-12 w-12 ${
            isDragActive ? 'text-blue-400' : disabled ? 'text-gray-300' : 'text-gray-400'
          }`} />
          
          <div className="mt-4">
            <p className={`text-sm ${disabled ? 'text-gray-400' : 'text-gray-600'}`}>
              {isDragActive ? (
                <span className="font-medium text-blue-600">{dragActiveText}</span>
              ) : (
                <>
                  <span className="font-medium text-blue-600 hover:text-blue-500">
                    Click to upload
                  </span>
                  {' or drag and drop'}
                </>
              )}
            </p>
            
            <p className="text-xs text-gray-500 mt-1">
              {acceptedTypes.length > 0 && `${acceptedTypes.join(', ')} up to `}
              {formatFileSize(maxSize)}
              {multiple && ` (max ${maxFiles} files)`}
            </p>
          </div>
        </div>

        {/* Processing Status */}
        {enableAutoProcess && processingStatus !== 'idle' && (
          <div className="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center rounded-lg">
            <div className="text-center">
              {processingStatus === 'processing' && (
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent mx-auto" />
              )}
              {processingStatus === 'complete' && (
                <CheckCircle className="h-8 w-8 text-green-500 mx-auto" />
              )}
              {processingStatus === 'error' && (
                <AlertCircle className="h-8 w-8 text-red-500 mx-auto" />
              )}
              <p className="text-sm text-gray-600 mt-2 capitalize">{processingStatus}</p>
            </div>
          </div>
        )}
      </div>

      {/* File List */}
      {value.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-700">
            Uploaded Files ({value.length})
          </h4>
          
          <div className="space-y-2">
            {value.map((uploadedFile) => (
              <div
                key={uploadedFile.id}
                className={`
                  flex items-center space-x-3 p-3 rounded-lg border
                  ${uploadedFile.status === 'error' 
                    ? 'border-red-200 bg-red-50' 
                    : uploadedFile.status === 'success'
                      ? 'border-green-200 bg-green-50'
                      : 'border-gray-200 bg-gray-50'
                  }
                `}
              >
                <div className="flex-shrink-0">
                  {showPreview && uploadedFile.preview ? (
                    <img
                      src={uploadedFile.preview}
                      alt={uploadedFile.name}
                      className="w-10 h-10 object-cover rounded"
                    />
                  ) : (
                    <div className={`text-gray-400 ${
                      uploadedFile.status === 'error' ? 'text-red-400' :
                      uploadedFile.status === 'success' ? 'text-green-400' : ''
                    }`}>
                      {getFileIcon(uploadedFile.type)}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatFileSize(uploadedFile.size)}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {uploadedFile.preview && (
                        <button
                          type="button"
                          className="p-1 text-gray-400 hover:text-gray-600"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(uploadedFile.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="Remove"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {uploadedFile.status === 'uploading' && (
                    <div className="mt-2">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${uploadedFile.progress || 0}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {uploadedFile.error && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {uploadedFile.error}
                    </p>
                  )}

                  {uploadedFile.status === 'success' && (
                    <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Upload complete
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}

      {hint && !error && (
        <p className="text-sm text-gray-500">{hint}</p>
      )}
    </div>
  );
}