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
  FiSave,
  FiPlus,
  FiEdit,
  FiPause,
  FiPlay,
  FiX,
  FiSearch,
  FiCreditCard,
  FiUserPlus,
  FiChevronDown,
  FiChevronUp,
  FiMessageSquare,
  FiSend,
} from 'react-icons/fi';

type TabType = 'overview' | 'post-job' | 'jobs' | 'applications' | 'candidates' | 'team' | 'subscription' | 'usage-logs' | 'profile' | 'messages';

export default function CompanyDashboardUnified() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { tab = 'overview' } = router.query;
  const activeTab = tab as TabType;

  // State
  const [company, setCompany] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [hrTeam, setHrTeam] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [usageStats, setUsageStats] = useState<any>(null);
  const [usageLogs, setUsageLogs] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteData, setInviteData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    position: '',
  });
  const [editingHR, setEditingHR] = useState<any>(null);
  const [showEditHRModal, setShowEditHRModal] = useState(false);
  const [editHRData, setEditHRData] = useState({
    department: '',
    position: '',
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  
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
  const [applicationSourceFilter, setApplicationSourceFilter] = useState<'ALL' | 'APPLIED' | 'SHORTLISTED'>('ALL');
  
  // Messages state
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [conversationMessages, setConversationMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread'>('all');
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  // Candidate search filters
  const [candidateFilters, setCandidateFilters] = useState({
    search: '',
    location: '',
    skills: '',
  });
  
  // Advanced candidate filters
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({
    lastActive: '', // 24h, 7d, 30d, 90d
    noticePeriod: '', // immediate, 15days, 30days, 60days, 90days
    expectedCTC: { min: '', max: '' },
    currentCTC: { min: '', max: '' },
    employmentStatus: '', // employed, unemployed, serving_notice
    availability: '', // immediate, 15days, 30days, 60days, 90plus
    workMode: '', // remote, hybrid, onsite, any
    willingToRelocate: '', // yes, no
    lastUpdated: '', // 7d, 30d, 90d
  });

  // Application filters for job applicants list
  const [applicationFilters, setApplicationFilters] = useState<{[key: string]: {
    status: string;
    search: string;
  }}>({});

  // Form states
  const [companyForm, setCompanyForm] = useState({
    name: '',
    description: '',
    logo: '',
    website: '',
    industry: '',
    size: '',
    location: '',
    email: '',
    phone: '',
  });

  const [jobForm, setJobForm] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    experience: '',
    type: 'Full Time',
    skills: [] as string[],
    positions: 1,
    deadline: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'COMPANY_ADMIN' && user.role !== 'HR') {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, authLoading, activeTab]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      // Get company info first (includes HR team members)
      const companyData = await api.getMyCompany();
      setCompany(companyData);
      
      // Extract HR team from company data - no separate API call needed
      if (companyData.hrs && Array.isArray(companyData.hrs)) {
        // Map HR objects to user format for compatibility
        const hrUsers = companyData.hrs.map((hr: any) => ({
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
        console.log('HR Team from company data:', hrUsers);
        setHrTeam(hrUsers);
      } else {
        setHrTeam([]);
      }
      
      // Fetch jobs and applications for this company
      const [jobsResponse, applicationsData] = await Promise.all([
        api.getJobs(), // Get all jobs from backend
        api.getApplications(),
      ]);
      
      console.log('Jobs Response:', jobsResponse);
      
      // Handle paginated response from jobs API
      const jobsList = jobsResponse.jobs || jobsResponse;
      
      console.log('Jobs List:', jobsList);
      
      // Filter jobs for this company (handle multiple formats)
      // DO NOT filter by status - show ALL statuses (ACTIVE, PAUSED, CLOSED)
      const companyJobs = Array.isArray(jobsList) 
        ? jobsList.filter((job: any) => {
            // Try multiple ways to get company ID
            const jobCompanyId = job.company?.id || job.companyId;
            const matches = jobCompanyId === companyData.id;
            console.log(`Job "${job.title}": companyId=${jobCompanyId}, matches=${matches}, status=${job.status}`);
            return matches;
          })
        : [];
      
      console.log('Filtered Company Jobs:', companyJobs);
      
      // Debug: Check if deadline field exists in jobs
      companyJobs.forEach((job: any) => {
        if (job.deadline) {
          console.log(`Job "${job.title}" has deadline:`, job.deadline);
        }
      });
      
      setJobs(companyJobs);
      setApplications(Array.isArray(applicationsData) ? applicationsData : []);

      // Populate company form
      setCompanyForm({
        name: companyData.name || '',
        description: companyData.description || '',
        logo: companyData.logo || '',
        website: companyData.website || '',
        industry: companyData.industry || '',
        size: companyData.size || '',
        location: companyData.location || '',
        email: companyData.email || '',
        phone: companyData.phone || '',
      });

      // Fetch subscription if on that tab
      if (activeTab === 'subscription') {
        try {
          const [subData, usageData] = await Promise.all([
            api.getMySubscription(),
            api.getUsageStats(),
          ]);
          console.log('Subscription Data:', subData);
          console.log('Usage Stats Data:', usageData);
          setSubscription(subData);
          setUsageStats(usageData);
        } catch (error) {
          console.error('Error fetching subscription:', error);
        }
      }

      // Fetch shortlisted candidates if on candidates tab (doesn't consume search credits)
      if (activeTab === 'candidates') {
        try {
          const shortlisted = await api.getShortlistedCandidates();
          setShortlistedCandidates(shortlisted || []);
        } catch (error: any) {
          console.error('Error fetching shortlisted candidates:', error);
          setShortlistedCandidates([]);
        }
      }

      // Fetch usage logs if on that tab
      if (activeTab === 'usage-logs') {
        try {
          const logs = await api.getUsageLogs();
          setUsageLogs(logs);
        } catch (error: any) {
          console.error('Error fetching usage logs:', error);
          setUsageLogs(null);
        }
      }

      // Fetch messages if on that tab
      if (activeTab === 'messages') {
        try {
          const allMessages = await api.getMyMessages();
          setMessages(allMessages || []);
        } catch (error: any) {
          console.error('Error fetching messages:', error);
          setMessages([]);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSaveCompanyProfile = async () => {
    try {
      setSaving(true);
      if (company?.id) {
        await api.updateCompany(company.id, companyForm);
        showMessage('success', 'Company profile updated successfully!');
        await fetchData();
      }
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePostJob = async () => {
    try {
      setSaving(true);
      if (!company?.id) {
        showMessage('error', 'Company information not loaded');
        return;
      }
      // Include companyId when creating job
      // Only include expiresAt if it has a value
      const jobData: any = {
        title: jobForm.title,
        description: jobForm.description,
        location: jobForm.location,
        salary: jobForm.salary,
        experience: jobForm.experience,
        type: jobForm.type,
        skills: jobForm.skills,
        positions: jobForm.positions,
        companyId: company.id,
      };
      
      // Only add deadline if it's not empty
      if (jobForm.deadline) {
        // Convert date to ISO string format for backend
        const deadlineDate = new Date(jobForm.deadline);
        jobData.deadline = deadlineDate.toISOString();
      }
      
      console.log('📤 Posting job with data:', jobData);
      
      await api.createJob(jobData);
      
      showMessage('success', 'Job posted successfully!');
      
      // Reset form
      setJobForm({
        title: '',
        description: '',
        location: '',
        salary: '',
        experience: '',
        type: 'Full Time',
        skills: [],
        positions: 1,
        deadline: '',
      });
      
      // Switch to jobs tab and refresh data
      router.push('/company/dashboard-unified?tab=jobs');
      
      // Fetch updated data to get the complete job with all fields
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to post job');
    } finally {
      setSaving(false);
    }
  };

  const handleInviteHR = async () => {
    if (!inviteData.name || !inviteData.email || !inviteData.password) {
      showMessage('error', 'Please fill in all required fields');
      return;
    }

    try {
      setInviting(true);
      if (company?.id) {
        await api.inviteHR(company.id, inviteData);
        showMessage('success', 'HR invited successfully!');
        setShowInviteModal(false);
        setInviteData({ name: '', email: '', password: '', department: '', position: '' });
        await fetchData();
      }
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to invite HR');
    } finally {
      setInviting(false);
    }
  };

  const handleToggleHRStatus = async (hrId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus;
    const action = newStatus ? 'activate' : 'deactivate';
    
    if (!confirm(`Are you sure you want to ${action} this HR member?`)) {
      return;
    }

    try {
      await api.updateUserStatus(hrId, newStatus);
      showMessage('success', `HR member ${action}d successfully!`);
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || `Failed to ${action} HR member`);
    }
  };

  const handleDeleteHR = async (hrId: string, hrName: string) => {
    if (!confirm(`Are you sure you want to remove ${hrName} from your HR team?`)) {
      return;
    }

    try {
      await api.deleteUser(hrId);
      showMessage('success', 'HR member removed successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to remove HR member');
    }
  };

  const handleEditHR = (hr: any) => {
    setEditingHR(hr);
    setEditHRData({
      department: hr.hr?.department || '',
      position: hr.hr?.position || '',
    });
    setShowEditHRModal(true);
  };

  const handleUpdateHR = async () => {
    if (!editingHR || !company?.id) return;

    try {
      setSaving(true);
      await api.updateHR(company.id, editingHR.hr.id, editHRData);
      showMessage('success', 'HR details updated successfully!');
      setShowEditHRModal(false);
      setEditingHR(null);
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update HR details');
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
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
    });
    setShowEditJobModal(true);
  };

  const handleUpdateJob = async () => {
    if (!editingJob) return;

    try {
      setSaving(true);
      // Only send allowed fields (don't send status or lastModifiedBy)
      // Only include expiresAt if it has a value
      const updateData: any = {
        title: jobForm.title,
        description: jobForm.description,
        location: jobForm.location,
        salary: jobForm.salary,
        experience: jobForm.experience,
        type: jobForm.type,
        skills: jobForm.skills,
        positions: jobForm.positions,
      };
      
      // Only add deadline if it's not empty
      if (jobForm.deadline) {
        // Convert date to ISO string format for backend
        const deadlineDate = new Date(jobForm.deadline);
        updateData.deadline = deadlineDate.toISOString();
      }
      
      await api.updateJob(editingJob.id, updateData);
      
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
      showMessage('success', `Job deleted successfully!`);
      
      // Refresh data after a short delay to ensure backend is updated
      setTimeout(() => {
        fetchData();
      }, 500);
    } catch (error: any) {
      console.error('Error deleting job:', error);
      showMessage('error', error.message || 'Failed to delete job');
      // Refresh to get current state
      await fetchData();
    }
  };

  const toggleApplicationExpand = (appId: string) => {
    const newExpanded = new Set(expandedApplications);
    if (newExpanded.has(appId)) {
      newExpanded.delete(appId);
    } else {
      newExpanded.add(appId);
      // Debug: Log application data when expanding
      const app = applications.find(a => a.id === appId);
      console.log('=== Application Debug ===');
      console.log('Full application object:', app);
      console.log('Comments array:', app?.comments);
      console.log('Notes field:', app?.notes);
      console.log('========================');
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
      
      // Show the full error message which should contain valid values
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
      
      showMessage('success', `Job status changed to ${newStatus}`);
    } catch (error: any) {
      console.error('Error updating job status:', error);
      console.error('Full error:', JSON.stringify(error, null, 2));
      
      // Show specific error message
      if (error.message?.includes('Forbidden') || error.message?.includes('403')) {
        showMessage('error', 'You do not have permission to update this job. Only the job creator or company admin can edit jobs.');
      } else if (error.message?.includes('should not exist') || error.message?.includes('invalid')) {
        showMessage('error', 'Backend does not support status updates. Please use the edit button to change job details.');
      } else {
        showMessage('error', error.message || 'Failed to update job status');
      }
      
      // Revert on error
      await fetchData();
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
    const jobApps = applications.filter((app: any) => app.job?.id === jobId || app.jobId === jobId);
    
    // Apply filters if they exist for this job
    const filters = applicationFilters[jobId];
    if (!filters || (!filters.status && !filters.search) || filters.status === 'ALL') {
      // No filters or default state - return all
      if (!filters || !filters.search) {
        return jobApps;
      }
    }
    
    return jobApps.filter((app: any) => {
      // Status filter
      if (filters.status && filters.status !== 'ALL') {
        if (app.status !== filters.status) {
          return false;
        }
      }
      
      // Search filter (name)
      if (filters.search && filters.search.trim()) {
        const searchLower = filters.search.toLowerCase().trim();
        const candidateName = app.candidate?.user?.name?.toLowerCase() || '';
        if (!candidateName.includes(searchLower)) {
          return false;
        }
      }
      
      return true;
    });
  };

  const getJobFilter = (jobId: string) => {
    return applicationFilters[jobId] || { status: 'ALL', search: '' };
  };

  const updateJobFilter = (jobId: string, filterKey: string, value: string) => {
    setApplicationFilters({
      ...applicationFilters,
      [jobId]: {
        ...getJobFilter(jobId),
        [filterKey]: value,
      }
    });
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

    if (!selectedCandidateForShortlist?.id) {
      showMessage('error', 'Invalid candidate selected');
      setShowShortlistModal(false);
      return;
    }

    try {
      setSaving(true);
      console.log('Shortlisting candidate:', selectedCandidateForShortlist.id, 'for job:', selectedJobForShortlist);
      await api.shortlistCandidate(selectedCandidateForShortlist.id, selectedJobForShortlist);
      
      // Close modal immediately after successful API call
      setShowShortlistModal(false);
      setSelectedCandidateForShortlist(null);
      setSelectedJobForShortlist('');
      
      showMessage('success', 'Candidate shortlisted successfully!');
      
      // Refresh shortlisted candidates list in background
      if (activeTab === 'candidates') {
        const shortlisted = await api.getShortlistedCandidates();
        setShortlistedCandidates(shortlisted || []);
      }
    } catch (error: any) {
      console.error('Error shortlisting candidate:', error);
      showMessage('error', error.message || 'Failed to shortlist candidate');
      // Close modal even on error after showing message
      setTimeout(() => {
        setShowShortlistModal(false);
        setSelectedCandidateForShortlist(null);
        setSelectedJobForShortlist('');
      }, 2000);
    } finally {
      setSaving(false);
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

  // Message handling functions
  const handleSelectConversation = async (otherUser: any) => {
    try {
      setLoadingMessages(true);
      setSelectedConversation(otherUser);
      const conversation = await api.getConversation(otherUser.id);
      setConversationMessages(conversation || []);
      
      // Mark unread messages as read
      const unreadMessages = conversation.filter((msg: any) => 
        !msg.isRead && msg.receiverId === user?.id
      );
      for (const msg of unreadMessages) {
        await api.markMessageAsRead(msg.id);
      }
      
      // Refresh messages list
      const allMessages = await api.getMyMessages();
      setMessages(allMessages || []);
    } catch (error: any) {
      console.error('Error loading conversation:', error);
      showMessage('error', 'Failed to load conversation');
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return;

    try {
      await api.sendMessage({
        receiverId: selectedConversation.id,
        content: newMessage,
        subject: selectedConversation.job ? `Re: ${selectedConversation.job.title}` : undefined,
        jobId: selectedConversation.jobId,
      });

      setNewMessage('');
      
      // Refresh conversation
      const conversation = await api.getConversation(selectedConversation.id);
      setConversationMessages(conversation || []);
      
      // Refresh messages list
      const allMessages = await api.getMyMessages();
      setMessages(allMessages || []);
      
      showMessage('success', 'Message sent successfully!');
    } catch (error: any) {
      console.error('Error sending message:', error);
      showMessage('error', 'Failed to send message');
    }
  };

  const getUniqueConversations = () => {
    const conversationMap = new Map();
    
    messages.forEach((msg: any) => {
      const otherUser = msg.senderId === user?.id ? msg.receiver : msg.sender;
      const key = otherUser.id;
      
      if (!conversationMap.has(key)) {
        conversationMap.set(key, {
          user: otherUser,
          lastMessage: msg,
          unreadCount: 0,
          job: msg.job,
          jobId: msg.jobId,
        });
      }
      
      const conversation = conversationMap.get(key);
      
      // Update unread count
      if (!msg.isRead && msg.receiverId === user?.id) {
        conversation.unreadCount++;
      }
      
      // Keep the most recent message
      if (new Date(msg.createdAt) > new Date(conversation.lastMessage.createdAt)) {
        conversation.lastMessage = msg;
      }
    });
    
    return Array.from(conversationMap.values()).sort((a, b) => 
      new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
    );
  };

  const handleSearchCandidates = async () => {
    try {
      setLoadingData(true);
      console.log('🔍 Searching for candidates...', { userRole: user?.role, userId: user?.id });
      const candidatesData = await api.getUsers('CANDIDATE');
      console.log('✅ Candidates loaded:', candidatesData?.length || 0, 'candidates');
      setCandidates(candidatesData || []);
      showMessage('success', `${candidatesData?.length || 0} candidates loaded successfully!`);
    } catch (error: any) {
      console.error('❌ Error fetching candidates:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        response: error.response
      });
      setCandidates([]);
      // Show user-friendly message if limit reached
      if (error.message?.includes('limit')) {
        showMessage('error', 'Candidate search limit reached. Please upgrade your plan.');
      } else {
        showMessage('error', `Failed to load candidates: ${error.message || 'Unknown error'}`);
      }
    } finally {
      setLoadingData(false);
    }
  };

  // Helper function to check if a candidate is shortlisted
  const isCandidateShortlisted = (candidateId: string) => {
    return shortlistedCandidates.some((sc: any) => 
      sc.candidate?.userId === candidateId || 
      sc.candidate?.user?.id === candidateId ||
      sc.candidateId === candidateId
    );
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
      {/* Success/Error Message */}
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
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {company?.name || user.name}! 👋</h1>
            <p className="text-gray-600">Here's your company dashboard overview.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Active Jobs</p>
                  <h3 className="text-3xl font-bold text-slate-900">{jobs.filter(j => j.status === 'ACTIVE').length}</h3>
                </div>
                <FiBriefcase className="text-4xl text-teal-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Applications</p>
                  <h3 className="text-3xl font-bold text-slate-900">{applications.length}</h3>
                </div>
                <FiFileText className="text-4xl text-cyan-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">HR Team Members</p>
                  <h3 className="text-3xl font-bold text-slate-900">{hrTeam.length}</h3>
                </div>
                <FiUsers className="text-4xl text-purple-600" />
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Shortlisted</p>
                  <h3 className="text-3xl font-bold text-slate-900">
                    {applications.filter(a => a.status === 'SHORTLISTED').length}
                  </h3>
                </div>
                <FiTrendingUp className="text-4xl text-green-600" />
              </div>
            </div>
          </div>

          {/* Recent Applications */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Applications</h2>
            {applications.length === 0 ? (
              <p className="text-gray-600">No applications yet.</p>
            ) : (
              <div className="space-y-4">
                {applications.slice(0, 5).map((app: any) => (
                  <div key={app.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-slate-900">{app.candidate?.user?.name}</h3>
                        <p className="text-gray-600 text-sm">{app.job?.title}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Applied {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                        app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Jobs */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Active Jobs</h2>
            {jobs.filter(j => j.status === 'ACTIVE').length === 0 ? (
              <p className="text-gray-600">No active jobs. Post your first job!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.filter(j => j.status === 'ACTIVE').slice(0, 4).map((job: any) => (
                  <div key={job.id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-slate-900">{job.title}</h3>
                    <p className="text-sm text-gray-600">{job.location}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {job._count?.applications || 0} applications
                    </p>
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
                  name="title"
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
                  name="location"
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
                  name="salary"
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
                  name="experience"
                  value={jobForm.experience}
                  onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  placeholder="e.g. 3-5 years"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Type *</label>
                <select
                  name="type"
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
                  name="positions"
                  value={jobForm.positions}
                  onChange={(e) => setJobForm({ ...jobForm, positions: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  min="1"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  value={jobForm.deadline}
                  onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Description *</label>
                <textarea
                  name="description"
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
                onClick={() => router.push('/company/dashboard-unified?tab=jobs')}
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
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Manage Jobs</h1>
          
          {jobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
              <FiBriefcase className="text-6xl text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No jobs posted yet.</p>
              <button
                onClick={() => router.push('/company/dashboard-unified?tab=post-job')}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job: any) => {
                const allJobApplications = applications.filter((app: any) => app.job?.id === job.id || app.jobId === job.id);
                const jobApplications = getJobApplications(job.id);
                const isExpanded = expandedJobApplicants.has(job.id);
                
                // Calculate metrics
                const totalApplications = allJobApplications.length;
                const reviewed = allJobApplications.filter((app: any) => app.status === 'REVIEWED').length;
                const shortlisted = allJobApplications.filter((app: any) => app.status === 'SHORTLISTED').length;
                const accepted = allJobApplications.filter((app: any) => app.status === 'ACCEPTED').length;
                
                return (
                  <div key={job.id} className="bg-white rounded-lg p-3 shadow-sm border border-slate-200 hover:border-teal-300 transition-all">
                    {/* Single Row Layout */}
                    <div className="flex items-center justify-between gap-4 mb-2">
                      {/* Job Title & Location */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-slate-900 truncate">{job.title}</h3>
                        <p className="text-xs text-gray-500">{job.location} • {job.type}</p>
                      </div>
                      
                      {/* Metrics - Inline */}
                      <div className="flex items-center gap-4 text-center">
                        <div>
                          <div className="text-xs text-gray-500">Positions</div>
                          <div className="text-base font-bold text-slate-900">{job.positions || 1}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Applications</div>
                          <div className="text-base font-bold text-blue-600">{totalApplications}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Shortlisted</div>
                          <div className="text-base font-bold text-green-600">{shortlisted}</div>
                        </div>
                        <div>
                          <div className="text-xs text-gray-500">Accepted</div>
                          <div className="text-base font-bold text-purple-600">{accepted}</div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-1">
                        {job.status === 'ACTIVE' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'PAUSED')}
                            className="px-3 py-1 text-xs bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                          >
                            Pause
                          </button>
                        )}
                        {job.status === 'PAUSED' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'ACTIVE')}
                            className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                          >
                            Activate
                          </button>
                        )}
                        {job.status === 'CLOSED' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'ACTIVE')}
                            className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200"
                          >
                            Reopen
                          </button>
                        )}
                        {job.status !== 'CLOSED' && (
                          <button
                            onClick={() => handleQuickStatusChange(job.id, 'CLOSED')}
                            className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                          >
                            Close
                          </button>
                        )}
                        <button
                          onClick={() => handleEditJob(job)}
                          className="px-3 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteJob(job.id, job.title)}
                          className="px-3 py-1 text-xs text-red-600 hover:bg-red-50 rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Bottom Row - Posted Date & Status */}
                    <div className="flex justify-between items-center text-xs text-gray-500 pb-2 border-b">
                      <div className="flex gap-4">
                        <span>Posted: {new Date(job.createdAt).toLocaleDateString()}</span>
                        {(() => {
                          // Debug: Log the job object to see what fields it has
                          console.log('Job object for deadline check:', { 
                            title: job.title, 
                            deadline: job.deadline,
                            allKeys: Object.keys(job)
                          });
                          return job.deadline ? (
                            <span>Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                          ) : null;
                        })()}
                      </div>
                      <span className={`px-2 py-0.5 rounded font-semibold ${
                        job.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                        job.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {job.status}
                      </span>
                    </div>

                    {/* Applicants Section */}
                    {(() => {
                      // Merge applications and shortlisted candidates for this job
                      const jobShortlisted = shortlistedCandidates.filter((sc: any) => sc.jobId === job.id);
                      const totalCandidates = allJobApplications.length + jobShortlisted.length;
                      
                      return totalCandidates > 0 && (
                      <div className="mt-3">
                        {/* Inline Filters with View Applicants */}
                        <div className="flex items-center gap-3 mb-2">
                          <button
                            onClick={() => toggleJobApplicants(job.id)}
                            className="flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-teal-600 transition-colors"
                          >
                            View Applicants ({totalCandidates})
                            {isExpanded ? (
                              <FiChevronUp className="text-gray-500" size={14} />
                            ) : (
                              <FiChevronDown className="text-gray-500" size={14} />
                            )}
                          </button>

                          {isExpanded && (
                            <>
                              <select
                                value={getJobFilter(job.id).status}
                                onChange={(e) => updateJobFilter(job.id, 'status', e.target.value)}
                                className="px-3 py-1.5 text-xs border border-gray-300 rounded-full focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                              >
                                <option value="ALL">All</option>
                                <option value="PENDING">Pending</option>
                                <option value="REVIEWED">Reviewed</option>
                                <option value="SHORTLISTED">Shortlisted</option>
                                <option value="ACCEPTED">Accepted</option>
                                <option value="REJECTED">Rejected</option>
                              </select>
                              <input
                                type="text"
                                value={getJobFilter(job.id).search}
                                onChange={(e) => updateJobFilter(job.id, 'search', e.target.value)}
                                placeholder="Search..."
                                className="w-48 px-3 py-1.5 text-xs border border-gray-300 rounded-full focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                              />
                              {(getJobFilter(job.id).search || getJobFilter(job.id).status !== 'ALL') && (
                                <>
                                  <span className="text-xs text-gray-600 whitespace-nowrap">
                                    {jobApplications.length}/{allJobApplications.length}
                                  </span>
                                  <button
                                    onClick={() => setApplicationFilters({
                                      ...applicationFilters,
                                      [job.id]: { status: 'ALL', search: '' }
                                    })}
                                    className="text-xs text-teal-600 hover:text-teal-700 font-semibold whitespace-nowrap"
                                  >
                                    Clear
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>

                        {/* Collapsible Table */}
                        {isExpanded && (
                          <>
                            {/* Table */}
                            {jobApplications.length === 0 ? (
                              <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
                                <p className="text-gray-500">No candidates match your filter criteria.</p>
                                <button
                                  onClick={() => setApplicationFilters({
                                    ...applicationFilters,
                                    [job.id]: { status: 'ALL', search: '' }
                                  })}
                                  className="mt-3 text-sm text-teal-600 hover:text-teal-700 font-semibold"
                                >
                                  Clear Filters
                                </button>
                              </div>
                            ) : (
                              <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                  <tr>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Candidate Name</th>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Source</th>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Added By</th>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Notice Period</th>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Expected CTC</th>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Status</th>
                                    <th className="px-4 py-2 text-left font-semibold text-gray-700">Date</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(() => {
                                    // Combine applications and shortlisted candidates
                                    const combinedList = [
                                      ...jobApplications.map((app: any) => ({
                                        ...app,
                                        source: 'APPLIED',
                                        addedBy: null,
                                        dateField: app.appliedAt
                                      })),
                                      ...jobShortlisted.map((sc: any) => ({
                                        id: sc.id,
                                        candidate: sc.candidate,
                                        status: 'SHORTLISTED',
                                        source: 'SEARCHED',
                                        addedBy: sc.shortlistedBy,
                                        dateField: sc.shortlistedAt || sc.createdAt,
                                        appliedAt: sc.shortlistedAt || sc.createdAt
                                      }))
                                    ];
                                    
                                    return combinedList.map((app: any) => (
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
                                    <td className="px-4 py-3">
                                      {app.source === 'APPLIED' ? (
                                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                          📝 Applied
                                        </span>
                                      ) : (
                                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                                          🔍 Searched
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700 text-xs">
                                      {app.addedBy ? (
                                        <div>
                                          <div className="font-medium">{app.addedBy.name}</div>
                                          <div className="text-gray-500">{app.addedBy.role}</div>
                                        </div>
                                      ) : (
                                        <span className="text-gray-400 italic">Self-applied</span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">
                                      {app.candidate?.noticePeriod ? `${app.candidate.noticePeriod} days` : 'Not specified'}
                                    </td>
                                    <td className="px-4 py-3 text-gray-700">
                                      {app.candidate?.expectedSalary ? `${app.candidate.expectedSalary} LPA` : 'Not specified'}
                                    </td>
                                    <td className="px-4 py-3">
                                      <select
                                        value={app.status}
                                        onChange={(e) => handleUpdateApplicationStatus(app.id, e.target.value)}
                                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg border-2 cursor-pointer transition-all ${
                                          app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-200' :
                                          app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700 border-green-300 hover:bg-green-200' :
                                          app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200' :
                                          app.status === 'REJECTED' ? 'bg-red-100 text-red-700 border-red-300 hover:bg-red-200' :
                                          app.status === 'ACCEPTED' ? 'bg-purple-100 text-purple-700 border-purple-300 hover:bg-purple-200' :
                                          'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                                        }`}
                                      >
                                        <option value="PENDING">PENDING</option>
                                        <option value="REVIEWED">REVIEWED</option>
                                        <option value="SHORTLISTED">SHORTLISTED</option>
                                        <option value="ACCEPTED">ACCEPTED</option>
                                        <option value="REJECTED">REJECTED</option>
                                      </select>
                                    </td>
                                    <td className="px-4 py-3 text-gray-600">
                                      {new Date(app.dateField).toLocaleDateString()}
                                    </td>
                                  </tr>
                                  ));
                                  })()}
                                </tbody>
                              </table>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          )}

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
                    <p className="text-xs text-gray-600 mt-1">
                      {editingJob.status === 'ACTIVE' && '✅ Job is visible and accepting applications'}
                      {editingJob.status === 'PAUSED' && '⏸️ Job is visible but not accepting applications'}
                      {editingJob.status === 'CLOSED' && '🔒 Job is hidden from job seekers'}
                    </p>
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
                        placeholder="e.g. Senior Software Engineer"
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
                        placeholder="e.g. Bangalore, Mumbai, Remote"
                      />
                      <p className="text-xs text-gray-600 mt-1">Separate multiple locations with commas</p>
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
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Application Deadline</label>
                      <input
                        type="date"
                        value={jobForm.deadline}
                        onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        min={new Date().toISOString().split('T')[0]}
                      />
                      <p className="text-xs text-gray-600 mt-1">Last date to accept applications</p>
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
                      placeholder="Describe the role, responsibilities, requirements, and benefits..."
                    />
                  </div>

                  {/* Skills */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Required Skills</label>
                    <input
                      type="text"
                      placeholder="e.g. React, Node.js, MongoDB (comma separated)"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                          e.preventDefault();
                          const newSkills = e.currentTarget.value.split(',').map(s => s.trim()).filter(s => s);
                          setJobForm({ ...jobForm, skills: [...(jobForm.skills || []), ...newSkills] });
                          e.currentTarget.value = '';
                        }
                      }}
                    />
                    {jobForm.skills && jobForm.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {jobForm.skills.map((skill: string, idx: number) => (
                          <span key={idx} className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-sm flex items-center gap-2">
                            {skill}
                            <button
                              onClick={() => setJobForm({ 
                                ...jobForm, 
                                skills: jobForm.skills.filter((_: string, i: number) => i !== idx) 
                              })}
                              className="text-teal-900 hover:text-red-600"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Application Stats */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-slate-900 mb-2">📊 Application Statistics</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Total Applications</p>
                        <p className="text-2xl font-bold text-slate-900">{editingJob._count?.applications || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Posted On</p>
                        <p className="font-semibold text-slate-900">{new Date(editingJob.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Last Updated</p>
                        <p className="font-semibold text-slate-900">{new Date(editingJob.updatedAt).toLocaleDateString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Job ID</p>
                        <p className="font-mono text-xs text-slate-900">{editingJob.id.slice(0, 8)}...</p>
                      </div>
                    </div>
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
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold text-slate-900">Applications</h1>
            
            {/* Filter Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setApplicationSourceFilter('ALL')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  applicationSourceFilter === 'ALL'
                    ? 'bg-teal-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All ({applications.length + shortlistedCandidates.length})
              </button>
              <button
                onClick={() => setApplicationSourceFilter('APPLIED')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  applicationSourceFilter === 'APPLIED'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Applied ({applications.length})
              </button>
              <button
                onClick={() => setApplicationSourceFilter('SHORTLISTED')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  applicationSourceFilter === 'SHORTLISTED'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Shortlisted ({shortlistedCandidates.length})
              </button>
            </div>
          </div>
          
          <div className="space-y-4">
            {(() => {
              // Combine applications and shortlisted candidates
              const allItems: any[] = [];
              
              // Add regular applications
              if (applicationSourceFilter === 'ALL' || applicationSourceFilter === 'APPLIED') {
                applications.forEach((app: any) => {
                  allItems.push({ ...app, source: 'APPLIED' });
                });
              }
              
              // Add shortlisted candidates as pseudo-applications
              if (applicationSourceFilter === 'ALL' || applicationSourceFilter === 'SHORTLISTED') {
                shortlistedCandidates.forEach((sc: any) => {
                  // Check if this candidate already has an application
                  const hasApplication = applications.some((app: any) => 
                    app.candidateId === sc.candidateId
                  );
                  
                  if (!hasApplication) {
                    allItems.push({
                      id: sc.id,
                      candidate: sc.candidate,
                      job: sc.job,
                      status: 'SHORTLISTED',
                      appliedAt: sc.shortlistedAt || sc.createdAt,
                      source: 'SHORTLISTED',
                      isShortlistedOnly: true
                    });
                  }
                });
              }
              
              if (allItems.length === 0) {
                return (
                  <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                    <FiFileText className="text-6xl text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">
                      {applicationSourceFilter === 'APPLIED' ? 'No applications yet.' :
                       applicationSourceFilter === 'SHORTLISTED' ? 'No shortlisted candidates yet.' :
                       'No applications or shortlisted candidates yet.'}
                    </p>
                  </div>
                );
              }
              
              return allItems.map((app: any) => (
                <div key={app.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:border-teal-300 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-900">{app.candidate?.user?.name || 'Unknown Candidate'}</h3>
                        {app.source === 'SHORTLISTED' && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                            ⭐ Shortlisted
                          </span>
                        )}
                        {app.source === 'APPLIED' && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                            📝 Applied
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600">{app.job?.title || 'Unknown Job'}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        {app.source === 'SHORTLISTED' ? 'Shortlisted' : 'Applied'} {new Date(app.appliedAt).toLocaleDateString()}
                      </p>
                      {app.coverLetter && (
                        <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                          <strong>Cover Letter:</strong> {app.coverLetter}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {/* Status Dropdown */}
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-semibold text-gray-700">Status:</label>
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateApplicationStatus(app.id, e.target.value)}
                          className={`px-3 py-1.5 text-sm font-semibold rounded-lg border-2 cursor-pointer transition-all ${
                            app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-200' :
                            app.status === 'SHORTLISTED' ? 'bg-green-100 text-green-700 border-green-300 hover:bg-green-200' :
                            app.status === 'REVIEWED' ? 'bg-blue-100 text-blue-700 border-blue-300 hover:bg-blue-200' :
                            app.status === 'REJECTED' ? 'bg-red-100 text-red-700 border-red-300 hover:bg-red-200' :
                            app.status === 'ACCEPTED' ? 'bg-purple-100 text-purple-700 border-purple-300 hover:bg-purple-200' :
                            'bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200'
                          }`}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="REVIEWED">REVIEWED</option>
                          <option value="SHORTLISTED">SHORTLISTED</option>
                          <option value="ACCEPTED">ACCEPTED</option>
                          <option value="REJECTED">REJECTED</option>
                        </select>
                      </div>
                      
                      {app.resumeUrl && (
                        <a
                          href={app.resumeUrl}
                          download
                          className="px-3 py-1.5 text-xs font-semibold bg-teal-500 text-white rounded hover:bg-teal-600 transition-colors"
                          title="Download Resume"
                        >
                          📄 Resume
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
              ));
            })()}
          </div>
        </div>
      )}

      {/* Candidates Tab */}
      {activeTab === 'candidates' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold text-slate-900">Candidates</h1>
            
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
          
          {/* Search View */}
          {candidateView === 'search' && (
            <>
              {/* Search Filters */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                
                {/* Advanced Filters Toggle */}
                <div className="mt-4">
                  <button
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                    className="text-sm text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-2"
                  >
                    {showAdvancedFilters ? '▼' : '▶'} Advanced Filters
                  </button>
                </div>
                
                {/* Advanced Filters Panel */}
                {showAdvancedFilters && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Advanced Filters</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Last Active */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Last Active</label>
                        <select
                          value={advancedFilters.lastActive}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, lastActive: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any time</option>
                          <option value="24h">Last 24 hours</option>
                          <option value="7d">Last 7 days</option>
                          <option value="30d">Last 30 days</option>
                          <option value="90d">Last 90 days</option>
                        </select>
                      </div>
                      
                      {/* Notice Period */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Notice Period</label>
                        <select
                          value={advancedFilters.noticePeriod}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, noticePeriod: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any</option>
                          <option value="immediate">Immediate</option>
                          <option value="15days">15 days or less</option>
                          <option value="30days">30 days or less</option>
                          <option value="60days">60 days or less</option>
                          <option value="90days">90 days or less</option>
                        </select>
                      </div>
                      
                      {/* Employment Status */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Employment Status</label>
                        <select
                          value={advancedFilters.employmentStatus}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, employmentStatus: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any</option>
                          <option value="employed">Currently Employed</option>
                          <option value="unemployed">Unemployed</option>
                          <option value="serving_notice">Serving Notice</option>
                        </select>
                      </div>
                      
                      {/* Expected CTC Min */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Expected CTC Min (LPA)</label>
                        <input
                          type="number"
                          value={advancedFilters.expectedCTC.min}
                          onChange={(e) => setAdvancedFilters({ 
                            ...advancedFilters, 
                            expectedCTC: { ...advancedFilters.expectedCTC, min: e.target.value }
                          })}
                          placeholder="e.g. 5"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                      
                      {/* Expected CTC Max */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Expected CTC Max (LPA)</label>
                        <input
                          type="number"
                          value={advancedFilters.expectedCTC.max}
                          onChange={(e) => setAdvancedFilters({ 
                            ...advancedFilters, 
                            expectedCTC: { ...advancedFilters.expectedCTC, max: e.target.value }
                          })}
                          placeholder="e.g. 15"
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                      
                      {/* Availability */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Availability</label>
                        <select
                          value={advancedFilters.availability}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, availability: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any</option>
                          <option value="immediate">Immediate</option>
                          <option value="15days">Within 15 days</option>
                          <option value="30days">Within 30 days</option>
                          <option value="60days">Within 60 days</option>
                          <option value="90plus">90+ days</option>
                        </select>
                      </div>
                      
                      {/* Work Mode */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Preferred Work Mode</label>
                        <select
                          value={advancedFilters.workMode}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, workMode: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any</option>
                          <option value="remote">Remote</option>
                          <option value="hybrid">Hybrid</option>
                          <option value="onsite">On-site</option>
                        </select>
                      </div>
                      
                      {/* Willing to Relocate */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Willing to Relocate</label>
                        <select
                          value={advancedFilters.willingToRelocate}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, willingToRelocate: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any</option>
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                        </select>
                      </div>
                      
                      {/* Last Updated */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-2">Profile Last Updated</label>
                        <select
                          value={advancedFilters.lastUpdated}
                          onChange={(e) => setAdvancedFilters({ ...advancedFilters, lastUpdated: e.target.value })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                        >
                          <option value="">Any time</option>
                          <option value="7d">Last 7 days</option>
                          <option value="30d">Last 30 days</option>
                          <option value="90d">Last 90 days</option>
                        </select>
                      </div>
                    </div>
                    
                    {/* Clear Advanced Filters */}
                    <div className="mt-4 flex justify-end">
                      <button
                        onClick={() => setAdvancedFilters({
                          lastActive: '',
                          noticePeriod: '',
                          expectedCTC: { min: '', max: '' },
                          currentCTC: { min: '', max: '' },
                          employmentStatus: '',
                          availability: '',
                          workMode: '',
                          willingToRelocate: '',
                          lastUpdated: '',
                        })}
                        className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium"
                      >
                        Clear Advanced Filters
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Search Button */}
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={handleSearchCandidates}
                    disabled={loadingData}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <FiSearch />
                    {loadingData ? 'Searching...' : 'Search Candidates (Uses 1 Credit)'}
                  </button>
                  {(candidateFilters.search || candidateFilters.location || candidateFilters.skills) && (
                    <button
                      onClick={() => setCandidateFilters({ search: '', location: '', skills: '' })}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-semibold flex items-center justify-center gap-2"
                    >
                      <FiX />
                      Clear Filters
                    </button>
                  )}
                </div>
                {candidates.length > 0 && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-blue-800 font-medium">
                        📊 {candidates.length} total candidates loaded
                        {(() => {
                          const filtered = candidates.filter((candidate: any) => {
                            const searchLower = candidateFilters.search.toLowerCase().trim();
                            const locationLower = candidateFilters.location.toLowerCase().trim();
                            const skillsLower = candidateFilters.skills.toLowerCase().trim();

                            const matchesSearch = !searchLower || 
                              candidate.name?.toLowerCase().includes(searchLower) ||
                              candidate.email?.toLowerCase().includes(searchLower);

                            const matchesLocation = !locationLower || 
                              candidate.candidate?.location?.toLowerCase().includes(locationLower);

                            let matchesSkills = true;
                            if (skillsLower) {
                              matchesSkills = false;
                              const candidateSkills = candidate.candidate?.skills;
                              if (candidateSkills) {
                                if (Array.isArray(candidateSkills)) {
                                  matchesSkills = candidateSkills.some((skill: string) => 
                                    skill.toLowerCase().trim().includes(skillsLower)
                                  );
                                } else if (typeof candidateSkills === 'string') {
                                  matchesSkills = candidateSkills.toLowerCase().includes(skillsLower);
                                }
                              }
                            }

                            return matchesSearch && matchesLocation && matchesSkills;
                          });
                          return filtered.length !== candidates.length ? ` • ${filtered.length} match your filters` : '';
                        })()}
                      </p>
                      <button
                        onClick={() => console.log('All loaded candidates:', candidates)}
                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                      >
                        Debug: View All
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Candidates List */}
              <div className="space-y-4">
                {loadingData ? (
                  <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                    <p className="text-gray-600">Loading candidates...</p>
                  </div>
                ) : (
                  (() => {
                    const filteredCandidates = candidates.filter((candidate: any) => {
                      const searchLower = candidateFilters.search.toLowerCase().trim();
                      const locationLower = candidateFilters.location.toLowerCase().trim();
                      const skillsLower = candidateFilters.skills.toLowerCase().trim();

                      const matchesSearch = !searchLower || 
                        candidate.name?.toLowerCase().includes(searchLower) ||
                        candidate.email?.toLowerCase().includes(searchLower);

                      const matchesLocation = !locationLower || 
                        candidate.candidate?.location?.toLowerCase().includes(locationLower);

                      let matchesSkills = true;
                      if (skillsLower) {
                        matchesSkills = false;
                        const candidateSkills = candidate.candidate?.skills;
                        if (candidateSkills) {
                          if (Array.isArray(candidateSkills)) {
                            matchesSkills = candidateSkills.some((skill: string) => 
                              skill.toLowerCase().trim().includes(skillsLower)
                            );
                          } else if (typeof candidateSkills === 'string') {
                            matchesSkills = candidateSkills.toLowerCase().includes(skillsLower);
                          }
                        }
                      }

                      return matchesSearch && matchesLocation && matchesSkills;
                    });

                    return filteredCandidates.length === 0 ? (
                      <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                        <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 mb-2">
                          {candidates.length === 0 
                            ? 'Click "Search Candidates" button above to load candidates.' 
                            : 'No candidates match your filter criteria.'}
                        </p>
                        {candidates.length === 0 && (
                          <p className="text-sm text-gray-500">
                            💡 Each search uses 1 credit from your subscription plan.
                          </p>
                        )}
                        {(candidateFilters.search || candidateFilters.location || candidateFilters.skills) && candidates.length > 0 && (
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
                                        e.currentTarget.classList.add('hidden');
                                        const fallback = e.currentTarget.nextElementSibling;
                                        if (fallback) {
                                          (fallback as HTMLElement).classList.remove('hidden');
                                          (fallback as HTMLElement).classList.add('flex');
                                        }
                                      }}
                                    />
                                    <div className="hidden w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 items-center justify-center text-white text-2xl font-bold border-2 border-teal-200">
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
                                  <div className="flex gap-2 flex-wrap">
                                    {/* Show application statuses */}
                                    {(() => {
                                      // Find all applications from this candidate to company jobs
                                      const candidateApplications = applications.filter((app: any) => 
                                        (app.candidate?.userId === candidate.id || app.candidate?.user?.id === candidate.id)
                                      );
                                      
                                      // Get unique statuses
                                      const statusSet = new Set(candidateApplications.map((app: any) => app.status));
                                      const statuses = Array.from(statusSet);
                                      
                                      return statuses.map((status: string) => {
                                        let bgColor = 'bg-gray-100';
                                        let textColor = 'text-gray-700';
                                        let icon = '📄';
                                        
                                        switch(status) {
                                          case 'SHORTLISTED':
                                            bgColor = 'bg-green-100';
                                            textColor = 'text-green-700';
                                            icon = '⭐';
                                            break;
                                          case 'REJECTED':
                                            bgColor = 'bg-red-100';
                                            textColor = 'text-red-700';
                                            icon = '❌';
                                            break;
                                          case 'REVIEWED':
                                            bgColor = 'bg-blue-100';
                                            textColor = 'text-blue-700';
                                            icon = '👁️';
                                            break;
                                          case 'ACCEPTED':
                                            bgColor = 'bg-purple-100';
                                            textColor = 'text-purple-700';
                                            icon = '✅';
                                            break;
                                          case 'PENDING':
                                            bgColor = 'bg-yellow-100';
                                            textColor = 'text-yellow-700';
                                            icon = '⏳';
                                            break;
                                        }
                                        
                                        return (
                                          <span key={status} className={`px-3 py-1 ${bgColor} ${textColor} rounded-full text-xs font-semibold flex items-center gap-1`}>
                                            {icon} {status}
                                          </span>
                                        );
                                      });
                                    })()}
                                    
                                    {/* Show shortlisted badge if in shortlist (but not applied) */}
                                    {isCandidateShortlisted(candidate.id) && !applications.some((app: any) => 
                                      (app.candidate?.userId === candidate.id || app.candidate?.user?.id === candidate.id)
                                    ) && (
                                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold flex items-center gap-1">
                                        ⭐ Shortlisted
                                      </span>
                                    )}
                                    
                                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                                      🔒 Contact Hidden
                                    </span>
                                  </div>
                                </div>
                              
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
                  })()
                )}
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
                    disabled={!selectedJobForShortlist || saving}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {saving ? 'Shortlisting...' : 'Shortlist'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Team Tab */}
      {activeTab === 'team' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">HR Team</h1>
              <p className="text-gray-600 mt-2">
                Total Team Members: <span className="font-semibold text-teal-600">{hrTeam.length}</span>
                {' • '}
                Active: <span className="font-semibold text-green-600">{hrTeam.filter(hr => hr.isActive !== false).length}</span>
                {' • '}
                Inactive: <span className="font-semibold text-gray-600">{hrTeam.filter(hr => hr.isActive === false).length}</span>
              </p>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
            >
              <FiUserPlus />
              Invite HR
            </button>
          </div>

          <div className="space-y-4">
            {hrTeam.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
                <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No HR team members yet.</p>
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  Invite Your First HR
                </button>
              </div>
            ) : (
              hrTeam.map((hr: any) => (
                <div key={hr.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-900">{hr.name}</h3>
                      <p className="text-gray-600">{hr.email}</p>
                      {hr.hr && (
                        <p className="text-sm text-gray-500 mt-2">
                          {hr.hr.position} • {hr.hr.department}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {/* Edit Button */}
                      <button
                        onClick={() => handleEditHR(hr)}
                        className="p-2 text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit HR Details"
                      >
                        <FiEdit size={20} />
                      </button>
                      {/* Status Badge with Toggle */}
                      <button
                        onClick={() => handleToggleHRStatus(hr.id, hr.isActive !== false)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          hr.isActive !== false
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                        title={hr.isActive !== false ? 'Click to deactivate' : 'Click to activate'}
                      >
                        {hr.isActive !== false ? '✓ Active' : '⏸ Inactive'}
                      </button>
                      <button
                        onClick={() => handleDeleteHR(hr.id, hr.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove HR"
                      >
                        <FiX size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Invite HR Modal */}
          {showInviteModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Invite HR Member</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={inviteData.name}
                      onChange={(e) => setInviteData({ ...inviteData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Email *</label>
                    <input
                      type="email"
                      value={inviteData.email}
                      onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="john@company.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Password *</label>
                    <input
                      type="password"
                      value={inviteData.password}
                      onChange={(e) => setInviteData({ ...inviteData, password: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="••••••••"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Department</label>
                    <input
                      type="text"
                      value={inviteData.department}
                      onChange={(e) => setInviteData({ ...inviteData, department: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. Recruitment"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Position</label>
                    <input
                      type="text"
                      value={inviteData.position}
                      onChange={(e) => setInviteData({ ...inviteData, position: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. HR Manager"
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => {
                      setShowInviteModal(false);
                      setInviteData({ name: '', email: '', password: '', department: '', position: '' });
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleInviteHR}
                    disabled={inviting}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {inviting ? 'Inviting...' : 'Send Invite'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit HR Modal */}
          {showEditHRModal && editingHR && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Edit HR Details</h2>
                
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600">Editing details for:</p>
                  <p className="font-semibold text-slate-900">{editingHR.name}</p>
                  <p className="text-sm text-gray-600">{editingHR.email}</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Department</label>
                    <input
                      type="text"
                      value={editHRData.department}
                      onChange={(e) => setEditHRData({ ...editHRData, department: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. Recruitment"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Position</label>
                    <input
                      type="text"
                      value={editHRData.position}
                      onChange={(e) => setEditHRData({ ...editHRData, position: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. HR Manager"
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => {
                      setShowEditHRModal(false);
                      setEditingHR(null);
                      setEditHRData({ department: '', position: '' });
                    }}
                    className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleUpdateHR}
                    disabled={saving}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subscription Tab */}
      {activeTab === 'subscription' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Subscription & Billing</h1>
          
          {loadingData ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
              <p className="text-gray-600">Loading subscription...</p>
            </div>
          ) : subscription ? (
            <>
              {/* Current Plan */}
              <div className="bg-gradient-to-r from-teal-500 to-cyan-500 rounded-2xl p-8 shadow-lg mb-6 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-bold mb-2">{subscription.plan} Plan</h2>
                    <p className="text-teal-100">Your current subscription</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-bold">₹{subscription.monthlyPrice?.toLocaleString('en-IN')}</p>
                    <p className="text-teal-100">per month</p>
                  </div>
                </div>
              </div>

              {/* Usage Stats */}
              {usageStats && (
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-6">
                  <h3 className="text-2xl font-bold text-slate-900 mb-6">Usage This Month</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Candidate Searches */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Candidate Searches</span>
                        <span className="font-semibold">
                          {usageStats.candidateSearchesUsed || usageStats.usage?.candidateSearch?.used || 0} / {
                            (usageStats.candidateSearchLimit === -1 || usageStats.usage?.candidateSearch?.limit === -1) 
                              ? '∞' 
                              : (usageStats.candidateSearchLimit || usageStats.usage?.candidateSearch?.limit || 0)
                          }
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${usageStats.candidateSearchLimit === -1 ? 'bg-teal-500' : 
                            (usageStats.candidateSearchesUsed / usageStats.candidateSearchLimit * 100) >= 90 ? 'bg-red-500' :
                            (usageStats.candidateSearchesUsed / usageStats.candidateSearchLimit * 100) >= 70 ? 'bg-yellow-500' : 'bg-teal-500'
                          }`}
                          style={{ width: usageStats.candidateSearchLimit === -1 ? '100%' : `${Math.min((usageStats.candidateSearchesUsed / usageStats.candidateSearchLimit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Resume Downloads */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Resume Downloads</span>
                        <span className="font-semibold">
                          {usageStats.resumeDownloadsUsed || usageStats.usage?.resumeDownload?.used || 0} / {
                            (usageStats.resumeDownloadLimit === -1 || usageStats.usage?.resumeDownload?.limit === -1) 
                              ? '∞' 
                              : (usageStats.resumeDownloadLimit || usageStats.usage?.resumeDownload?.limit || 0)
                          }
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${usageStats.resumeDownloadLimit === -1 ? 'bg-teal-500' : 
                            (usageStats.resumeDownloadsUsed / usageStats.resumeDownloadLimit * 100) >= 90 ? 'bg-red-500' :
                            (usageStats.resumeDownloadsUsed / usageStats.resumeDownloadLimit * 100) >= 70 ? 'bg-yellow-500' : 'bg-teal-500'
                          }`}
                          style={{ width: usageStats.resumeDownloadLimit === -1 ? '100%' : `${Math.min((usageStats.resumeDownloadsUsed / usageStats.resumeDownloadLimit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Job Postings */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Active Job Postings</span>
                        <span className="font-semibold">
                          {usageStats.jobPostingsUsed || usageStats.usage?.jobPosting?.used || 0} / {
                            (usageStats.jobPostingLimit === -1 || usageStats.usage?.jobPosting?.limit === -1) 
                              ? '∞' 
                              : (usageStats.jobPostingLimit || usageStats.usage?.jobPosting?.limit || 0)
                          }
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${usageStats.jobPostingLimit === -1 ? 'bg-teal-500' : 
                            (usageStats.jobPostingsUsed / usageStats.jobPostingLimit * 100) >= 90 ? 'bg-red-500' :
                            (usageStats.jobPostingsUsed / usageStats.jobPostingLimit * 100) >= 70 ? 'bg-yellow-500' : 'bg-teal-500'
                          }`}
                          style={{ width: usageStats.jobPostingLimit === -1 ? '100%' : `${Math.min((usageStats.jobPostingsUsed / usageStats.jobPostingLimit) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Plan Features */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Plan Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <FiSearch className="text-teal-600" />
                    <span>
                      {subscription.candidateSearchLimit === -1 ? 'Unlimited' : subscription.candidateSearchLimit} Candidate Searches/month
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiFileText className="text-teal-600" />
                    <span>
                      {subscription.resumeDownloadLimit === -1 ? 'Unlimited' : subscription.resumeDownloadLimit} Resume Downloads/month
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiBriefcase className="text-teal-600" />
                    <span>
                      {subscription.jobPostingLimit === -1 ? 'Unlimited' : subscription.jobPostingLimit} Active Job Postings
                    </span>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t">
                  <button
                    onClick={() => router.push('/company/subscription')}
                    className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
                  >
                    View All Plans & Upgrade
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
              <p className="text-gray-600 mb-4">No subscription found</p>
              <button
                onClick={() => router.push('/company/subscription')}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Choose a Plan
              </button>
            </div>
          )}
        </div>
      )}

      {/* Usage Logs Tab */}
      {activeTab === 'usage-logs' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Usage Activity Logs</h1>
              <p className="text-gray-600 mt-2">Track who searched for candidates, downloaded resumes, and posted jobs</p>
            </div>
            <button
              onClick={async () => {
                try {
                  const debug = await api.debugUsageLogs();
                  console.log('=== USAGE DEBUG INFO ===');
                  console.log('Company ID:', debug.companyId);
                  console.log('Company Name:', debug.companyName);
                  console.log('Total Records:', debug.totalRecords);
                  console.log('Current Month:', debug.currentMonth);
                  console.log('Current Year:', debug.currentYear);
                  console.log('All Records:', debug.records);
                  console.log('========================');
                  alert(`Found ${debug.totalRecords} usage records. Check console for details.`);
                } catch (error: any) {
                  console.error('Debug error:', error);
                  alert('Error: ' + error.message);
                }
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all text-sm"
            >
              🔍 Debug: Show All Records
            </button>
          </div>
          
          {loadingData ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
              <p className="text-gray-600">Loading usage logs...</p>
            </div>
          ) : usageLogs ? (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {usageLogs.summary?.CANDIDATE_SEARCH && (
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FiSearch className="text-3xl text-teal-600" />
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Candidate Searches</h3>
                        <p className="text-3xl font-bold text-teal-600">{usageLogs.summary.CANDIDATE_SEARCH.total}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {Object.values(usageLogs.summary.CANDIDATE_SEARCH.byUser).map((user: any) => (
                        <div key={user.email} className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">{user.name} ({user.role})</span>
                          <span className="font-semibold text-slate-900">{user.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {usageLogs.summary?.RESUME_DOWNLOAD && (
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FiFileText className="text-3xl text-cyan-600" />
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Resume Downloads</h3>
                        <p className="text-3xl font-bold text-cyan-600">{usageLogs.summary.RESUME_DOWNLOAD.total}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {Object.values(usageLogs.summary.RESUME_DOWNLOAD.byUser).map((user: any) => (
                        <div key={user.email} className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">{user.name} ({user.role})</span>
                          <span className="font-semibold text-slate-900">{user.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {usageLogs.summary?.JOB_POST && (
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                    <div className="flex items-center gap-3 mb-4">
                      <FiBriefcase className="text-3xl text-purple-600" />
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">Job Posts</h3>
                        <p className="text-3xl font-bold text-purple-600">{usageLogs.summary.JOB_POST.total}</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {Object.values(usageLogs.summary.JOB_POST.byUser).map((user: any) => (
                        <div key={user.email} className="flex justify-between items-center text-sm">
                          <span className="text-gray-600">{user.name} ({user.role})</span>
                          <span className="font-semibold text-slate-900">{user.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Detailed Logs */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Detailed Activity Log</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Showing activity for {new Date(usageLogs.period.year, usageLogs.period.month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
                
                {usageLogs.logs && usageLogs.logs.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b-2 border-gray-200">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date & Time</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">User</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Role</th>
                          <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usageLogs.logs.map((log: any) => (
                          <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {new Date(log.createdAt).toLocaleString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <div className="font-medium text-slate-900">{log.user?.name || 'Unknown'}</div>
                              <div className="text-gray-500 text-xs">{log.user?.email || ''}</div>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                log.user?.role === 'COMPANY_ADMIN' ? 'bg-purple-100 text-purple-700' :
                                log.user?.role === 'HR' ? 'bg-teal-100 text-teal-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {log.user?.role || 'Unknown'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                log.action === 'CANDIDATE_SEARCH' ? 'bg-blue-100 text-blue-700' :
                                log.action === 'RESUME_DOWNLOAD' ? 'bg-green-100 text-green-700' :
                                log.action === 'JOB_POST' ? 'bg-orange-100 text-orange-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {log.action.replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-600">No activity logged for this month</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
              <p className="text-gray-600">No usage data available</p>
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-4xl font-bold text-slate-900">Company Profile</h1>
            {!isEditingProfile ? (
              <button
                onClick={() => setIsEditingProfile(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all"
              >
                <FiEdit />
                Edit Profile
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsEditingProfile(false);
                  // Reset form to original data
                  if (company) {
                    setCompanyForm({
                      name: company.name || '',
                      description: company.description || '',
                      logo: company.logo || '',
                      website: company.website || '',
                      industry: company.industry || '',
                      size: company.size || '',
                      location: company.location || '',
                      email: company.email || '',
                      phone: company.phone || '',
                    });
                  }
                }}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
              >
                <FiX />
                Cancel
              </button>
            )}
          </div>
          {/* Company Logo Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Company Logo</h2>
            </div>
            {isEditingProfile ? (
              <ImageUpload
                currentImage={companyForm.logo}
                onUpload={async (file) => {
                  const result = await api.uploadCompanyLogo(file);
                  setCompanyForm({ ...companyForm, logo: result.url });
                  showMessage('success', 'Logo uploaded successfully!');
                }}
                type="logo"
              />
            ) : (
              <div className="flex justify-center">
                {companyForm.logo ? (
                  <img 
                    src={companyForm.logo.startsWith('/') ? `http://localhost:4000${companyForm.logo}` : companyForm.logo}
                    alt="Company Logo" 
                    className="h-32 w-auto object-contain rounded-lg"
                  />
                ) : (
                  <div className="h-32 w-32 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-gray-400 text-sm">No logo</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Basic Information Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Basic Information</h2>
            <div className="space-y-4">
              {/* Company Name */}
              <div className="flex items-start justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">Company Name</p>
                  {isEditingProfile ? (
                    <input
                      type="text"
                      value={companyForm.name}
                      onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="Enter company name"
                    />
                  ) : (
                    <p className="text-lg text-slate-900">{companyForm.name || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Industry */}
              <div className="flex items-start justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">Industry</p>
                  {isEditingProfile ? (
                    <input
                      type="text"
                      value={companyForm.industry}
                      onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. Technology, Healthcare"
                    />
                  ) : (
                    <p className="text-lg text-slate-900">{companyForm.industry || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Company Size */}
              <div className="flex items-start justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">Company Size</p>
                  {isEditingProfile ? (
                    <select
                      value={companyForm.size}
                      onChange={(e) => setCompanyForm({ ...companyForm, size: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">Select size</option>
                      <option>1-10</option>
                      <option>11-50</option>
                      <option>51-200</option>
                      <option>201-500</option>
                      <option>500+</option>
                    </select>
                  ) : (
                    <p className="text-lg text-slate-900">{companyForm.size || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">Location</p>
                  {isEditingProfile ? (
                    <input
                      type="text"
                      value={companyForm.location}
                      onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. Bangalore, India"
                    />
                  ) : (
                    <p className="text-lg text-slate-900">{companyForm.location || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Website */}
              <div className="flex items-start justify-between py-3">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">Website</p>
                  {isEditingProfile ? (
                    <input
                      type="url"
                      value={companyForm.website}
                      onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="https://www.company.com"
                    />
                  ) : (
                    <p className="text-lg text-slate-900">
                      {companyForm.website ? (
                        <a href={companyForm.website} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline">
                          {companyForm.website}
                        </a>
                      ) : (
                        'Not provided'
                      )}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Contact Information</h2>
            <div className="space-y-4">
              {/* Email */}
              <div className="flex items-start justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">📧 Contact Email</p>
                  {isEditingProfile ? (
                    <input
                      type="email"
                      value={companyForm.email}
                      onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="contact@company.com"
                    />
                  ) : (
                    <p className="text-lg text-slate-900">{companyForm.email || 'Not provided'}</p>
                  )}
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start justify-between py-3">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-600 mb-1">📞 Contact Phone</p>
                  {isEditingProfile ? (
                    <input
                      type="tel"
                      value={companyForm.phone}
                      onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="+91 1234567890"
                    />
                  ) : (
                    <p className="text-lg text-slate-900">{companyForm.phone || 'Not provided'}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Description Card */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 mb-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">About Company</h2>
            {isEditingProfile ? (
              <textarea
                value={companyForm.description}
                onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                placeholder="Tell us about your company, culture, mission, and values..."
              />
            ) : (
              <p className="text-slate-900 leading-relaxed whitespace-pre-wrap">
                {companyForm.description || 'No description provided'}
              </p>
            )}
          </div>

          {/* Save Button - Only in Edit Mode */}
          {isEditingProfile && (
            <div className="flex justify-end">
              <button
                onClick={async () => {
                  await handleSaveCompanyProfile();
                  setIsEditingProfile(false);
                }}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
              >
                <FiSave />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Messages</h1>
          
          {/* Messaging Rules Info */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-blue-600 mt-0.5">ℹ️</div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">Messaging Guidelines</h3>
                <p className="text-sm text-blue-800">
                  You can reply to candidates who message you first, or message candidates who have applied to your jobs. 
                  To initiate a message with other candidates, you must first unlock their contact details (costs credits).
                </p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Conversations List */}
            <div className="lg:col-span-1 bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-cyan-50">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FiMessageSquare className="text-teal-600" />
                  Conversations
                </h2>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => setMessageFilter('all')}
                    className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all ${
                      messageFilter === 'all'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setMessageFilter('unread')}
                    className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all ${
                      messageFilter === 'unread'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    Unread
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto" style={{ maxHeight: '600px' }}>
                {loadingData ? (
                  <div className="p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
                    <p className="text-gray-600 mt-2">Loading conversations...</p>
                  </div>
                ) : getUniqueConversations().filter((conv: any) => 
                  messageFilter === 'all' || conv.unreadCount > 0
                ).length === 0 ? (
                  <div className="p-8 text-center">
                    <FiMessageSquare className="text-gray-300 text-5xl mx-auto mb-3" />
                    <p className="text-gray-600">No conversations yet</p>
                  </div>
                ) : (
                  getUniqueConversations()
                    .filter((conv: any) => messageFilter === 'all' || conv.unreadCount > 0)
                    .map((conversation: any) => (
                      <div
                        key={conversation.user.id}
                        onClick={() => handleSelectConversation(conversation.user)}
                        className={`p-4 border-b border-gray-100 cursor-pointer transition-all hover:bg-gray-50 ${
                          selectedConversation?.id === conversation.user.id ? 'bg-teal-50 border-l-4 border-l-teal-600' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-slate-900">{conversation.user.name}</h3>
                              {conversation.unreadCount > 0 && (
                                <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                                  {conversation.unreadCount}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">{conversation.user.email}</p>
                            {conversation.job && (
                              <p className="text-xs text-teal-600 mt-1">📋 {conversation.job.title}</p>
                            )}
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                              {conversation.lastMessage.content}
                            </p>
                          </div>
                          <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                            {new Date(conversation.lastMessage.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Conversation View */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Conversation Header */}
                  <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-teal-50 to-cyan-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900">{selectedConversation.name}</h2>
                        <p className="text-sm text-gray-600">{selectedConversation.email}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Role: <span className="font-semibold">{selectedConversation.role}</span>
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedConversation(null)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
                      >
                        <FiX size={20} />
                      </button>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ maxHeight: '500px' }}>
                    {loadingMessages ? (
                      <div className="flex items-center justify-center h-full">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                      </div>
                    ) : conversationMessages.length === 0 ? (
                      <div className="flex items-center justify-center h-full">
                        <p className="text-gray-500">No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      conversationMessages.map((msg: any) => {
                        const isMe = msg.senderId === user?.id;
                        return (
                          <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[70%] ${isMe ? 'bg-teal-600 text-white' : 'bg-gray-100 text-slate-900'} rounded-2xl px-4 py-3`}>
                              {msg.subject && (
                                <p className={`text-sm font-semibold mb-1 ${isMe ? 'text-teal-100' : 'text-gray-600'}`}>
                                  {msg.subject}
                                </p>
                              )}
                              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                              <p className={`text-xs mt-2 ${isMe ? 'text-teal-200' : 'text-gray-500'}`}>
                                {new Date(msg.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-200 bg-gray-50">
                    <div className="flex gap-2">
                      <textarea
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder="Type your message... (Press Enter to send)"
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 resize-none"
                        rows={3}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <FiSend />
                        Send
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full p-8">
                  <div className="text-center">
                    <FiMessageSquare className="text-gray-300 text-6xl mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">Select a conversation</h3>
                    <p className="text-gray-500">Choose a conversation from the list to view messages</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
