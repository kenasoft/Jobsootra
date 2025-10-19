import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiBriefcase, FiUsers, FiLogOut, FiPlus } from 'react-icons/fi';

export default function HRDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'HR') {
      router.push('/');
    } else if (user) {
      // Redirect to unified dashboard
      const tab = router.query.tab || 'overview';
      router.push(`/hr/dashboard-unified?tab=${tab}`);
    }
  }, [user, loading]);

  const fetchData = async () => {
    try {
      const [applicationsData, jobsData] = await Promise.all([
        api.getApplications(),
        api.getJobs(),
      ]);
      setApplications(applicationsData);
      // Handle paginated response
      const jobsList = jobsData.jobs || jobsData;
      setJobs(Array.isArray(jobsList) ? jobsList : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const updateApplicationStatus = async (id: string, status: string) => {
    try {
      await api.updateApplicationStatus(id, status);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating status:', error);
    }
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100">
      {/* Header */}
      <header className="bg-slate-900 shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <FiHeart className="text-2xl text-teal-400" />
            <h1 className="text-2xl font-bold text-white">JobSootra HR</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-gray-300">Welcome, {user.name}!</span>
            <button
              onClick={logout}
              className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Applications</p>
                <h3 className="text-3xl font-bold text-slate-900">{applications.length}</h3>
              </div>
              <FiUsers className="text-4xl text-teal-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Active Jobs</p>
                <h3 className="text-3xl font-bold text-slate-900">{jobs.length}</h3>
              </div>
              <FiBriefcase className="text-4xl text-cyan-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Shortlisted</p>
                <h3 className="text-3xl font-bold text-slate-900">
                  {applications.filter((a: any) => a.status === 'SHORTLISTED').length}
                </h3>
              </div>
              <FiUsers className="text-4xl text-green-600" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex gap-4">
          <Link href="/hr/post-job">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all">
              <FiPlus />
              <span>Post New Job</span>
            </button>
          </Link>
          <Link href="/company/applications">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:shadow-lg transition-all">
              <FiUsers />
              <span>Manage Applications</span>
            </button>
          </Link>
          <Link href="/company/candidates">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:shadow-lg transition-all">
              <FiUsers />
              <span>Search Candidates</span>
            </button>
          </Link>
        </div>

        {/* Posted Jobs */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Posted Jobs</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No jobs posted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job: any) => (
                <div key={job.id} className="border border-gray-200 rounded-lg p-4 hover:border-teal-400 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <Link href={`/jobs/${job.id}`}>
                        <h3 className="text-lg font-bold text-slate-900 hover:text-teal-600 cursor-pointer">
                          {job.title}
                        </h3>
                      </Link>
                      <div className="flex gap-4 mt-2 text-sm text-gray-600">
                        <span>{job.location}</span>
                        <span>{job.type}</span>
                        <span>{job.salary}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                        job.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {job.status}
                      </span>
                      <span className="text-sm text-gray-600">
                        {job._count?.applications || 0} applications
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Applications */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Applications</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading applications...</p>
          ) : applications.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No applications yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app: any) => (
                <div key={app.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {app.candidate?.user?.name}
                      </h3>
                      <p className="text-gray-600">{app.candidate?.user?.email}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Applied for: {app.job?.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        Date: {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col space-y-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold text-center ${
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

                  {/* Action Buttons */}
                  {app.status === 'PENDING' && (
                    <div className="flex space-x-2">
                      <button
                        onClick={() => updateApplicationStatus(app.id, 'REVIEWED')}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
                      >
                        Mark Reviewed
                      </button>
                      <button
                        onClick={() => updateApplicationStatus(app.id, 'SHORTLISTED')}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => updateApplicationStatus(app.id, 'REJECTED')}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
