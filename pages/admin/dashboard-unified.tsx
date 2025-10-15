import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import DashboardLayout from '../../components/DashboardLayout';
import { formatINR } from '../../lib/currency';
import { 
  FiUsers, 
  FiBriefcase, 
  FiDollarSign,
  FiTrendingUp,
  FiCheckCircle,
  FiXCircle,
  FiBarChart,
} from 'react-icons/fi';

type TabType = 'overview' | 'companies' | 'users' | 'jobs' | 'analytics' | 'subscriptions';

export default function AdminDashboardUnified() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { tab = 'overview' } = router.query;
  const activeTab = tab as TabType;

  const [companies, setCompanies] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'SUPER_ADMIN') {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      
      // Fetch based on active tab
      if (activeTab === 'overview') {
        const [companiesData, usersData, jobsData] = await Promise.all([
          api.getCompanies(),
          api.getUsers(),
          api.getJobs(),
        ]);
        setCompanies(companiesData);
        setUsers(usersData);
        setJobs(Array.isArray(jobsData) ? jobsData : jobsData.jobs || []);
        
        // Calculate stats
        setStats({
          totalCompanies: companiesData.length,
          pendingApprovals: companiesData.filter((c: any) => c.approvalStatus === 'PENDING').length,
          totalUsers: usersData.length,
          totalJobs: Array.isArray(jobsData) ? jobsData.length : jobsData.jobs?.length || 0,
          activeJobs: Array.isArray(jobsData) 
            ? jobsData.filter((j: any) => j.status === 'ACTIVE').length 
            : jobsData.jobs?.filter((j: any) => j.status === 'ACTIVE').length || 0,
        });
      } else if (activeTab === 'companies') {
        const companiesData = await api.getCompanies();
        setCompanies(companiesData);
      } else if (activeTab === 'users') {
        const usersData = await api.getUsers();
        setUsers(usersData);
      } else if (activeTab === 'jobs') {
        const jobsData = await api.getJobs();
        setJobs(Array.isArray(jobsData) ? jobsData : jobsData.jobs || []);
      } else if (activeTab === 'subscriptions') {
        try {
          const subsData = await api.getAllCompanySubscriptions();
          setSubscriptions(subsData);
        } catch (error) {
          console.error('Error fetching subscriptions:', error);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleApproveCompany = async (companyId: string) => {
    try {
      await api.approveCompany(companyId);
      showMessage('success', 'Company approved successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to approve company');
    }
  };

  const handleRejectCompany = async (companyId: string, reason: string) => {
    try {
      await api.rejectCompany(companyId, reason);
      showMessage('success', 'Company rejected');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to reject company');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  if (authLoading || !user) {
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
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Admin Dashboard 👑</h1>
            <p className="text-gray-600">Platform overview and management</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Companies</p>
                  <h3 className="text-3xl font-bold text-slate-900">{stats?.totalCompanies || 0}</h3>
                  <p className="text-xs text-yellow-600 mt-1">
                    {stats?.pendingApprovals || 0} pending approval
                  </p>
                </div>
                <FiUsers className="text-4xl text-teal-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Users</p>
                  <h3 className="text-3xl font-bold text-slate-900">{stats?.totalUsers || 0}</h3>
                </div>
                <FiUsers className="text-4xl text-cyan-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Jobs</p>
                  <h3 className="text-3xl font-bold text-slate-900">{stats?.totalJobs || 0}</h3>
                  <p className="text-xs text-green-600 mt-1">
                    {stats?.activeJobs || 0} active
                  </p>
                </div>
                <FiBriefcase className="text-4xl text-purple-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Platform Health</p>
                  <h3 className="text-3xl font-bold text-green-600">98%</h3>
                </div>
                <FiTrendingUp className="text-4xl text-green-600" />
              </div>
            </div>
          </div>

          {/* Pending Approvals */}
          {companies.filter(c => c.approvalStatus === 'PENDING').length > 0 && (
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-2xl p-6 mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">
                ⚠️ Pending Company Approvals ({companies.filter(c => c.approvalStatus === 'PENDING').length})
              </h2>
              <div className="space-y-4">
                {companies.filter(c => c.approvalStatus === 'PENDING').slice(0, 3).map((company: any) => (
                  <div key={company.id} className="bg-white rounded-lg p-4 border border-yellow-200">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-900">{company.name}</h3>
                        <p className="text-sm text-gray-600">{company.industry} • {company.location}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Registered {new Date(company.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveCompany(company.id)}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRejectCompany(company.id, 'Does not meet requirements')}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Activity</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-green-500 pl-4 py-2">
                <p className="text-sm font-semibold text-slate-900">New company registered</p>
                <p className="text-xs text-gray-600">2 hours ago</p>
              </div>
              <div className="border-l-4 border-blue-500 pl-4 py-2">
                <p className="text-sm font-semibold text-slate-900">New job posted</p>
                <p className="text-xs text-gray-600">5 hours ago</p>
              </div>
              <div className="border-l-4 border-purple-500 pl-4 py-2">
                <p className="text-sm font-semibold text-slate-900">User registered</p>
                <p className="text-xs text-gray-600">1 day ago</p>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Companies Tab */}
      {activeTab === 'companies' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Manage Companies</h1>
          
          {/* Filter Tabs */}
          <div className="flex gap-4 mb-6">
            <button className="px-4 py-2 bg-white border-2 border-teal-500 text-teal-600 rounded-lg font-semibold">
              All ({companies.length})
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:border-teal-500">
              Pending ({companies.filter(c => c.approvalStatus === 'PENDING').length})
            </button>
            <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:border-teal-500">
              Approved ({companies.filter(c => c.approvalStatus === 'APPROVED').length})
            </button>
          </div>

          <div className="space-y-4">
            {companies.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No companies yet.</p>
              </div>
            ) : (
              companies.map((company: any) => (
                <div key={company.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        {company.logo && (
                          <img src={company.logo} alt={company.name} className="w-12 h-12 rounded-lg object-cover" />
                        )}
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">{company.name}</h3>
                          <p className="text-gray-600 text-sm">{company.industry} • {company.location}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500">
                        Registered {new Date(company.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        company.approvalStatus === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        company.approvalStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {company.approvalStatus}
                      </span>
                      {company.approvalStatus === 'PENDING' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApproveCompany(company.id)}
                            className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                          >
                            <FiCheckCircle />
                          </button>
                          <button
                            onClick={() => handleRejectCompany(company.id, 'Does not meet requirements')}
                            className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                          >
                            <FiXCircle />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Manage Users</h1>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <div className="space-y-4">
              {users.length === 0 ? (
                <p className="text-gray-600">No users yet.</p>
              ) : (
                users.slice(0, 20).map((u: any) => (
                  <div key={u.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-slate-900">{u.name}</h3>
                        <p className="text-sm text-gray-600">{u.email}</p>
                        <span className={`inline-block mt-2 px-2 py-1 rounded text-xs font-semibold ${
                          u.role === 'CANDIDATE' ? 'bg-blue-100 text-blue-700' :
                          u.role === 'COMPANY_ADMIN' ? 'bg-purple-100 text-purple-700' :
                          u.role === 'HR' ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role}
                        </span>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        u.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Jobs Tab */}
      {activeTab === 'jobs' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Manage Jobs</h1>
          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                <FiBriefcase className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No jobs yet.</p>
              </div>
            ) : (
              jobs.map((job: any) => (
                <div key={job.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{job.title}</h3>
                      <p className="text-gray-600">{job.company?.name}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {job.location} • Posted {new Date(job.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      job.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Platform Analytics</h1>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <FiBarChart className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-center text-gray-600">Analytics dashboard - Coming soon</p>
          </div>
        </div>
      )}

      {/* Subscriptions Tab */}
      {activeTab === 'subscriptions' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Manage Subscriptions</h1>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <p className="text-gray-600">Subscription management - Integrating existing functionality</p>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
