import React from 'react';

interface ProfileCompletionBarProps {
  percentage: number;
}

export const ProfileCompletionBar: React.FC<ProfileCompletionBarProps> = ({ percentage }) => {
  const getColor = () => {
    if (percentage < 30) return 'bg-red-500';
    if (percentage < 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getTextColor = () => {
    if (percentage < 30) return 'text-red-700';
    if (percentage < 70) return 'text-yellow-700';
    return 'text-green-700';
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-slate-900">Profile Completion</h3>
        <span className={`text-2xl font-bold ${getTextColor()}`}>{percentage}%</span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full ${getColor()} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {percentage < 100 && (
        <p className="mt-3 text-sm text-gray-600">
          Complete your profile to increase your chances of getting hired!
        </p>
      )}
      
      {percentage === 100 && (
        <p className="mt-3 text-sm text-green-600 font-medium">
          🎉 Your profile is complete!
        </p>
      )}
    </div>
  );
};
