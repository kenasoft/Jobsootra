import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import DashboardLayout from '../../components/DashboardLayout';
import { 
  FiBriefcase, 
  FiUsers,
  FiTrendingUp,
  FiPlus,
  FiActivity,
  FiUpload,
  FiDownload,
} from 'react-icons/fi';

type TabType = 'overview' | 'companies' | 'post-job' | 'jobs' | 'activities';

export default function AdvisorDashboardUnified() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { tab = 'overview' } = router.query;
  const activeTab = tab as TabType;

  const [companies, setCompanies] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    experience: '',
    type: 'Full Time',
    companyId: '',
    skills: [] as string[],
    positions: 1,
    expiresAt: '',
  });
  
  const [bulkUploadFile, setBulkUploadFile] = useState<File | null>(null);
  const [uploadingBulk, setUploadingBulk] = useState(false);
  const [bulkUploadResults, setBulkUploadResults] = useState<any>(null);
  const [showBulkUploadModal, setShowBulkUploadModal] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'CAREER_ADVISOR') {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, authLoading]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      
      // Fetch all companies
      const companiesData = await api.getCompanies();
      setCompanies(Array.isArray(companiesData) ? companiesData : []);

      // Fetch jobs
      const jobsData = await api.getJobs();
      const jobsList = Array.isArray(jobsData) ? jobsData : jobsData.jobs || [];
      setJobs(jobsList);

      // Activities will be empty for now (can be implemented later)
      setActivities([]);

      // Calculate stats
      setStats({
        assignedCompanies: Array.isArray(companiesData) ? companiesData.length : 0,
        jobsPosted: jobsList.length,
        activeJobs: jobsList.filter((j: any) => j.status === 'ACTIVE').length,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handlePostJob = async () => {
    try {
      setSaving(true);
      await api.createJob(jobForm);
      showMessage('success', 'Job posted successfully!');
      setJobForm({
        title: '',
        description: '',
        location: '',
        salary: '',
        experience: '',
        type: 'Full Time',
        companyId: '',
        skills: [],
        positions: 1,
        expiresAt: '',
      });
      await fetchData();
      router.push('/advisor/dashboard-unified?tab=jobs');
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to post job');
    } finally {
      setSaving(false);
    }
  };

  const handleBulkUpload = async () => {
    if (!bulkUploadFile) {
      showMessage('error', 'Please select a file to upload');
      return;
    }

    try {
      setUploadingBulk(true);
      const result = await api.bulkUploadJobs(bulkUploadFile);
      setBulkUploadResults(result);
      showMessage('success', `Successfully processed ${result.successful} jobs. ${result.failed} failed.`);
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to upload jobs');
    } finally {
      setUploadingBulk(false);
    }
  };

  const handleDownloadTemplate = () => {
    // Create CSV template
    const headers = ['Company Name', 'Job Title', 'Description', 'Location', 'Salary', 'Experience', 'Type', 'Skills (comma-separated)', 'Positions', 'Deadline (YYYY-MM-DD)'];
    const sampleRow = ['Tech Corp', 'Software Engineer', 'Develop and maintain software applications', 'Bangalore', '10-15 LPA', '2-4 years', 'Full Time', 'JavaScript,React,Node.js', '2', '2025-12-31'];
    
    const csvContent = [
      headers.join(','),
      sampleRow.join(','),
    ].join('\\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'job_upload_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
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
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {user.name}! 🎯</h1>
            <p className="text-gray-600">Career Advisor Dashboard</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Assigned Companies</p>
                  <h3 className="text-3xl font-bold text-slate-900">{stats?.assignedCompanies || 0}</h3>
                </div>
                <FiUsers className="text-4xl text-teal-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Jobs Posted</p>
                  <h3 className="text-3xl font-bold text-slate-900">{stats?.jobsPosted || 0}</h3>
                  <p className="text-xs text-green-600 mt-1">
                    {stats?.activeJobs || 0} active
                  </p>
                </div>
                <FiBriefcase className="text-4xl text-cyan-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Performance</p>
                  <h3 className="text-3xl font-bold text-green-600">95%</h3>
                </div>
                <FiTrendingUp className="text-4xl text-green-600" />
              </div>
            </div>
          </div>

          {/* Assigned Companies */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">My Companies</h2>
            {companies.length === 0 ? (
              <p className="text-gray-600">No companies assigned yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companies.slice(0, 4).map((company: any) => (
                  <div key={company.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-3">
                      {company.logo && (
                        <img src={company.logo} alt={company.name} className="w-12 h-12 rounded-lg object-cover" />
                      )}
                      <div>
                        <h3 className="font-semibold text-slate-900">{company.name}</h3>
                        <p className="text-sm text-gray-600">{company.industry}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Activities</h2>
            {activities.length === 0 ? (
              <p className="text-gray-600">No recent activities.</p>
            ) : (
              <div className="space-y-4">
                {activities.slice(0, 5).map((activity: any) => (
                  <div key={activity.id} className="border-l-4 border-teal-500 pl-4 py-2">
                    <p className="text-sm font-semibold text-slate-900">{activity.action}</p>
                    <p className="text-xs text-gray-600">{new Date(activity.createdAt).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Companies Tab */}
      {activeTab === 'companies' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">My Assigned Companies</h1>
          <div className="space-y-4">
            {companies.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No companies assigned yet.</p>
              </div>
            ) : (
              companies.map((company: any) => (
                <div key={company.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                  <div className="flex items-start gap-4">
                    {company.logo && (
                      <img src={company.logo} alt={company.name} className="w-16 h-16 rounded-lg object-cover" />
                    )}
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-900">{company.name}</h3>
                      <p className="text-gray-600">{company.industry} • {company.location}</p>
                      <p className="text-sm text-gray-500 mt-2">{company.description}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Post Job Tab */}
      {activeTab === 'post-job' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold text-slate-900">Post Job for Company</h1>
            <button
              onClick={() => setShowBulkUploadModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all"
            >
              <FiUpload />
              Bulk Upload Jobs
            </button>
          </div>
          
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Select Company *</label>
                <select
                  value={jobForm.companyId}
                  onChange={(e) => setJobForm({ ...jobForm, companyId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Select a company</option>
                  {companies.map((company: any) => (
                    <option key={company.id} value={company.id}>{company.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Title *</label>
                <input
                  type="text"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. Senior Software Engineer"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Location *</label>
                <input
                  type="text"
                  value={jobForm.location}
                  onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. Bangalore, India"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Salary Range *</label>
                <input
                  type="text"
                  value={jobForm.salary}
                  onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. ₹15-20 LPA"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Experience Required *</label>
                <input
                  type="text"
                  value={jobForm.experience}
                  onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. 3-5 years"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Type *</label>
                <select
                  value={jobForm.type}
                  onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                >
                  <option>Full Time</option>
                  <option>Part Time</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Number of Positions *</label>
                <input
                  type="number"
                  value={jobForm.positions}
                  onChange={(e) => setJobForm({ ...jobForm, positions: parseInt(e.target.value) || 1 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  min="1"
                  placeholder="1"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Expiry Date</label>
                <input
                  type="date"
                  value={jobForm.expiresAt}
                  onChange={(e) => setJobForm({ ...jobForm, expiresAt: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  min={new Date().toISOString().split('T')[0]}
                />
                <p className="text-xs text-gray-600 mt-1">When this job posting will expire</p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Description *</label>
                <textarea
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="Describe the role, responsibilities, and requirements..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-6">
              <button
                onClick={() => router.push('/advisor/dashboard-unified?tab=jobs')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handlePostJob}
                disabled={saving || !jobForm.title || !jobForm.companyId}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
              >
                <FiPlus />
                {saving ? 'Posting...' : 'Post Job'}
              </button>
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
                <p className="text-gray-600 mb-4">No jobs posted yet.</p>
                <button
                  onClick={() => router.push('/advisor/dashboard-unified?tab=post-job')}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Post Your First Job
                </button>
              </div>
            ) : (
              jobs.map((job: any) => (
                <div key={job.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{job.title}</h3>
                      <p className="text-gray-600">{job.company?.name}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {job.location} • {job._count?.applications || 0} applications
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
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

      {/* Activities Tab */}
      {activeTab === 'activities' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Activity Log</h1>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            {activities.length === 0 ? (
              <div className="text-center py-12">
                <FiActivity className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No activities yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activities.map((activity: any) => (
                  <div key={activity.id} className="border-l-4 border-teal-500 pl-4 py-3">
                    <p className="font-semibold text-slate-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Bulk Upload Modal */}
      {showBulkUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Bulk Upload Jobs</h2>
            
            <div className="space-y-6">
              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">📋 Instructions:</h3>
                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Download the template CSV file below</li>
                  <li>Fill in job details for each row</li>
                  <li>Use exact company names that exist in the system (case-insensitive)</li>
                  <li>If a company doesn't exist, it will be skipped with an error</li>
                  <li>Upload the completed CSV file</li>
                </ul>
              </div>              
              {/* Download Template */}
              <button
                onClick={handleDownloadTemplate}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-teal-500 text-teal-600 rounded-lg hover:bg-teal-50 transition-all font-medium"
              >
                <FiDownload />
                Download Template (CSV)
              </button>
              
              {/* File Upload */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Upload File (CSV or Excel)
                </label>
                <label className="cursor-pointer block">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-teal-500 transition-colors">
                    {bulkUploadFile ? (
                      <div>
                        <FiUpload className="mx-auto text-4xl text-teal-600 mb-2" />
                        <p className="text-sm font-medium text-slate-900">{bulkUploadFile.name}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {(bulkUploadFile.size / 1024).toFixed(2)} KB
                        </p>
                      </div>
                    ) : (
                      <div>
                        <FiUpload className="mx-auto text-4xl text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">Click to select file</p>
                        <p className="text-xs text-gray-500 mt-1">CSV or Excel (.xlsx, .xls)</p>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={(e) => setBulkUploadFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              
              {/* Results */}
              {bulkUploadResults && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">✅ Upload Results:</h3>
                  <p className="text-sm text-green-800">
                    Successfully created: {bulkUploadResults.successful} jobs
                  </p>
                  {bulkUploadResults.failed > 0 && (
                    <p className="text-sm text-red-600 mt-1">
                      Failed: {bulkUploadResults.failed} jobs
                    </p>
                  )}
                  {bulkUploadResults.errors && bulkUploadResults.errors.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs font-semibold text-red-700">Errors:</p>
                      <ul className="text-xs text-red-600 list-disc list-inside">
                        {bulkUploadResults.errors.slice(0, 5).map((error: string, idx: number) => (
                          <li key={idx}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
              
              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setShowBulkUploadModal(false);
                    setBulkUploadFile(null);
                    setBulkUploadResults(null);
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-medium"
                  disabled={uploadingBulk}
                >
                  Close
                </button>
                <button
                  onClick={handleBulkUpload}
                  disabled={!bulkUploadFile || uploadingBulk}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:shadow-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingBulk ? 'Uploading...' : 'Upload Jobs'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
