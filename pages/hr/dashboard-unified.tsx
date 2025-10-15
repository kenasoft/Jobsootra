import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import DashboardLayout from '../../components/DashboardLayout';
import ImageUpload from '../../components/ImageUpload';
import { 
  FiBriefcase, 
  FiFileText, 
  FiUsers,
  FiTrendingUp,
  FiPlus,
  FiEdit,
  FiX,
  FiChevronDown,
  FiChevronUp,
} from 'react-icons/fi';

type TabType = 'overview' | 'post-job' | 'jobs' | 'applications' | 'candidates' | 'profile';

export default function HRDashboardUnified() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { tab = 'overview' } = router.query;
  const activeTab = tab as TabType;

  // Redirect HR to company dashboard (which supports both HR and COMPANY_ADMIN)
  useEffect(() => {
    if (!authLoading && user && user.role === 'HR') {
      const currentTab = tab || 'overview';
      router.replace(`/company/dashboard-unified?tab=${currentTab}`);
    }
  }, [user, authLoading, tab, router]);

  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [candidateFilters, setCandidateFilters] = useState({
    search: '',
    location: '',
    skills: '',
  });
  
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
  });
  
  const [editingJob, setEditingJob] = useState<any>(null);
  const [showEditJobModal, setShowEditJobModal] = useState(false);
  const [applicationComments, setApplicationComments] = useState<{[key: string]: string}>({});
  const [expandedApplications, setExpandedApplications] = useState<Set<string>>(new Set());
  const [expandedJobApplicants, setExpandedJobApplicants] = useState<Set<string>>(new Set());
  const [showShortlistModal, setShowShortlistModal] = useState(false);
  const [selectedCandidateForShortlist, setSelectedCandidateForShortlist] = useState<any>(null);
  const [selectedJobForShortlist, setSelectedJobForShortlist] = useState('');
  const [shortlistedCandidates, setShortlistedCandidates] = useState<any[]>([]);
  const [candidateView, setCandidateView] = useState<'search' | 'shortlisted'>('search');

  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    experience: '',
    type: 'Full Time',
    skills: [] as string[],
    positions: 1,
    expiresAt: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'HR') {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, authLoading, activeTab]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      
      // Get HR's company info from user object
      console.log('Full User Object:', user);
      const hrCompanyId = (user as any)?.hr?.companyId || (user as any)?.companyId;
      console.log('HR Company ID:', hrCompanyId);
      
      const [jobsData, applicationsData] = await Promise.all([
        api.getJobs(), // Get all jobs from backend
        api.getApplications(),
      ]);
      
      const jobsList = Array.isArray(jobsData) ? jobsData : jobsData.jobs || [];
      console.log('=== HR JOB FETCH DEBUG ===');
      console.log('All Jobs from API:', jobsList);
      console.log('Total jobs received:', jobsList.length);
      console.log('HR Company ID:', hrCompanyId);
      console.log('HR Company ID type:', typeof hrCompanyId);
      
      // Filter jobs for HR's company
      const companyJobs = hrCompanyId 
        ? jobsList.filter((job: any) => {
            const jobCompanyId = job.company?.id || job.companyId;
            const strictMatch = jobCompanyId === hrCompanyId;
            const stringMatch = String(jobCompanyId) === String(hrCompanyId);
            console.log(`Job "${job.title}":`, {
              jobCompanyId,
              jobCompanyIdType: typeof jobCompanyId,
              hrCompanyId,
              hrCompanyIdType: typeof hrCompanyId,
              strictMatch,
              stringMatch,
              postedBy: job.postedBy?.name || 'Unknown'
            });
            // Try both strict and string comparison
            return strictMatch || stringMatch;
          })
        : jobsList; // If no company ID, show all (fallback)
      
      console.log('Filtered Company Jobs:', companyJobs);
      console.log('Filtered jobs count:', companyJobs.length);
      console.log('========================');
      
      setJobs(companyJobs);
      setApplications(applicationsData);
      
      // Fetch candidates ONLY if on that tab (to avoid hitting search limits)
      if (activeTab === 'candidates') {
        try {
          const candidatesData = await api.getUsers('CANDIDATE');
          setCandidates(candidatesData || []);
          // Also fetch shortlisted candidates
          const shortlisted = await api.getShortlistedCandidates();
          setShortlistedCandidates(shortlisted || []);
        } catch (error: any) {
          console.error('Error fetching candidates:', error);
          setCandidates([]);
          if (error.message?.includes('limit')) {
            showMessage('error', 'Candidate search limit reached. Please contact your company admin.');
          }
        }
      }
      
      // Populate profile form
      if (user) {
        setProfileForm({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
        });
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handlePostJob = async () => {
    try {
      setSaving(true);
      
      // Get HR's company ID
      const hrCompanyId = (user as any)?.hr?.companyId || (user as any)?.companyId;
      
      if (!hrCompanyId) {
        showMessage('error', 'Company information not found. Please contact admin.');
        return;
      }
      
      // Include companyId when creating job
      await api.createJob({
        ...jobForm,
        companyId: hrCompanyId,
      });
      
      showMessage('success', 'Job posted successfully!');
      setJobForm({
        title: '',
        description: '',
        location: '',
        salary: '',
        experience: '',
        type: 'Full Time',
        skills: [],
        positions: 1,
        expiresAt: '',
      });
      await fetchData();
      router.push('/hr/dashboard-unified?tab=jobs');
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to post job');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await api.updateUser(profileForm);
      showMessage('success', 'Profile updated successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleEditJob = (job: any) => {
    setEditingJob(job);
    setJobForm({
      title: job.title,
      description: job.description,
      location: job.location,
      salary: job.salary,
      experience: job.experience,
      type: job.type,
      skills: job.skills || [],
      positions: job.positions || 1,
      expiresAt: job.expiresAt ? new Date(job.expiresAt).toISOString().split('T')[0] : '',
    });
    setShowEditJobModal(true);
  };

  const handleUpdateJob = async () => {
    if (!editingJob) return;

    try {
      setSaving(true);
      // Only send allowed fields (don't send status)
      await api.updateJob(editingJob.id, jobForm);
      
      // Close modal immediately
      setShowEditJobModal(false);
      setEditingJob(null);
      setSaving(false);
      
      // Show success message
      showMessage('success', 'Job updated successfully!');
      
      // Refresh data in background
      fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update job');
      setSaving(false);
    }
  };

  const handleDeleteJob = async (jobId: string, jobTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${jobTitle}"?`)) {
      return;
    }

    try {
      await api.deleteJob(jobId);
      showMessage('success', 'Job deleted successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete job');
    }
  };

  const toggleApplicationExpand = (appId: string) => {
    const newExpanded = new Set(expandedApplications);
    if (newExpanded.has(appId)) {
      newExpanded.delete(appId);
    } else {
      newExpanded.add(appId);
    }
    setExpandedApplications(newExpanded);
  };

  const handleAddComment = async (appId: string) => {
    const comment = applicationComments[appId];
    if (!comment || !comment.trim()) {
      showMessage('error', 'Please enter a comment');
      return;
    }

    try {
      const app = applications.find(a => a.id === appId);
      const currentStatus = app?.status || 'PENDING';
      
      // Append new comment to existing notes with separator
      const existingNotes = app?.notes || '';
      const userName = user?.name || 'Team Member';
      const timestamp = new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      // Format: [Author • Timestamp] Comment\n---\n
      const newCommentEntry = `[${userName} • ${timestamp}]\n${comment}\n---\n`;
      const updatedNotes = existingNotes ? `${existingNotes}\n${newCommentEntry}` : newCommentEntry;
      
      // Update local state immediately for instant UI feedback
      setApplications(applications.map(a => 
        a.id === appId ? { ...a, notes: updatedNotes } : a
      ));
      
      // Clear the comment input immediately
      setApplicationComments({ ...applicationComments, [appId]: '' });
      
      // Show success message
      showMessage('success', 'Comment added successfully');
      
      // Update backend in background
      await api.updateApplicationStatus(appId, currentStatus, updatedNotes);
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to add comment');
      // Refresh to get correct state on error
      await fetchData();
    }
  };

  const handleUpdateApplicationStatus = async (appId: string, newStatus: string) => {
    // Find the application to get candidate name
    const application = applications.find(app => app.id === appId);
    const candidateName = application?.candidate?.user?.name || 'this candidate';
    
    // Confirm before changing status
    const confirmed = window.confirm(
      `Are you sure you want to change the application status to "${newStatus}" for ${candidateName}?`
    );
    
    if (!confirmed) {
      return; // User clicked "No" or cancelled
    }
    
    try {
      await api.updateApplicationStatus(appId, newStatus);
      showMessage('success', `Application status changed to ${newStatus}`);
      
      // Update local state
      setApplications(applications.map(app => 
        app.id === appId ? { ...app, status: newStatus } : app
      ));
    } catch (error: any) {
      console.error('Status update error:', error);
      console.error('Error message:', error.message);
      console.error('Attempted status:', newStatus);
      
      showMessage('error', error.message || 'Failed to update application status');
      await fetchData();
    }
  };

  const handleQuickStatusChange = async (jobId: string, newStatus: string) => {
    const job = jobs.find(j => j.id === jobId);
    if (!job) {
      showMessage('error', 'Job not found');
      return;
    }

    const confirmed = confirm(`Change job status to ${newStatus}?`);
    if (!confirmed) return;

    try {
      console.log('Changing job status:', { jobId, currentStatus: job.status, newStatus });
      
      // Try dedicated status endpoint first
      try {
        await api.updateJobStatus(jobId, newStatus);
        console.log('Status updated via updateJobStatus');
      } catch (statusError: any) {
        console.log('updateJobStatus failed, trying updateJob:', statusError.message);
        // If status endpoint doesn't exist (404), try full update
        if (statusError.message?.includes('404') || statusError.message?.includes('Not Found')) {
          // Try with minimal required fields only
          await api.updateJob(jobId, {
            title: job.title,
            description: job.description,
            location: job.location,
            salary: job.salary,
            experience: job.experience,
            type: job.type,
            status: newStatus,
          });
          console.log('Status updated via updateJob');
        } else {
          throw statusError;
        }
      }
      
      // Update local state immediately for instant feedback
      setJobs(jobs.map(j => 
        j.id === jobId 
          ? { ...j, status: newStatus, updatedAt: new Date().toISOString() }
          : j
      ));
      
      showMessage('success', `Job ${newStatus.toLowerCase()} successfully!`);
      
      // Refresh data after a short delay to ensure backend is updated
      setTimeout(() => {
        fetchData();
      }, 500);
    } catch (error: any) {
      console.error('Error updating job status:', error);
      showMessage('error', error.message || 'Failed to update job status');
      // Refresh to get current state
      setTimeout(() => {
        fetchData();
      }, 500);
    }
  };

  const toggleJobApplicants = (jobId: string) => {
    const newExpanded = new Set(expandedJobApplicants);
    if (newExpanded.has(jobId)) {
      newExpanded.delete(jobId);
    } else {
      newExpanded.add(jobId);
    }
    setExpandedJobApplicants(newExpanded);
  };

  const getJobApplications = (jobId: string) => {
    return applications.filter((app: any) => app.job?.id === jobId || app.jobId === jobId);
  };

  const handleOpenShortlistModal = (candidate: any) => {
    setSelectedCandidateForShortlist(candidate);
    setSelectedJobForShortlist('');
    setShowShortlistModal(true);
  };

  const handleShortlistCandidate = async () => {
    if (!selectedJobForShortlist) {
      showMessage('error', 'Please select a job to shortlist for');
      return;
    }

    try {
      await api.shortlistCandidate(selectedCandidateForShortlist.id, selectedJobForShortlist);
      showMessage('success', 'Candidate shortlisted successfully!');
      setShowShortlistModal(false);
      setSelectedCandidateForShortlist(null);
      setSelectedJobForShortlist('');
      // Refresh shortlisted candidates if on that tab
      if (activeTab === 'candidates') {
        const shortlisted = await api.getShortlistedCandidates();
        setShortlistedCandidates(shortlisted || []);
      }
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to shortlist candidate');
    }
  };

  const handleRemoveShortlisted = async (id: string) => {
    if (!confirm('Are you sure you want to remove this candidate from shortlist?')) {
      return;
    }

    try {
      await api.removeShortlistedCandidate(id);
      showMessage('success', 'Candidate removed from shortlist');
      const shortlisted = await api.getShortlistedCandidates();
      setShortlistedCandidates(shortlisted || []);
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to remove candidate');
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
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-slate-900 mb-1">Welcome back, {user.name}! 👋</h1>
            <p className="text-gray-600 text-sm">Here's your HR dashboard overview.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xs mb-1">Total Applications</p>
                  <h3 className="text-2xl font-bold text-slate-900">{applications.length}</h3>
                </div>
                <FiUsers className="text-3xl text-teal-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xs mb-1">Active Jobs</p>
                  <h3 className="text-2xl font-bold text-slate-900">{jobs.length}</h3>
                </div>
                <FiBriefcase className="text-3xl text-cyan-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-xs mb-1">Shortlisted</p>
                  <h3 className="text-2xl font-bold text-slate-900">
                    {applications.filter((a: any) => a.status === 'SHORTLISTED').length}
                  </h3>
                </div>
                <FiUsers className="text-3xl text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-3">Recent Applications</h2>
            {applications.length === 0 ? (
              <p className="text-gray-600">No applications yet.</p>
            ) : (
              <div className="space-y-3">
                {applications.slice(0, 5).map((app: any) => (
                  <div key={app.id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-slate-900">{app.candidate?.user?.name}</h3>
                        <p className="text-gray-600 text-sm">{app.job?.title}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Post Job Tab */}
      {activeTab === 'post-job' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Post a New Job</h1>
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                onClick={() => router.push('/hr/dashboard-unified?tab=jobs')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handlePostJob}
                disabled={saving || !jobForm.title || !jobForm.location}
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
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Manage Jobs</h1>
          <div className="space-y-3">
            {jobs.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-slate-200">
                <FiBriefcase className="text-5xl text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 mb-4">No jobs posted yet.</p>
                <button
                  onClick={() => router.push('/hr/dashboard-unified?tab=post-job')}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Post Your First Job
                </button>
              </div>
            ) : (
              jobs.map((job: any) => {
                const jobApplications = getJobApplications(job.id);
                const isExpanded = expandedJobApplicants.has(job.id);
                
                return (
                  <div key={job.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 hover:border-teal-300 transition-all">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                          {job.postedBy && (
                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                              by {job.postedBy.name || 'Unknown'}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600">{job.location} • {job.type}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{job._count?.applications || 0} applications</span>
                          {job.updatedAt && job.updatedAt !== job.createdAt && (
                            <>
                              <span>•</span>
                              <span>Updated {new Date(job.updatedAt).toLocaleDateString()}</span>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {/* Status Badge */}
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                          job.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {job.status}
                        </span>
                        
                        {/* Status Action Buttons */}
                        {job.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'PAUSED')}
                            className="px-3 py-1 text-sm bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
                            title="Pause Job"
                          >
                            Pause
                          </button>
                        )}
                        {job.status === 'PAUSED' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'ACTIVE')}
                            className="px-3 py-1 text-sm bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                            title="Activate Job"
                          >
                            Activate
                          </button>
                        )}
                        {job.status === 'CLOSED' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'ACTIVE')}
                            className="px-3 py-1 text-sm bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                            title="Reopen Job"
                          >
                            Reopen
                          </button>
                        )}
                        {job.status !== 'CLOSED' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'CLOSED')}
                            className="px-3 py-1 text-sm bg-gray-50 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                            title="Close Job"
                          >
                            Close
                          </button>
                        )}
                        
                        {/* Edit Button */}
                        <button
                          onClick={() => handleEditJob(job)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Job"
                        >
                          <FiEdit size={18} />
                        </button>
                        
                        {/* Delete Button */}
                        <button
                          onClick={() => handleDeleteJob(job.id, job.title)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Job"
                        >
                          <FiX size={18} />
                        </button>
                      </div>
                    </div>
                    
                    {/* Job Description Preview */}
                    {job.description && (
                      <p className="text-sm text-gray-600 line-clamp-2 mt-3 pt-3 border-t border-gray-100">
                        {job.description}
                      </p>
                    )}

                    {/* Applicants Section */}
                    {jobApplications.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <button
                          onClick={() => toggleJobApplicants(job.id)}
                          className="flex items-center justify-between w-full text-left hover:bg-gray-50 p-2 rounded-lg transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <FiUsers className="text-teal-600" size={18} />
                            <span className="font-semibold text-slate-900">
                              {jobApplications.length} Candidate{jobApplications.length !== 1 ? 's' : ''} Applied
                            </span>
                          </div>
                          {isExpanded ? (
                            <FiChevronUp className="text-gray-500" size={20} />
                          ) : (
                            <FiChevronDown className="text-gray-500" size={20} />
                          )}
                        </button>

                        {/* Collapsible Applicants List */}
                        {isExpanded && (
                          <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-sm">
                              <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Candidate Name</th>
                                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Notice Period</th>
                                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Expected CTC</th>
                                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Status</th>
                                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Applied Date</th>
                                </tr>
                              </thead>
                              <tbody>
                                {jobApplications.map((app: any) => (
                                  <tr key={app.id} className="border-b border-gray-100 hover:bg-teal-50 transition-colors">
                                    <td className="px-4 py-3">
                                      <div className="flex items-center gap-2">
                                        {app.candidate?.user?.avatar ? (
                                          <img
                                            src={app.candidate.user.avatar.startsWith('/') ? `http://localhost:4000${app.candidate.user.avatar}` : app.candidate.user.avatar}
                                            alt={app.candidate?.user?.name || 'Candidate'}
                                            className="w-8 h-8 rounded-full object-cover"
                                          />
                                        ) : (
                                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                                            {app.candidate?.user?.name?.charAt(0).toUpperCase() || 'C'}
                                          </div>
                                        )}
                                        <span className="font-medium text-slate-900">
                                          {app.candidate?.user?.name || 'Unknown'}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">
                                      {app.candidate?.noticePeriod || 'Not specified'}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">
                                      {app.candidate?.expectedSalary ? `₹${app.candidate.expectedSalary}` : 'Not specified'}
                                    </td>
                                    <td className="px-4 py-3">
                                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                        app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                                        app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                                        app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700' :
                                        app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                        app.status === 'ACCEPTED' ? 'bg-purple-100 text-purple-700' :
                                        'bg-gray-100 text-gray-700'
                                      }`}>
                                        {app.status}
                                      </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                      {new Date(app.appliedAt).toLocaleDateString()}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Edit Job Modal */}
          {showEditJobModal && editingJob && (
            <div 
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto"
              onClick={() => {
                setShowEditJobModal(false);
                setEditingJob(null);
              }}
            >
              <div 
                className="bg-white rounded-2xl p-8 max-w-4xl w-full shadow-2xl my-8 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Edit Job - {editingJob.title}</h2>
                  <button
                    onClick={() => {
                      setShowEditJobModal(false);
                      setEditingJob(null);
                    }}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Close"
                  >
                    <FiX size={24} className="text-gray-600" />
                  </button>
                </div>
                
                <div className="space-y-6">
                  {/* Job Status */}
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Job Status *</label>
                    <select
                      value={editingJob.status}
                      onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="ACTIVE">Active - Accepting Applications</option>
                      <option value="PAUSED">Paused - Not Accepting Applications</option>
                      <option value="CLOSED">Closed - Position Filled</option>
                    </select>
                  </div>

                  {/* Basic Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Job Title *</label>
                      <input
                        type="text"
                        value={jobForm.title}
                        onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Job Type *</label>
                      <select
                        value={jobForm.type}
                        onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      >
                        <option value="Full Time">Full Time</option>
                        <option value="Part Time">Part Time</option>
                        <option value="Contract">Contract</option>
                        <option value="Remote">Remote</option>
                        <option value="Hybrid">Hybrid</option>
                        <option value="Internship">Internship</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Location *</label>
                      <input
                        type="text"
                        value={jobForm.location}
                        onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Salary Range *</label>
                      <input
                        type="text"
                        value={jobForm.salary}
                        onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Experience Required *</label>
                      <input
                        type="text"
                        value={jobForm.experience}
                        onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Number of Positions *</label>
                      <input
                        type="number"
                        value={jobForm.positions}
                        onChange={(e) => setJobForm({ ...jobForm, positions: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        min="1"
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
                  </div>

                  {/* Job Description */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Job Description *</label>
                    <textarea
                      value={jobForm.description}
                      onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                      rows={6}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 mt-8 pt-6 border-t">
                  <button
                    onClick={() => {
                      setShowEditJobModal(false);
                      setEditingJob(null);
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateJob}
                    disabled={saving}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 font-semibold"
                  >
                    {saving ? 'Updating...' : '💾 Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Applications</h1>
          <div className="space-y-3">
            {applications.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-slate-200">
                <FiFileText className="text-5xl text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No applications yet.</p>
              </div>
            ) : (
              applications.map((app: any) => (
                <div key={app.id} className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 hover:border-teal-300 transition-all">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      {/* Candidate Avatar */}
                      <div className="flex-shrink-0">
                        {app.candidate?.user?.avatar ? (
                          <img
                            src={app.candidate.user.avatar.startsWith('/') ? `http://localhost:4000${app.candidate.user.avatar}` : app.candidate.user.avatar}
                            alt={app.candidate?.user?.name || 'Candidate'}
                            className="w-12 h-12 rounded-full object-cover border-2 border-teal-200"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white font-bold">
                            {app.candidate?.user?.name?.charAt(0).toUpperCase() || 'C'}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-slate-900">{app.candidate?.user?.name || 'Unknown Candidate'}</h3>
                        <p className="text-gray-600">{app.job?.title || 'Unknown Job'}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Applied {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                        {app.coverLetter && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                            <strong>Cover Letter:</strong> {app.coverLetter}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {/* Status Badge */}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                        app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700' :
                        app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        app.status === 'ACCEPTED' ? 'bg-purple-100 text-purple-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {app.status}
                      </span>
                      
                      {/* Status Action Buttons */}
                      <div className="flex items-center gap-2">
                        {app.status !== 'PENDING' && (
                          <button
                            onClick={() => handleUpdateApplicationStatus(app.id, 'PENDING')}
                            className="px-3 py-1.5 text-xs font-semibold bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors"
                          >
                            Pending
                          </button>
                        )}
                        {app.status !== 'SHORTLISTED' && (
                          <button
                            onClick={() => handleUpdateApplicationStatus(app.id, 'SHORTLISTED')}
                            className="px-3 py-1.5 text-xs font-semibold bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                          >
                            Shortlist
                          </button>
                        )}
                        {app.status !== 'REVIEWED' && (
                          <button
                            onClick={() => handleUpdateApplicationStatus(app.id, 'REVIEWED')}
                            className="px-3 py-1.5 text-xs font-semibold bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                          >
                            Review
                          </button>
                        )}
                        {app.status !== 'ACCEPTED' && (
                          <button
                            onClick={() => handleUpdateApplicationStatus(app.id, 'ACCEPTED')}
                            className="px-3 py-1.5 text-xs font-semibold bg-purple-500 text-white rounded hover:bg-purple-600 transition-colors"
                          >
                            Accept
                          </button>
                        )}
                        {app.status !== 'REJECTED' && (
                          <button
                            onClick={() => handleUpdateApplicationStatus(app.id, 'REJECTED')}
                            className="px-3 py-1.5 text-xs font-semibold bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                          >
                            Reject
                          </button>
                        )}
                      </div>
                      
                      {app.resumeUrl && (
                        <a
                          href={app.resumeUrl}
                          download
                          className="px-3 py-1.5 text-xs font-semibold bg-teal-500 text-white rounded hover:bg-teal-600 transition-colors"
                          title="Download Resume"
                        >
                          Resume
                        </a>
                      )}
                    </div>
                  </div>
                  
                  {/* Comments Section */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <button
                      onClick={() => toggleApplicationExpand(app.id)}
                      className="text-sm font-semibold text-teal-600 hover:text-teal-700 mb-2"
                    >
                      {expandedApplications.has(app.id) ? '▼ Hide Comments' : '▶ View Comments & Add Note'}
                    </button>
                    
                    {expandedApplications.has(app.id) && (
                      <div className="mt-3 space-y-3">
                        {/* Existing Comments */}
                        {(() => {
                          // Parse comments from notes field
                          const parseComments = (notes: string) => {
                            if (!notes) return [];
                            const commentBlocks = notes.split('---\n').filter(block => block.trim());
                            return commentBlocks.map(block => {
                              const lines = block.trim().split('\n');
                              if (lines.length >= 2 && lines[0].startsWith('[') && lines[0].includes(']')) {
                                const headerMatch = lines[0].match(/\[(.*?)\s*•\s*(.*?)\]/);
                                if (headerMatch) {
                                  return {
                                    author: headerMatch[1],
                                    timestamp: headerMatch[2],
                                    text: lines.slice(1).join('\n').trim()
                                  };
                                }
                              }
                              return { author: 'Team Member', timestamp: 'Recently', text: block.trim() };
                            });
                          };

                          const comments = app.comments && app.comments.length > 0 
                            ? app.comments 
                            : parseComments(app.notes || '');

                          return comments.length > 0 ? (
                            <div className="space-y-2">
                              <p className="text-xs font-semibold text-gray-700 mb-2">
                                Comments History ({comments.length}):
                              </p>
                              
                              {comments.map((comment: any, index: number) => (
                                <div key={index} className="bg-gray-50 rounded-lg p-3 border-l-4 border-teal-500">
                                  <div className="flex items-start justify-between mb-1">
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-semibold text-teal-700">
                                        {comment.author || comment.user?.name || comment.userName || 'Team Member'}
                                      </span>
                                      <span className="text-xs text-gray-400">•</span>
                                      <span className="text-xs text-gray-500">
                                        {comment.timestamp || (comment.createdAt ? new Date(comment.createdAt).toLocaleString('en-IN', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit'
                                        }) : 'Recently')}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="text-sm text-gray-700 mt-2 whitespace-pre-wrap">{comment.text || comment.comment || comment.notes}</p>
                                </div>
                              ))}
                            </div>
                          ) : null;
                        })()}
                        
                        {/* Add New Comment */}
                        <div className="flex gap-2">
                          <textarea
                            value={applicationComments[app.id] || ''}
                            onChange={(e) => setApplicationComments({ ...applicationComments, [app.id]: e.target.value })}
                            placeholder="Add a comment or note about this application..."
                            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                            rows={2}
                          />
                          <button
                            onClick={() => handleAddComment(app.id)}
                            className="px-4 py-2 text-sm font-semibold bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors self-start"
                          >
                            Add Note
                          </button>
                        </div>
                        <p className="text-xs text-gray-500">
                          💡 Notes are visible to all company admins and HR team members
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Candidates Tab */}
      {activeTab === 'candidates' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-slate-900">Candidates</h1>
            
            {/* View Toggle */}
            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setCandidateView('search')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  candidateView === 'search'
                    ? 'bg-white text-teal-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Search Candidates
              </button>
              <button
                onClick={() => setCandidateView('shortlisted')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  candidateView === 'shortlisted'
                    ? 'bg-white text-teal-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Shortlisted ({shortlistedCandidates.length})
              </button>
            </div>
          </div>
          
          {/* Note: This feature requires candidate search credits */}
          {candidateView === 'search' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                💡 <strong>Note:</strong> Candidate search uses your monthly search credits. 
                Check your subscription plan for available searches.
              </p>
            </div>
          )}

          {/* Search View */}
          {candidateView === 'search' && (
            <>
              {/* Search Filters */}
              <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Search by Name/Email</label>
                    <input
                      type="text"
                      value={candidateFilters.search}
                      onChange={(e) => setCandidateFilters({ ...candidateFilters, search: e.target.value })}
                      placeholder="Search candidates..."
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Location</label>
                    <input
                      type="text"
                      value={candidateFilters.location}
                      onChange={(e) => setCandidateFilters({ ...candidateFilters, location: e.target.value })}
                      placeholder="e.g. Bangalore"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Skills</label>
                    <input
                      type="text"
                      value={candidateFilters.skills}
                      onChange={(e) => setCandidateFilters({ ...candidateFilters, skills: e.target.value })}
                      placeholder="e.g. React, Node.js"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>

          {/* Candidates List */}
          <div className="space-y-4">
            {loadingData ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                <p className="text-gray-600">Loading candidates...</p>
              </div>
            ) : (() => {
              // Filter candidates based on search criteria
              const filteredCandidates = candidates.filter((candidate: any) => {
                const searchLower = candidateFilters.search.toLowerCase().trim();
                const locationLower = candidateFilters.location.toLowerCase().trim();
                const skillsLower = candidateFilters.skills.toLowerCase().trim();

                // Search by name/email
                const matchesSearch = !searchLower || 
                  candidate.name?.toLowerCase().includes(searchLower) ||
                  candidate.email?.toLowerCase().includes(searchLower);

                // Filter by location
                const matchesLocation = !locationLower || 
                  candidate.candidate?.location?.toLowerCase().includes(locationLower);

                // Filter by skills - improved logic to handle various formats
                let matchesSkills = true;
                if (skillsLower) {
                  matchesSkills = false; // Default to false if filter is applied
                  
                  const candidateSkills = candidate.candidate?.skills;
                  
                  if (candidateSkills) {
                    if (Array.isArray(candidateSkills)) {
                      // Skills is an array - check each skill
                      matchesSkills = candidateSkills.some((skill: string) => 
                        skill.toLowerCase().trim().includes(skillsLower)
                      );
                    } else if (typeof candidateSkills === 'string') {
                      // Skills is a string - check if it contains the search term
                      matchesSkills = candidateSkills.toLowerCase().includes(skillsLower);
                    }
                  }
                }

                return matchesSearch && matchesLocation && matchesSkills;
              });

              return filteredCandidates.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                  <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">
                    {candidates.length === 0 
                      ? 'No candidates found.' 
                      : 'No candidates match your search criteria.'}
                  </p>
                  {(candidateFilters.search || candidateFilters.location || candidateFilters.skills) && (
                    <button
                      onClick={() => setCandidateFilters({ search: '', location: '', skills: '' })}
                      className="mt-4 px-4 py-2 text-sm text-teal-600 hover:text-teal-700 font-semibold"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                filteredCandidates.map((candidate: any) => (
                <div key={candidate.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:border-teal-300 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Candidate Avatar */}
                      <div className="flex-shrink-0 relative">
                        {candidate.avatar && candidate.avatar.trim() !== '' ? (
                          <>
                            <img
                              src={candidate.avatar.startsWith('/') ? `http://localhost:4000${candidate.avatar}` : candidate.avatar}
                              alt={candidate.name}
                              className="w-16 h-16 rounded-full object-cover border-2 border-teal-200"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const fallback = e.currentTarget.nextElementSibling;
                                if (fallback) {
                                  (fallback as HTMLElement).style.display = 'flex';
                                }
                              }}
                            />
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 items-center justify-center text-white text-2xl font-bold border-2 border-teal-200" style={{ display: 'none' }}>
                              {candidate.name?.charAt(0).toUpperCase() || 'C'}
                            </div>
                          </>
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold border-2 border-teal-200">
                            {candidate.name?.charAt(0).toUpperCase() || 'C'}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-xl font-bold text-slate-900">{candidate.name}</h3>
                            <p className="text-gray-600">{candidate.candidate?.currentRole || 'Job Seeker'}</p>
                          </div>
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                            🔒 Contact Hidden
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-20">
                    <div className="flex-1">
                      
                      {/* Masked Contact Info */}
                      <div className="mt-3 space-y-1">
                        <p className="text-sm text-gray-500 flex items-center gap-2">
                          <span>✉️</span> 
                          <span className="blur-sm select-none">{candidate.email}</span>
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">View profile to unlock</span>
                        </p>
                        {candidate.candidate?.phone && (
                          <p className="text-sm text-gray-500 flex items-center gap-2">
                            <span>📞</span> 
                            <span className="blur-sm select-none">{candidate.candidate.phone}</span>
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">View profile to unlock</span>
                          </p>
                        )}
                      </div>
                      
                      {/* Public Info */}
                      <div className="mt-3 flex flex-wrap gap-3">
                        {candidate.candidate?.location && (
                          <span className="text-sm text-gray-600 flex items-center gap-1">
                            <span>📍</span> {candidate.candidate.location}
                          </span>
                        )}
                        {candidate.candidate?.experience && (
                          <span className="text-sm text-gray-600 flex items-center gap-1">
                            <span>💼</span> {candidate.candidate.experience} years exp.
                          </span>
                        )}
                      </div>
                      
                      {/* Skills Preview - Limited */}
                      {candidate.candidate?.skills && Array.isArray(candidate.candidate.skills) && candidate.candidate.skills.length > 0 && (
                        <div className="mt-3">
                          <div className="flex flex-wrap gap-2">
                            {candidate.candidate.skills.slice(0, 5).map((skill: string, idx: number) => (
                              <span key={idx} className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-semibold">
                                {skill}
                              </span>
                            ))}
                            {candidate.candidate.skills.length > 5 && (
                              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                                +{candidate.candidate.skills.length - 5} more skills
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
                    <button 
                      onClick={() => handleOpenShortlistModal(candidate)}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all text-sm font-semibold"
                      title="Shortlist this candidate"
                    >
                      Shortlist
                    </button>
                    <button 
                      onClick={() => showMessage('success', 'Candidate put on hold')}
                      className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all text-sm font-semibold"
                      title="Put candidate on hold"
                    >
                      Hold
                    </button>
                    <button 
                      onClick={() => showMessage('success', 'Candidate rejected')}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all text-sm font-semibold"
                      title="Reject this candidate"
                    >
                      Reject
                    </button>
                    <button 
                      onClick={() => showMessage('success', 'Candidate hidden from search')}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all text-sm font-semibold"
                      title="Hide from search results"
                    >
                      Hide
                    </button>
                    <button 
                      onClick={() => showMessage('success', 'This will consume 1 resume download credit. Full profile view coming soon!')}
                      className="ml-auto px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all text-sm font-semibold"
                      title="Uses 1 resume download credit"
                    >
                      View Full Profile & Contact
                    </button>
                  </div>
                  
                  {/* Credit Notice */}
                  <div className="mt-3 text-xs text-gray-500 bg-blue-50 p-2 rounded">
                    💡 <strong>Note:</strong> Viewing full profile will consume 1 resume download credit and unlock contact details.
                  </div>
                </div>
              ))
              );
            })()}
          </div>
            </>
          )}

          {/* Shortlisted View */}
          {candidateView === 'shortlisted' && (
            <div className="space-y-4">
              {shortlistedCandidates.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                  <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">No shortlisted candidates yet.</p>
                  <button
                    onClick={() => setCandidateView('search')}
                    className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    Search Candidates
                  </button>
                </div>
              ) : (
                shortlistedCandidates.map((shortlisted: any) => {
                  const candidate = shortlisted.candidate?.user || shortlisted.candidate;
                  const job = shortlisted.job;
                  
                  return (
                    <div key={shortlisted.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:border-teal-300 transition-all">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-start gap-4 flex-1">
                          {/* Candidate Avatar */}
                          <div className="flex-shrink-0 relative">
                            {candidate?.avatar && candidate.avatar.trim() !== '' ? (
                              <>
                                <img
                                  src={candidate.avatar.startsWith('/') ? `http://localhost:4000${candidate.avatar}` : candidate.avatar}
                                  alt={candidate.name}
                                  className="w-16 h-16 rounded-full object-cover border-2 border-teal-200"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const fallback = e.currentTarget.nextElementSibling;
                                    if (fallback) {
                                      (fallback as HTMLElement).style.display = 'flex';
                                    }
                                  }}
                                />
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 items-center justify-center text-white text-2xl font-bold border-2 border-teal-200" style={{ display: 'none' }}>
                                  {candidate?.name?.charAt(0).toUpperCase() || 'C'}
                                </div>
                              </>
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold border-2 border-teal-200">
                                {candidate?.name?.charAt(0).toUpperCase() || 'C'}
                              </div>
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-slate-900">{candidate?.name || 'Unknown'}</h3>
                            <p className="text-gray-600">{shortlisted.candidate?.currentRole || 'Job Seeker'}</p>
                            
                            {/* Job Info */}
                            <div className="mt-2 flex items-center gap-2">
                              <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-semibold">
                                📋 {job?.title || 'Unknown Job'}
                              </span>
                              <span className="text-sm text-gray-500">
                                Shortlisted on {new Date(shortlisted.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            
                            {/* Candidate Details */}
                            <div className="mt-3 flex flex-wrap gap-3">
                              {shortlisted.candidate?.location && (
                                <span className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>📍</span> {shortlisted.candidate.location}
                                </span>
                              )}
                              {shortlisted.candidate?.experience && (
                                <span className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>💼</span> {shortlisted.candidate.experience} years exp.
                                </span>
                              )}
                              {shortlisted.candidate?.noticePeriod && (
                                <span className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>⏰</span> {shortlisted.candidate.noticePeriod} notice
                                </span>
                              )}
                              {shortlisted.candidate?.expectedSalary && (
                                <span className="text-sm text-gray-600 flex items-center gap-1">
                                  <span>💰</span> ₹{shortlisted.candidate.expectedSalary}
                                </span>
                              )}
                            </div>
                            
                            {/* Skills */}
                            {shortlisted.candidate?.skills && Array.isArray(shortlisted.candidate.skills) && shortlisted.candidate.skills.length > 0 && (
                              <div className="mt-3">
                                <div className="flex flex-wrap gap-2">
                                  {shortlisted.candidate.skills.slice(0, 5).map((skill: string, idx: number) => (
                                    <span key={idx} className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-semibold">
                                      {skill}
                                    </span>
                                  ))}
                                  {shortlisted.candidate.skills.length > 5 && (
                                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                                      +{shortlisted.candidate.skills.length - 5} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        {/* Remove Button */}
                        <button
                          onClick={() => handleRemoveShortlisted(shortlisted.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove from shortlist"
                        >
                          <FiX size={20} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Shortlist Modal */}
          {showShortlistModal && selectedCandidateForShortlist && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Shortlist Candidate</h2>
                <p className="text-gray-600 mb-6">
                  Select a job to shortlist <strong>{selectedCandidateForShortlist.name}</strong> for:
                </p>
                
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Select Job *</label>
                  <select
                    value={selectedJobForShortlist}
                    onChange={(e) => setSelectedJobForShortlist(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="">-- Select a Job --</option>
                    {jobs.filter(j => j.status === 'ACTIVE').map((job: any) => (
                      <option key={job.id} value={job.id}>
                        {job.title} - {job.location}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => {
                      setShowShortlistModal(false);
                      setSelectedCandidateForShortlist(null);
                      setSelectedJobForShortlist('');
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleShortlistCandidate}
                    disabled={!selectedJobForShortlist}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    Shortlist
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">My Profile</h1>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Personal Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left side - Form fields */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="e.g. +91 9876543210"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>

              {/* Right side - Profile Picture */}
              <div className="flex flex-col items-center justify-start">
                <label className="block text-sm font-semibold text-slate-900 mb-3">Profile Picture</label>
                <ImageUpload
                  currentImage={user?.avatar}
                  onUpload={async (file) => {
                    const result = await api.uploadAvatar(file);
                    showMessage('success', 'Avatar uploaded successfully!');
                    await fetchData();
                  }}
                  type="avatar"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
