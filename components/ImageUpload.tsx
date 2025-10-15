import { useState, useRef, useEffect } from 'react';
import { FiUpload, FiX, FiUser, FiImage, FiCamera } from 'react-icons/fi';

interface ImageUploadProps {
  currentImage?: string;
  onUpload: (file: File) => Promise<any>;
  type?: 'avatar' | 'logo';
  label?: string;
}

export default function ImageUpload({ 
  currentImage, 
  onUpload, 
  type = 'avatar',
  label 
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update preview when currentImage prop changes
  useEffect(() => {
    console.log('ImageUpload: currentImage changed to:', currentImage);
    setPreview(currentImage || null);
  }, [currentImage]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size should be less than 5MB');
      return;
    }

    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Upload
    try {
      setUploading(true);
      await onUpload(file);
    } catch (err: any) {
      setError(err.message || 'Failed to upload image');
      setPreview(currentImage || null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const isAvatar = type === 'avatar';
  const size = isAvatar ? 'w-32 h-32' : 'w-48 h-48';
  const Icon = isAvatar ? FiUser : FiImage;

  return (
    <div className="flex flex-col items-center gap-3">
      {label && (
        <label className="block text-sm font-semibold text-slate-900">
          {label}
        </label>
      )}
      
      <div className="relative">
        <div
          className={`${size} ${isAvatar ? 'rounded-full' : 'rounded-xl'} border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden bg-slate-50 cursor-pointer hover:border-teal-400 transition-colors`}
          onClick={handleClick}
        >
          {preview ? (
            <img
              src={preview.startsWith('/') ? `http://localhost:4000${preview}` : preview}
              alt="Avatar"
              className="w-full h-full object-cover"
              onError={(e) => {
                console.error('Image failed to load:', preview);
                console.error('Attempted URL:', (e.target as HTMLImageElement).src);
              }}
              onLoad={() => {
                console.log('Image loaded successfully:', preview);
              }}
            />
          ) : (
            <div className="text-center">
              <Icon className="text-3xl text-gray-400 mx-auto mb-1" />
              <p className="text-xs text-gray-500">Click to upload</p>
            </div>
          )}
        </div>

        {!uploading && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
            className="absolute -bottom-2 -right-2 p-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-full hover:shadow-lg transition-all"
            title="Change photo"
          >
            <FiCamera className="text-base" />
          </button>
        )}

        {uploading && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
