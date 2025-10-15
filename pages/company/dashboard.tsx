import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiBriefcase, FiUsers, FiLogOut, FiPlus, FiEdit, FiUserPlus, FiFileText, FiCreditCard } from 'react-icons/fi';

export default function CompanyDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [company, setCompany] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [hrTeam, setHrTeam] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'COMPANY_ADMIN') {
      router.push('/');
    } else if (user) {
      // Redirect to unified dashboard
      const tab = router.query.tab || 'overview';
      router.push(`/company/dashboard-unified?tab=${tab}`);
    }
  }, [user, loading]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      // Get company info first
      const companyData = await api.getMyCompany();
      setCompany(companyData);
      
      // Extract HR team from company data
      setHrTeam(companyData.hrs || []);
      
      // Fetch jobs and applications for this company
      const [jobsResponse, applicationsData] = await Promise.all([
        api.getJobs({ companyId: companyData.id }),
        api.getApplications(),
      ]);
      
      // Handle paginated response from jobs API
      const jobsList = jobsResponse.jobs || jobsResponse;
      setJobs(Array.isArray(jobsList) ? jobsList : []);
      setApplications(Array.isArray(applicationsData) ? applicationsData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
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
      <header className="bg-slate-900/95 backdrop-blur-md shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5 flex justify-between items-center">
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <FiHeart className="text-3xl text-teal-400" />
              <h1 className="text-3xl font-bold text-white">Joblomo</h1>
            </div>
          </Link>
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

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Company Dashboard</h1>
          <p className="text-gray-600">Manage your company profile and job postings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <FiBriefcase className="text-4xl text-teal-600" />
              <span className="text-3xl font-bold text-slate-900">{jobs.length}</span>
            </div>
            <p className="text-gray-600">Active Jobs</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <FiUsers className="text-4xl text-cyan-600" />
              <span className="text-3xl font-bold text-slate-900">{applications.length}</span>
            </div>
            <p className="text-gray-600">Total Applications</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <FiUsers className="text-4xl text-purple-600" />
              <span className="text-3xl font-bold text-slate-900">{hrTeam.length}</span>
            </div>
            <p className="text-gray-600">HR Team Members</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <Link href="/hr/post-job" className="w-full">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all w-full justify-center">
              <FiPlus />
              <span>Post New Job</span>
            </button>
          </Link>
          <Link href="/company/applications" className="w-full">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:shadow-lg transition-all w-full justify-center">
              <FiFileText />
              <span>Manage Applications</span>
            </button>
          </Link>
          <Link href="/company/candidates" className="w-full">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg hover:shadow-lg transition-all w-full justify-center">
              <FiUsers />
              <span>Search Candidates</span>
            </button>
          </Link>
          <Link href="/company/hr-team" className="w-full">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:shadow-lg transition-all w-full justify-center">
              <FiUserPlus />
              <span>Manage HR Team</span>
            </button>
          </Link>
          <Link href="/company/subscription" className="w-full">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:shadow-lg transition-all w-full justify-center">
              <FiCreditCard />
              <span>Subscription</span>
            </button>
          </Link>
          <Link href="/company/profile" className="w-full">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all w-full justify-center">
              <FiEdit />
              <span>Edit Profile</span>
            </button>
          </Link>
        </div>

        {/* Posted Jobs */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200 mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Your Posted Jobs</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <FiBriefcase className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No jobs posted yet</h3>
              <p className="text-gray-600 mb-6">Start hiring by posting your first job</p>
              <Link href="/hr/post-job">
                <button className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all">
                  Post Your First Job
                </button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job: any) => (
                <div key={job.id} className="p-4 border border-slate-200 rounded-xl hover:border-teal-400 hover:shadow-lg transition-all">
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
                      <div className="flex gap-2 mt-3">
                        {job.skills?.slice(0, 3).map((skill: string, index: number) => (
                          <span key={index} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                        job.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-700' :
                        job.status === 'PAUSED' ? 'bg-orange-100 text-orange-700' :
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

        {/* Recent Applications */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Applications</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading applications...</p>
          ) : applications.length === 0 ? (
            <div className="text-center py-8">
              <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">No applications yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.slice(0, 5).map((app: any) => (
                <div key={app.id} className="p-4 border border-slate-200 rounded-xl">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">
                        {app.candidate?.user?.name}
                      </h3>
                      <p className="text-gray-600">{app.candidate?.user?.email}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Applied for: {app.job?.title}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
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
      </div>
    </div>
  );
}
