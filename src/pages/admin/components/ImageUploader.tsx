import { useState, useRef, useCallback } from 'react';
import { Upload, X, Loader2, ImageIcon, AlertTriangle, CheckCircle, Link } from 'lucide-react';
import { uploadImage } from '../../../lib/supabase';
import { supabase } from '../../../lib/supabase';
import { sanitizeUrl } from '../../../lib/sanitize';

interface ImageUploaderProps {
  value: string | null;
  onChange: (url: string) => void;
  bucket: string;
  onRemove?: () => void;
  label?: string;
  accept?: string;
  multiple?: boolean;
  values?: string[];
  onMultiChange?: (urls: string[]) => void;
  maxSizeMB?: number;
}

export default function ImageUploader({
  value,
  onChange,
  bucket,
  onRemove,
  label = 'Upload Image',
  accept = 'image/png,image/jpeg,image/webp',
  multiple = false,
  values = [],
  onMultiChange,
  maxSizeMB = 5,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [pasteUrl, setPasteUrl] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Check if Supabase is configured
  const isStorageAvailable = !!supabase;

  const validateFile = useCallback(
    (file: File): string | null => {
      // Check file type
      const allowedTypes = accept.split(',').map((t) => t.trim());
      if (!allowedTypes.some((t) => file.type === t || file.type.startsWith(t.replace('/*', '/')))) {
        return `File type "${file.type}" is not supported. Accepted: ${accept}`;
      }
      // Check file size
      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        return `File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum: ${maxSizeMB}MB`;
      }
      return null;
    },
    [accept, maxSizeMB],
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      // Validate all files first
      for (const file of fileArray) {
        const validationError = validateFile(file);
        if (validationError) {
          setError(validationError);
          return;
        }
      }

      setError(null);
      setSuccessMessage(null);
      setUploading(true);
      setProgress(0);

      // Check if storage is available
      if (!isStorageAvailable) {
        setError(
          'Supabase storage is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file, and ensure the storage bucket exists in your Supabase dashboard.',
        );
        setUploading(false);
        return;
      }

      try {
        if (multiple && onMultiChange) {
          const urls: string[] = [...values];
          for (let i = 0; i < fileArray.length; i++) {
            setProgress(Math.round(((i + 0.5) / fileArray.length) * 100));
            const url = await uploadImage(fileArray[i], bucket);
            urls.push(url);
            setProgress(Math.round(((i + 1) / fileArray.length) * 100));
          }
          onMultiChange(urls);
          setSuccessMessage(
            `${fileArray.length} image${fileArray.length > 1 ? 's' : ''} uploaded successfully.`,
          );
        } else {
          setProgress(30);
          const url = await uploadImage(fileArray[0], bucket);
          setProgress(100);
          onChange(url);
          setSuccessMessage('Image uploaded successfully.');
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Upload failed. Please try again.';
        // Provide helpful messages for common errors
        if (message.includes('Bucket not found') || message.includes('bucket')) {
          setError(
            `Storage bucket "${bucket}" not found. Please create it in your Supabase dashboard under Storage > New Bucket.`,
          );
        } else if (message.includes('row-level security') || message.includes('policy')) {
          setError(
            'Storage permission denied. Please check the RLS policies on your Supabase storage bucket.',
          );
        } else {
          setError(message);
        }
      } finally {
        setUploading(false);
        // Auto-clear success message after 3 seconds
        setTimeout(() => setSuccessMessage(null), 3000);
      }
    },
    [bucket, onChange, onMultiChange, multiple, values, validateFile, isStorageAvailable],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles],
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleRemove = () => {
    onRemove?.();
    setSuccessMessage(null);
    setError(null);
  };

  const handleRemoveMulti = (index: number) => {
    if (onMultiChange) {
      const newUrls = values.filter((_, i) => i !== index);
      onMultiChange(newUrls);
    }
  };

  // ---------------------------------------------------------------------------
  // Single image preview (when a value is already set)
  // ---------------------------------------------------------------------------
  if (!multiple && value) {
    return (
      <div className="space-y-2">
        {label && (
          <label className="block text-sm font-medium text-gray-700">{label}</label>
        )}
        <div className="relative group w-full max-w-xs">
          <img
            src={value}
            alt="Uploaded"
            className="w-full h-40 object-cover rounded-xl border border-gray-200"
            onError={(e) => {
              // Show fallback for broken images
              (e.target as HTMLImageElement).src =
                'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMTYwIiBmaWxsPSJub25lIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjE2MCIgcng9IjgiIGZpbGw9IiNmM2Y0ZjYiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzliYTFhOSIgZm9udC1zaXplPSIxMiI+SW1hZ2UgdW5hdmFpbGFibGU8L3RleHQ+PC9zdmc+';
            }}
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleRemove}
              className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-red-600 hover:bg-white transition-colors shadow-sm"
            >
              <X size={18} />
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="w-9 h-9 rounded-full bg-white/90 flex items-center justify-center text-gray-700 hover:bg-white transition-colors shadow-sm"
            >
              <Upload size={18} />
            </button>
          </div>
          {/* Hidden file input for replacement */}
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
            className="hidden"
          />
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Upload area (drop zone)
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">{label}</label>
      )}

      {/* Multiple images preview grid */}
      {multiple && values.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {values.map((url, index) => (
            <div key={index} className="relative group w-20 h-20">
              <img
                src={url}
                alt={`Uploaded ${index + 1}`}
                className="w-full h-full object-cover rounded-lg border border-gray-200"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <button
                type="button"
                onClick={() => handleRemoveMulti(index)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Storage not configured warning */}
      {!isStorageAvailable && (
        <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-xl mb-2">
          <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs text-yellow-800 font-medium">Storage Not Configured</p>
            <p className="text-xs text-yellow-600 mt-0.5">
              Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file. You can
              also paste image URLs directly into the image field.
            </p>
          </div>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`
          relative flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed rounded-xl
          cursor-pointer transition-all
          ${
            dragOver
              ? 'border-[#FF5533] bg-[#FF5533]/5 scale-[1.01]'
              : 'border-gray-300 hover:border-[#FF5533]/50 hover:bg-gray-50'
          }
          ${uploading ? 'pointer-events-none opacity-75' : ''}
          ${!isStorageAvailable ? 'opacity-60' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="hidden"
        />

        {uploading ? (
          <>
            <Loader2 size={28} className="text-[#FF5533] animate-spin" />
            <p className="text-sm text-gray-500">Uploading...</p>
            {/* Progress bar */}
            <div className="w-full max-w-[200px] h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FF5533] rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-400">{progress}%</p>
          </>
        ) : (
          <>
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                dragOver ? 'bg-[#FF5533]/10' : 'bg-gray-100'
              }`}
            >
              {dragOver ? (
                <Upload size={22} className="text-[#FF5533]" />
              ) : (
                <ImageIcon size={22} className="text-gray-400" />
              )}
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">
                <span className="font-medium text-[#FF5533]">Click to upload</span> or drag and
                drop
              </p>
              <p className="text-xs text-gray-400 mt-1">
                PNG, JPG or WebP (max {maxSizeMB}MB)
              </p>
            </div>
          </>
        )}
      </div>

      {/* URL paste fallback */}
      <div className="flex items-center gap-2 mt-2">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">or paste URL</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>
      <div className="flex gap-2 mt-1">
        <div className="relative flex-1">
          <Link size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="url"
            value={pasteUrl}
            onChange={(e) => setPasteUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-all"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const url = sanitizeUrl(pasteUrl.trim());
                if (url) {
                  if (multiple && onMultiChange) {
                    onMultiChange([...values, url]);
                  } else {
                    onChange(url);
                  }
                  setPasteUrl('');
                  setError(null);
                  setSuccessMessage('URL added successfully.');
                  setTimeout(() => setSuccessMessage(null), 3000);
                }
              }
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            const url = sanitizeUrl(pasteUrl.trim());
            if (url) {
              if (multiple && onMultiChange) {
                onMultiChange([...values, url]);
              } else {
                onChange(url);
              }
              setPasteUrl('');
              setError(null);
              setSuccessMessage('URL added successfully.');
              setTimeout(() => setSuccessMessage(null), 3000);
            }
          }}
          className="px-4 py-2 text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
        >
          Add
        </button>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="flex items-center gap-2 text-xs text-green-600 mt-1">
          <CheckCircle size={14} />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-start gap-2 p-2.5 bg-red-50 border border-red-100 rounded-lg mt-1">
          <AlertTriangle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
}
