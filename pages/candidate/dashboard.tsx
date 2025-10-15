import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import { SavedJobCard } from '../../components/candidate/SavedJobCard';
import DashboardLayout from '../../components/DashboardLayout';
import { FiBriefcase, FiFileText, FiBookmark, FiTrendingUp, FiHeart } from 'react-icons/fi';

export default function CandidateDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'CANDIDATE') {
      router.push('/');
    } else if (user) {
      // Redirect to unified dashboard
      const tab = router.query.tab || 'overview';
      router.push(`/candidate/dashboard-unified?tab=${tab}`);
    }
  }, [user, loading]);

  const fetchData = async () => {
    try {
      const [applicationsData, jobsResponse, profileData, savedJobsData] = await Promise.all([
        api.getApplications(),
        api.getJobs({ limit: 6 }),
        api.getCandidateProfile(),
        api.getSavedJobs(),
      ]);
      setApplications(applicationsData);
      // Handle both paginated response and array response
      const jobsList = jobsResponse.jobs || jobsResponse;
      setJobs(Array.isArray(jobsList) ? jobsList : []);
      setSavedJobs(savedJobsData);
      setProfileCompletion(profileData.profileCompletion || 0);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleUnsaveJob = async (savedJobId: string) => {
    try {
      await api.unsaveJob(savedJobId);
      showMessage('success', 'Job removed from saved list');
      fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to unsave job');
    }
  };

  const handleApplyToJob = (jobId: string) => {
    router.push(`/jobs/${jobId}`);
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout>
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {user.name}! 👋</h1>
        <p className="text-gray-600">Here's what's happening with your job search today.</p>
      </div>
        {/* Profile Completion Alert */}
        {profileCompletion < 100 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl p-6 mb-8 shadow-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  Complete Your Profile ({profileCompletion}%)
                </h3>
                <p className="text-gray-700 mb-4">
                  A complete profile increases your chances of getting hired by {100 - profileCompletion}%!
                </p>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-500"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>
                <button
                  onClick={() => router.push('/candidate/profile')}
                  className="px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all font-medium"
                >
                  Complete Profile Now
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Applications</p>
                <h3 className="text-3xl font-bold text-slate-900">{applications.length}</h3>
              </div>
              <FiFileText className="text-4xl text-teal-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Jobs Available</p>
                <h3 className="text-3xl font-bold text-slate-900">{jobs.length}+</h3>
              </div>
              <FiBriefcase className="text-4xl text-cyan-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Saved Jobs</p>
                <h3 className="text-3xl font-bold text-slate-900">{savedJobs.length}</h3>
              </div>
              <FiBookmark className="text-4xl text-purple-600" />
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">My Applications</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading applications...</p>
          ) : applications.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">You haven't applied to any jobs yet.</p>
              <button 
                onClick={() => router.push('/jobs')}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Browse Jobs
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app: any) => (
                <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:border-teal-400 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{app.job?.title}</h3>
                      <p className="text-gray-600">{app.job?.company?.name}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Applied: {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                      app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700' :
                      app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                      app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {app.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Saved Jobs */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-slate-900">Saved Jobs</h2>
            <FiBookmark className="text-2xl text-purple-600" />
          </div>
          {loadingData ? (
            <p className="text-gray-600">Loading saved jobs...</p>
          ) : savedJobs.length === 0 ? (
            <div className="text-center py-8">
              <FiHeart className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">You haven't saved any jobs yet.</p>
              <button
                onClick={() => router.push('/jobs')}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Browse Jobs
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {savedJobs.slice(0, 4).map((savedJob: any) => (
                <SavedJobCard
                  key={savedJob.id}
                  savedJob={savedJob}
                  onUnsave={handleUnsaveJob}
                  onApply={handleApplyToJob}
                />
              ))}
            </div>
          )}
          {savedJobs.length > 4 && (
            <div className="mt-4 text-center">
              <button
                onClick={() => router.push('/candidate/profile?tab=saved')}
                className="text-teal-600 hover:text-teal-700 font-medium"
              >
                View All {savedJobs.length} Saved Jobs →
              </button>
            </div>
          )}
        </div>

        {/* Recommended Jobs */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Recommended Jobs</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading jobs...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job: any) => (
                <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:border-teal-400 transition-colors">
                  <h3 className="text-lg font-semibold text-slate-900">{job.title}</h3>
                  <p className="text-gray-600">{job.company?.name}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-sm text-gray-500">{job.location}</span>
                    <button 
                      onClick={() => router.push(`/jobs/${job.id}`)}
                      className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all text-sm"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
    </DashboardLayout>
  );
}
