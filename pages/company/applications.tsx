import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiUser, FiMail, FiPhone, FiFileText, FiArrowLeft, FiExternalLink } from 'react-icons/fi';

export default function ApplicationsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'COMPANY_ADMIN' && user.role !== 'HR') {
      router.push('/');
    } else if (user) {
      fetchApplications();
    }
  }, [user, loading]);

  const fetchApplications = async () => {
    try {
      setLoadingData(true);
      const data = await api.getApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleStatusUpdate = async (applicationId: string, newStatus: string) => {
    try {
      await api.updateApplicationStatus(applicationId, newStatus);
      // Refresh applications list
      await fetchApplications();
      alert('Application status updated successfully!');
    } catch (error: any) {
      console.error('Status update error:', error);
      alert(error.message || 'Failed to update status');
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'ALL') return true;
    return app.status === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-700';
      case 'REVIEWED': return 'bg-blue-100 text-blue-700';
      case 'SHORTLISTED': return 'bg-green-100 text-green-700';
      case 'REJECTED': return 'bg-red-100 text-red-700';
      case 'HIRED': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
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
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Job Applications</h1>
          <p className="text-gray-600">Review and manage candidate applications</p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 flex-wrap">
          {['ALL', 'PENDING', 'REVIEWED', 'SHORTLISTED', 'REJECTED', 'HIRED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filter === status
                  ? 'bg-teal-500 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {status.charAt(0) + status.slice(1).toLowerCase()}
              {status === 'ALL' && ` (${applications.length})`}
              {status !== 'ALL' && ` (${applications.filter(a => a.status === status).length})`}
            </button>
          ))}
        </div>

        {/* Applications List */}
        <div className="space-y-4">
          {loadingData ? (
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200 text-center">
              <p className="text-gray-600">Loading applications...</p>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-xl p-12 border border-slate-200 text-center">
              <FiFileText className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No applications found</h3>
              <p className="text-gray-600">
                {filter === 'ALL' 
                  ? 'No candidates have applied to your jobs yet' 
                  : `No applications with status: ${filter}`}
              </p>
            </div>
          ) : (
            filteredApplications.map((application: any) => (
              <div key={application.id} className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200 hover:border-teal-400 transition-all">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Candidate Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                          {application.candidate?.user?.name || 'Unknown Candidate'}
                        </h3>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-gray-600">
                            <FiMail className="text-teal-600" />
                            <span className="text-sm">{application.candidate?.user?.email}</span>
                          </div>
                          {application.candidate?.user?.phone && (
                            <div className="flex items-center gap-2 text-gray-600">
                              <FiPhone className="text-teal-600" />
                              <span className="text-sm">{application.candidate?.user?.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(application.status)}`}>
                        {application.status}
                      </span>
                    </div>

                    {/* Job Info */}
                    <div className="mb-4 p-4 bg-slate-50 rounded-xl">
                      <p className="text-sm text-gray-600 mb-1">Applied for:</p>
                      <Link href={`/jobs/${application.job?.id}`}>
                        <p className="font-semibold text-slate-900 hover:text-teal-600 cursor-pointer">
                          {application.job?.title}
                        </p>
                      </Link>
                      <p className="text-xs text-gray-500 mt-1">
                        Applied: {new Date(application.appliedAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Cover Letter */}
                    {application.coverLetter && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-slate-900 mb-2">Cover Letter:</p>
                        <p className="text-sm text-gray-700 bg-slate-50 p-3 rounded-lg">
                          {application.coverLetter}
                        </p>
                      </div>
                    )}

                    {/* Resume Link */}
                    {application.resumeUrl && (
                      <div className="flex gap-3">
                        <a
                          href={application.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-medium text-sm"
                        >
                          <FiExternalLink />
                          View Resume
                        </a>
                        <a
                          href={application.resumeUrl}
                          download
                          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          <FiFileText />
                          Download Resume
                        </a>
                      </div>
                    )}
                    
                    {/* Candidate Skills */}
                    {application.candidate?.skills && application.candidate.skills.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-semibold text-slate-900 mb-2">Skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {application.candidate.skills.map((skill: string, index: number) => (
                            <span key={index} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="lg:w-64 space-y-3">
                    <p className="text-sm font-semibold text-slate-900 mb-2">Update Status:</p>
                    
                    {/* All Status Options - Always Available */}
                    {application.status !== 'PENDING' && (
                      <button
                        onClick={() => handleStatusUpdate(application.id, 'PENDING')}
                        className="w-full px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium text-sm"
                      >
                        Mark as Pending
                      </button>
                    )}
                    {application.status !== 'REVIEWED' && (
                      <button
                        onClick={() => handleStatusUpdate(application.id, 'REVIEWED')}
                        className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium text-sm"
                      >
                        Mark as Reviewed
                      </button>
                    )}
                    {application.status !== 'SHORTLISTED' && (
                      <button
                        onClick={() => handleStatusUpdate(application.id, 'SHORTLISTED')}
                        className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium text-sm"
                      >
                        Shortlist
                      </button>
                    )}
                    {application.status !== 'HIRED' && (
                      <button
                        onClick={() => handleStatusUpdate(application.id, 'HIRED')}
                        className="w-full px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors font-medium text-sm"
                      >
                        Mark as Hired
                      </button>
                    )}
                    {application.status !== 'REJECTED' && (
                      <button
                        onClick={() => handleStatusUpdate(application.id, 'REJECTED')}
                        className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-sm"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
