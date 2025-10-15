import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiUserPlus, FiMail, FiTrash2, FiArrowLeft } from 'react-icons/fi';

export default function HRTeamPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [hrTeam, setHrTeam] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteData, setInviteData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    position: '',
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'COMPANY_ADMIN') {
      router.push('/');
    } else if (user) {
      fetchHRTeam();
    }
  }, [user, loading]);

  const fetchHRTeam = async () => {
    try {
      setLoadingData(true);
      const company = await api.getMyCompany();
      // Extract HR team from company data - no separate API call needed
      if (company.hrs && Array.isArray(company.hrs)) {
        // Map HR objects to user format for compatibility
        const hrUsers = company.hrs.map((hr: any) => ({
          id: hr.user?.id || hr.userId,
          name: hr.user?.name || '',
          email: hr.user?.email || '',
          role: 'HR',
          isActive: hr.user?.isActive !== false,
          hr: {
            id: hr.id,
            companyId: hr.companyId,
            department: hr.department,
            position: hr.position,
          },
        }));
        setHrTeam(hrUsers);
      } else {
        setHrTeam([]);
      }
    } catch (error) {
      console.error('Error fetching HR team:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteData.name || !inviteData.email || !inviteData.password) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setInviting(true);
      const company = await api.getMyCompany();
      await api.inviteHR(company.id, inviteData);
      alert('HR invited successfully!');
      setShowInviteModal(false);
      setInviteData({ name: '', email: '', password: '', department: '', position: '' });
      fetchHRTeam();
    } catch (error: any) {
      alert(error.message || 'Failed to invite HR');
    } finally {
      setInviting(false);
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
          <Link href="/company/dashboard">
            <button className="flex items-center gap-2 text-gray-300 hover:text-teal-400 transition-colors">
              <FiArrowLeft />
              Back to Dashboard
            </button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">HR Team Management</h1>
            <p className="text-gray-600">Invite and manage HR team members</p>
          </div>
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
          >
            <FiUserPlus />
            Invite HR
          </button>
        </div>

        {/* HR Team List */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">HR Team Members</h2>
          {loadingData ? (
            <p className="text-gray-600">Loading HR team...</p>
          ) : hrTeam.length === 0 ? (
            <div className="text-center py-12">
              <FiUserPlus className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No HR members yet</h3>
              <p className="text-gray-600 mb-6">Invite HR team members to help manage jobs and applications</p>
              <button
                onClick={() => setShowInviteModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Invite Your First HR
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {hrTeam.map((hr: any) => (
                <div key={hr.id} className="p-6 border border-slate-200 rounded-xl hover:border-teal-400 hover:shadow-lg transition-all">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900">{hr.name}</h3>
                      <div className="flex items-center gap-2 mt-2 text-gray-600">
                        <FiMail className="text-teal-600" />
                        <span>{hr.email}</span>
                      </div>
                      {hr.hr?.department && (
                        <p className="text-sm text-gray-600 mt-2">
                          <span className="font-semibold">Department:</span> {hr.hr.department}
                        </p>
                      )}
                      {hr.hr?.position && (
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Position:</span> {hr.hr.position}
                        </p>
                      )}
                      <div className="flex gap-2 mt-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          hr.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {hr.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-semibold">
                          HR
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite HR Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <h2 className="text-3xl font-bold text-slate-900 mb-6">Invite HR Team Member</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={inviteData.name}
                    onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="John Doe"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={inviteData.email}
                    onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="john@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Temporary Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    value={inviteData.password}
                    onChange={(e) => setInviteData({ ...inviteData, password: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="Minimum 6 characters"
                    required
                    minLength={6}
                  />
                  <p className="text-xs text-gray-500 mt-1">HR will be asked to change this on first login</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    value={inviteData.department}
                    onChange={(e) => setInviteData({ ...inviteData, department: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="e.g. Human Resources"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Position
                  </label>
                  <input
                    type="text"
                    value={inviteData.position}
                    onChange={(e) => setInviteData({ ...inviteData, position: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="e.g. HR Manager"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold transition-all"
                  disabled={inviting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleInvite}
                  disabled={inviting || !inviteData.name || !inviteData.email || !inviteData.password}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {inviting ? 'Inviting...' : 'Send Invite'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
