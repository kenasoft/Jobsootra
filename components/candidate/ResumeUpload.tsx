import React, { useState, useRef } from 'react';
import { FiUpload, FiFile, FiDownload, FiTrash2 } from 'react-icons/fi';

interface ResumeUploadProps {
  currentResume?: string;
  onUpload: (file: File) => Promise<void>;
  onDelete?: () => void;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({ 
  currentResume, 
  onUpload,
  onDelete 
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Only PDF and DOCX files are allowed');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      await onUpload(file);
    } catch (error: any) {
      alert(error.message || 'Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const getFileName = (url: string) => {
    return url.split('/').pop() || 'resume';
  };

  return (
    <div className="space-y-4">
      {currentResume ? (
        // Show current resume
        <div className="bg-teal-50 border-2 border-teal-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-100 rounded-lg">
                <FiFile className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">Resume Uploaded</p>
                <p className="text-sm text-gray-600">{getFileName(currentResume)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={`http://localhost:4000${currentResume}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-teal-600 hover:bg-teal-100 rounded-lg transition-colors"
                title="Download Resume"
              >
                <FiDownload className="w-5 h-5" />
              </a>
              {onDelete && (
                <button
                  onClick={onDelete}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                  title="Delete Resume"
                >
                  <FiTrash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Upload Area */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-teal-500 bg-teal-50'
            : 'border-gray-300 bg-gray-50 hover:border-teal-400'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx"
          onChange={handleChange}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-3">
          <div className="p-4 bg-white rounded-full shadow-sm">
            <FiUpload className="w-8 h-8 text-teal-600" />
          </div>
          
          <div>
            <p className="text-lg font-medium text-slate-900 mb-1">
              {uploading ? 'Uploading...' : currentResume ? 'Replace Resume' : 'Upload Resume'}
            </p>
            <p className="text-sm text-gray-600">
              Drag and drop or{' '}
              <button
                type="button"
                onClick={handleButtonClick}
                disabled={uploading}
                className="text-teal-600 hover:text-teal-700 font-medium disabled:opacity-50"
              >
                browse files
              </button>
            </p>
          </div>

          <div className="text-xs text-gray-500 space-y-1">
            <p>Supported formats: PDF, DOC, DOCX</p>
            <p>Maximum size: 5MB</p>
          </div>
        </div>

        {uploading && (
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div className="h-full bg-teal-500 animate-pulse" style={{ width: '70%' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
