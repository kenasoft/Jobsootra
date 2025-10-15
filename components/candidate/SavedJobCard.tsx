import React from 'react';
import { useRouter } from 'next/router';
import { FiMapPin, FiDollarSign, FiClock, FiHeart, FiBriefcase } from 'react-icons/fi';

interface SavedJobCardProps {
  savedJob: any;
  onUnsave: (id: string) => void;
  onApply: (jobId: string) => void;
}

export const SavedJobCard: React.FC<SavedJobCardProps> = ({ savedJob, onUnsave, onApply }) => {
  const router = useRouter();
  const { job } = savedJob;

  const isExpiringSoon = () => {
    if (!job.deadline) return false;
    const daysUntilExpiry = Math.ceil(
      (new Date(job.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  const isExpired = () => {
    if (!job.deadline) return false;
    return new Date(job.deadline) < new Date();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 hover:border-teal-400 transition-all hover:shadow-md">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 
            className="text-xl font-semibold text-slate-900 mb-2 cursor-pointer hover:text-teal-600"
            onClick={() => router.push(`/jobs/${job.id}`)}
          >
            {job.title}
          </h3>
          <p className="text-gray-600 font-medium">{job.company?.name}</p>
        </div>
        <button
          onClick={() => onUnsave(savedJob.id)}
          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="Remove from saved"
        >
          <FiHeart className="w-5 h-5 fill-current" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiMapPin className="w-4 h-4" />
          <span>{job.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-semibold text-teal-600">₹</span>
          <span>{job.salary?.includes('LPA') || job.salary?.includes('lpa') ? job.salary : `${job.salary} LPA`}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiBriefcase className="w-4 h-4" />
          <span>{job.type}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <FiClock className="w-4 h-4" />
          <span>Saved {formatDate(savedJob.savedAt)}</span>
        </div>
      </div>

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {job.skills.slice(0, 5).map((skill: string, index: number) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
            >
              {skill}
            </span>
          ))}
          {job.skills.length > 5 && (
            <span className="px-2 py-1 text-gray-500 text-xs">
              +{job.skills.length - 5} more
            </span>
          )}
        </div>
      )}

      {/* Expiry Warning */}
      {isExpired() && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700 font-medium">
            ⚠️ This job posting has expired
          </p>
        </div>
      )}

      {isExpiringSoon() && !isExpired() && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-700 font-medium">
            ⏰ Deadline: {formatDate(job.deadline)} - Apply soon!
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => router.push(`/jobs/${job.id}`)}
          className="flex-1 px-4 py-2 border border-teal-500 text-teal-600 rounded-lg hover:bg-teal-50 transition-colors font-medium"
        >
          View Details
        </button>
        <button
          onClick={() => onApply(job.id)}
          disabled={isExpired()}
          className="flex-1 px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isExpired() ? 'Expired' : 'Apply Now'}
        </button>
      </div>
    </div>
  );
};
