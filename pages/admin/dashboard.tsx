import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiUsers, FiBriefcase, FiHome, FiUserPlus, FiEye, FiLogOut, FiTrash2 } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalCompanies: 0,
    totalApplications: 0,
    candidates: 0,
    hrs: 0,
    advisors: 0,
  });
  const [users, setUsers] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'jobs' | 'companies' | 'advisors'>('users');
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/admin/dashboard');
    } else if (user && user.role !== 'SUPER_ADMIN') {
      alert('Access Denied: Super Admin role required');
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, loading]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [usersData, jobsData, companiesData] = await Promise.all([
        api.getUsers(),
        api.getJobs(),
        api.getCompanies(),
      ]);

      setUsers(Array.isArray(usersData) ? usersData : []);
      setJobs(Array.isArray(jobsData) ? jobsData : []);
      setCompanies(Array.isArray(companiesData) ? companiesData : []);

      // Calculate stats
      const candidates = usersData.filter((u: any) => u.role === 'CANDIDATE').length;
      const hrs = usersData.filter((u: any) => u.role === 'HR').length;
      const advisors = usersData.filter((u: any) => u.role === 'CAREER_ADVISOR').length;

      setStats({
        totalUsers: usersData.length,
        totalJobs: jobsData.length,
        totalCompanies: companiesData.length,
        totalApplications: 0,
        candidates,
        hrs,
        advisors,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string, userRole: string) => {
    if (userRole === 'SUPER_ADMIN') {
      alert('Cannot delete Super Admin users!');
      return;
    }

    const confirmed = confirm(`Are you sure you want to delete user "${userName}"?\n\nThis will permanently delete:\n- User account\n- All related data (applications, saved jobs, etc.)\n\nThis action cannot be undone!`);
    
    if (!confirmed) return;

    try {
      // Delete user via API
      const response = await fetch(`http://localhost:4000/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Try to parse error message from response
        let errorMessage = 'Failed to delete user';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, try to get text
          try {
            const errorText = await response.text();
            if (errorText) errorMessage = errorText;
          } catch (e2) {
            // Use default error message
          }
        }
        throw new Error(errorMessage);
      }

      alert(`User "${userName}" has been deleted successfully!`);
      fetchData(); // Refresh the data
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(`Failed to delete user: ${error.message || 'Unknown error'}`);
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
              <h1 className="text-3xl font-bold text-white">Joblomo Admin</h1>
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Super Admin Dashboard</h1>
          <p className="text-gray-600">Manage your entire platform from here</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <FiUsers className="text-4xl" />
              <span className="text-3xl font-bold">{stats.totalUsers}</span>
            </div>
            <p className="text-teal-100">Total Users</p>
            <div className="mt-3 text-sm">
              <div>Candidates: {stats.candidates}</div>
              <div>HR: {stats.hrs}</div>
              <div>Advisors: {stats.advisors}</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <FiBriefcase className="text-4xl" />
              <span className="text-3xl font-bold">{stats.totalJobs}</span>
            </div>
            <p className="text-purple-100">Total Jobs</p>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <FiHome className="text-4xl" />
              <span className="text-3xl font-bold">{stats.totalCompanies}</span>
            </div>
            <p className="text-orange-100">Total Companies</p>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <FiUserPlus className="text-4xl" />
              <span className="text-3xl font-bold">{stats.advisors}</span>
            </div>
            <p className="text-blue-100">Career Advisors</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex gap-4">
          <Link href="/admin/create-advisor">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all">
              <FiUserPlus />
              <span>Create Career Advisor</span>
            </button>
          </Link>
          <Link href="/jobs">
            <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all">
              <FiEye />
              <span>View All Jobs</span>
            </button>
          </Link>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="border-b border-slate-200">
            <div className="flex overflow-x-auto">
              <button
                onClick={() => setActiveTab('users')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'users'
                    ? 'text-teal-600 border-b-2 border-teal-600'
                    : 'text-gray-600 hover:text-slate-900'
                }`}
              >
                All Users ({stats.totalUsers})
              </button>
              <button
                onClick={() => setActiveTab('jobs')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'jobs'
                    ? 'text-teal-600 border-b-2 border-teal-600'
                    : 'text-gray-600 hover:text-slate-900'
                }`}
              >
                All Jobs ({stats.totalJobs})
              </button>
              <button
                onClick={() => setActiveTab('companies')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'companies'
                    ? 'text-teal-600 border-b-2 border-teal-600'
                    : 'text-gray-600 hover:text-slate-900'
                }`}
              >
                All Companies ({stats.totalCompanies})
              </button>
              <button
                onClick={() => setActiveTab('advisors')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors whitespace-nowrap ${
                  activeTab === 'advisors'
                    ? 'text-teal-600 border-b-2 border-teal-600'
                    : 'text-gray-600 hover:text-slate-900'
                }`}
              >
                Career Advisors ({stats.advisors})
              </button>
            </div>
          </div>

          <div className="p-6">
            {loadingData ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading data...</p>
              </div>
            ) : (
              <>
                {/* Users Tab */}
                {activeTab === 'users' && (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Name</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Email</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Role</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Status</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Joined</th>
                          <th className="text-left py-3 px-4 font-semibold text-slate-900">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user: any) => (
                          <tr key={user.id} className="border-b border-slate-100 hover:bg-slate-50">
                            <td className="py-3 px-4">{user.name}</td>
                            <td className="py-3 px-4 text-gray-600">{user.email}</td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                user.role === 'SUPER_ADMIN' ? 'bg-red-100 text-red-700' :
                                user.role === 'CAREER_ADVISOR' ? 'bg-purple-100 text-purple-700' :
                                user.role === 'COMPANY_ADMIN' ? 'bg-blue-100 text-blue-700' :
                                user.role === 'HR' ? 'bg-cyan-100 text-cyan-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {user.role}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                user.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {user.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-gray-600 text-sm">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            <td className="py-3 px-4">
                              {user.role !== 'SUPER_ADMIN' && (
                                <button
                                  onClick={() => handleDeleteUser(user.id, user.name, user.role)}
                                  className="flex items-center gap-2 px-3 py-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                                  title="Delete user"
                                >
                                  <FiTrash2 className="w-4 h-4" />
                                  Delete
                                </button>
                              )}
                              {user.role === 'SUPER_ADMIN' && (
                                <span className="text-xs text-gray-400 italic">Protected</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Jobs Tab */}
                {activeTab === 'jobs' && (
                  <div className="space-y-4">
                    {jobs.map((job: any) => (
                      <div key={job.id} className="p-4 border border-slate-200 rounded-xl hover:border-teal-400 transition-all">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <Link href={`/jobs/${job.id}`}>
                              <h3 className="text-lg font-bold text-slate-900 hover:text-teal-600 cursor-pointer">
                                {job.title}
                              </h3>
                            </Link>
                            <p className="text-gray-600">{job.company?.name}</p>
                            <div className="flex gap-4 mt-2 text-sm text-gray-600">
                              <span>{job.location}</span>
                              <span>{job.type}</span>
                              <span>{job.salary}</span>
                            </div>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                            job.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-700' :
                            job.status === 'PAUSED' ? 'bg-orange-100 text-orange-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {job.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Companies Tab */}
                {activeTab === 'companies' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {companies.map((company: any) => (
                      <Link key={company.id} href={`/companies/${company.id}`}>
                        <div className="p-4 border border-slate-200 rounded-xl hover:border-teal-400 transition-all cursor-pointer">
                          <h3 className="text-lg font-bold text-slate-900 mb-2">{company.name}</h3>
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                            {company.description || 'No description'}
                          </p>
                          <div className="flex gap-4 text-sm text-gray-600">
                            {company.industry && <span>{company.industry}</span>}
                            {company.location && <span>{company.location}</span>}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Advisors Tab */}
                {activeTab === 'advisors' && (
                  <div>
                    {users.filter((u: any) => u.role === 'CAREER_ADVISOR').length === 0 ? (
                      <div className="text-center py-12">
                        <FiUserPlus className="text-6xl text-gray-300 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-slate-900 mb-2">No Career Advisors Yet</h3>
                        <p className="text-gray-600 mb-6">Create career advisors to help your users</p>
                        <Link href="/admin/create-advisor">
                          <button className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transition-all font-semibold">
                            Create First Advisor
                          </button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {users.filter((u: any) => u.role === 'CAREER_ADVISOR').map((advisor: any) => (
                          <div key={advisor.id} className="p-4 border border-slate-200 rounded-xl">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="text-lg font-bold text-slate-900">{advisor.name}</h3>
                                <p className="text-gray-600">{advisor.email}</p>
                                <p className="text-sm text-gray-500 mt-2">
                                  Joined: {new Date(advisor.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                advisor.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {advisor.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
