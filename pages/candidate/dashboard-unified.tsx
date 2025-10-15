import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import DashboardLayout from '../../components/DashboardLayout';
import { SavedJobCard } from '../../components/candidate/SavedJobCard';
import { SkillsInput } from '../../components/candidate/SkillsInput';
import { ResumeUpload } from '../../components/candidate/ResumeUpload';
import ImageUpload from '../../components/ImageUpload';
import { 
  FiBriefcase, 
  FiFileText, 
  FiBookmark, 
  FiTrendingUp, 
  FiHeart,
  FiSave,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiEdit,
  FiTrash2,
  FiX,
  FiCalendar,
  FiMapPin,
  FiAward,
  FiLock,
  FiCheck,
  FiMessageSquare,
  FiSend
} from 'react-icons/fi';

type TabType = 'overview' | 'applications' | 'saved' | 'profile' | 'settings' | 'messages';

export default function UnifiedCandidateDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { tab = 'overview' } = router.query;
  const activeTab = tab as TabType;

  // State
  const [applications, setApplications] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Profile form state
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '',
  });

  const [professionalInfo, setProfessionalInfo] = useState({
    currentRole: '',
    currentCompany: '',
    experience: '',
    location: '',
    expectedSalary: '',
    noticePeriod: '',
    education: '',
  });

  const [skills, setSkills] = useState<string[]>([]);
  
  // Messages state
  const [messages, setMessages] = useState<any[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<any>(null);
  const [conversationMessages, setConversationMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread'>('all');
  const [loadingMessages, setLoadingMessages] = useState(false);
  
  // Experience and Education data
  const [experiences, setExperiences] = useState<any[]>([]);
  const [educations, setEducations] = useState<any[]>([]);
  const [certifications, setCertifications] = useState<any[]>([]);
  
  // Inline editing states
  const [editingField, setEditingField] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState<string>('');
  
  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  
  // Modal states
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [showCertificationModal, setShowCertificationModal] = useState(false);
  const [editingExperience, setEditingExperience] = useState<any>(null);
  const [editingEducation, setEditingEducation] = useState<any>(null);
  const [editingCertification, setEditingCertification] = useState<any>(null);
  
  // Experience form
  const [experienceForm, setExperienceForm] = useState({
    title: '',
    company: '',
    location: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '',
  });
  
  // Education form
  const [educationForm, setEducationForm] = useState({
    degree: '',
    field: '',
    institution: '',
    location: '',
    startYear: new Date().getFullYear(),
    endYear: new Date().getFullYear(),
    isCurrent: false,
    grade: '',
    description: '',
  });

  // Certification form
  const [certificationForm, setCertificationForm] = useState({
    name: '',
    issuingOrg: '',
    issueDate: '',
    expiryDate: '',
    credentialId: '',
    credentialUrl: '',
    description: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'CANDIDATE') {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user && activeTab === 'messages') {
      fetchMessages();
    }
  }, [user, activeTab]);

  const fetchMessages = async () => {
    try {
      const allMessages = await api.getMyMessages();
      setMessages(allMessages || []);
    } catch (error: any) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    }
  };

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [applicationsData, jobsResponse, profileData, savedJobsData, experiencesData, educationsData, certificationsData] = await Promise.all([
        api.getApplications(),
        api.getJobs({ limit: 6 }),
        api.getCandidateProfile(),
        api.getSavedJobs(),
        api.getExperiences(),
        api.getEducations(),
        api.getCertifications(),
      ]);
      
      setApplications(applicationsData);
      const jobsList = jobsResponse.jobs || jobsResponse;
      setJobs(Array.isArray(jobsList) ? jobsList : []);
      setSavedJobs(savedJobsData);
      setProfile(profileData);
      setExperiences(experiencesData);
      setEducations(educationsData);
      setCertifications(certificationsData);

      // Populate form fields
      setBasicInfo({
        name: profileData.name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        avatar: profileData.avatar || '',
      });

      setProfessionalInfo({
        currentRole: profileData.candidate?.currentRole || '',
        currentCompany: profileData.candidate?.currentCompany || '',
        experience: profileData.candidate?.experience?.toString() || '',
        location: profileData.candidate?.location || '',
        expectedSalary: profileData.candidate?.expectedSalary || '',
        noticePeriod: profileData.candidate?.noticePeriod || '',
        education: profileData.candidate?.education || '',
      });

      setSkills(profileData.candidate?.skills || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSaveBasicInfo = async () => {
    try {
      setSaving(true);
      await api.updateUser(basicInfo);
      showMessage('success', 'Basic information updated successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update basic information');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfessionalInfo = async () => {
    try {
      setSaving(true);
      await api.updateCandidateProfile({
        ...professionalInfo,
        experience: professionalInfo.experience ? parseInt(professionalInfo.experience) : undefined,
      });
      showMessage('success', 'Professional information updated successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update professional information');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSkills = async () => {
    try {
      setSaving(true);
      await api.updateCandidateProfile({ skills });
      showMessage('success', 'Skills updated successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update skills');
    } finally {
      setSaving(false);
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

  const handleResumeUpload = async (file: File) => {
    try {
      const result = await api.uploadResume(file);
      showMessage('success', 'Resume uploaded successfully!');
      await fetchData();
      return result;
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to upload resume');
      throw error;
    }
  };

  // Fetch experiences and educations
  const fetchExperiences = async () => {
    try {
      const data = await api.getExperiences();
      console.log('Fetched experiences:', data);
      setExperiences(data);
    } catch (error) {
      console.error('Error fetching experiences:', error);
    }
  };

  const fetchEducations = async () => {
    try {
      const data = await api.getEducations();
      setEducations(data);
    } catch (error) {
      console.error('Error fetching educations:', error);
    }
  };

  // Experience handlers
  const handleAddExperience = () => {
    setEditingExperience(null);
    setExperienceForm({
      title: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      description: '',
    });
    setShowExperienceModal(true);
  };

  const handleEditExperience = (exp: any) => {
    setEditingExperience(exp);
    setExperienceForm({
      title: exp.title,
      company: exp.company,
      location: exp.location || '',
      startDate: exp.startDate ? new Date(exp.startDate).toISOString().split('T')[0] : '',
      endDate: exp.endDate ? new Date(exp.endDate).toISOString().split('T')[0] : '',
      isCurrent: exp.isCurrent,
      description: exp.description || '',
    });
    setShowExperienceModal(true);
  };

  const handleSaveExperience = async () => {
    try {
      setSaving(true);
      if (editingExperience) {
        await api.updateExperience(editingExperience.id, experienceForm);
        showMessage('success', 'Experience updated successfully!');
      } else {
        await api.createExperience(experienceForm);
        showMessage('success', 'Experience added successfully!');
      }
      await fetchExperiences();
      await fetchData(); // Refresh profile data including completion percentage
      setShowExperienceModal(false);
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to save experience');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteExperience = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experience?')) return;
    
    try {
      await api.deleteExperience(id);
      showMessage('success', 'Experience deleted successfully!');
      await fetchExperiences();
      await fetchData(); // Refresh profile data including completion percentage
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete experience');
    }
  };

  // Education handlers
  const handleAddEducation = () => {
    setEditingEducation(null);
    setEducationForm({
      degree: '',
      field: '',
      institution: '',
      location: '',
      startYear: new Date().getFullYear(),
      endYear: new Date().getFullYear(),
      isCurrent: false,
      grade: '',
      description: '',
    });
    setShowEducationModal(true);
  };

  const handleEditEducation = (edu: any) => {
    setEditingEducation(edu);
    setEducationForm({
      degree: edu.degree,
      field: edu.field,
      institution: edu.institution,
      location: edu.location || '',
      startYear: edu.startYear,
      endYear: edu.endYear || new Date().getFullYear(),
      isCurrent: edu.isCurrent,
      grade: edu.grade || '',
      description: edu.description || '',
    });
    setShowEducationModal(true);
  };

  const handleSaveEducation = async () => {
    try {
      setSaving(true);
      if (editingEducation) {
        await api.updateEducation(editingEducation.id, educationForm);
        showMessage('success', 'Education updated successfully!');
      } else {
        await api.createEducation(educationForm);
        showMessage('success', 'Education added successfully!');
      }
      await fetchEducations();
      await fetchData(); // Refresh profile data including completion percentage
      setShowEducationModal(false);
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to save education');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEducation = async (id: string) => {
    if (!confirm('Are you sure you want to delete this education entry?')) return;
    
    try {
      await api.deleteEducation(id);
      showMessage('success', 'Education deleted successfully!');
      await fetchEducations();
      await fetchData(); // Refresh profile data including completion percentage
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete education');
    }
  };

  // Certification handlers
  const handleAddCertification = () => {
    setEditingCertification(null);
    setCertificationForm({
      name: '',
      issuingOrg: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: '',
      description: '',
    });
    setShowCertificationModal(true);
  };

  const handleEditCertification = (certification: any) => {
    setEditingCertification(certification);
    setCertificationForm({
      name: certification.name || '',
      issuingOrg: certification.issuingOrg || '',
      issueDate: certification.issueDate ? new Date(certification.issueDate).toISOString().split('T')[0] : '',
      expiryDate: certification.expiryDate ? new Date(certification.expiryDate).toISOString().split('T')[0] : '',
      credentialId: certification.credentialId || '',
      credentialUrl: certification.credentialUrl || '',
      description: certification.description || '',
    });
    setShowCertificationModal(true);
  };

  const handleSaveCertification = async () => {
    try {
      setSaving(true);
      if (editingCertification) {
        await api.updateCertification(editingCertification.id, certificationForm);
        showMessage('success', 'Certification updated successfully!');
      } else {
        await api.createCertification(certificationForm);
        showMessage('success', 'Certification added successfully!');
      }
      await fetchData();
      setShowCertificationModal(false);
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to save certification');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCertification = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certification?')) return;
    
    try {
      await api.deleteCertification(id);
      showMessage('success', 'Certification deleted successfully!');
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete certification');
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // Inline editing handlers
  const handleStartEdit = (field: string, currentValue: string) => {
    setEditingField(field);
    setTempValue(currentValue);
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setTempValue('');
  };

  const handleSaveField = async (field: string) => {
    try {
      setSaving(true);
      if (field.startsWith('basic.')) {
        const fieldName = field.replace('basic.', '');
        await api.updateUser({ [fieldName]: tempValue });
      } else if (field.startsWith('professional.')) {
        const fieldName = field.replace('professional.', '');
        const value = fieldName === 'experience' ? parseInt(tempValue) : tempValue;
        await api.updateCandidateProfile({ [fieldName]: value });
      } else if (field.startsWith('preferences.')) {
        const fieldName = field.replace('preferences.', '');
        // Convert CTC values to numbers
        let value: any = tempValue;
        if (fieldName === 'currentCTC' || fieldName === 'expectedCTC') {
          value = tempValue ? parseFloat(tempValue) : null;
        }
        await api.updateCandidateProfile({ [fieldName]: value });
      }
      showMessage('success', 'Updated successfully!');
      await fetchData();
      setEditingField(null);
      setTempValue('');
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  // Password change handler
  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      showMessage('error', 'Password must be at least 6 characters');
      return;
    }
    try {
      setSaving(true);
      await api.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      showMessage('success', 'Password changed successfully!');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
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

  const getStatusColor = (status: string) => {
    const colors: any = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      REVIEWED: 'bg-blue-100 text-blue-700',
      SHORTLISTED: 'bg-purple-100 text-purple-700',
      INTERVIEW_SCHEDULED: 'bg-indigo-100 text-indigo-700',
      ACCEPTED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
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
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome back, {user.name}! 👋</h1>
            <p className="text-gray-600">Here's what's happening with your job search today.</p>
          </div>

          {/* Profile Completion Alert */}
          {profile && profile.profileCompletion < 100 && (
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl p-6 mb-8 shadow-lg">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    Complete Your Profile ({profile.profileCompletion}%)
                  </h3>
                  <p className="text-gray-700 mb-4">
                    A complete profile increases your chances of getting hired!
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                    <div
                      className="bg-gradient-to-r from-teal-500 to-cyan-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${profile.profileCompletion}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stats Cards */}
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
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Recent Applications</h2>
            {loadingData ? (
              <p className="text-gray-600">Loading applications...</p>
            ) : applications.length === 0 ? (
              <p className="text-gray-600">No applications yet. Start applying to jobs!</p>
            ) : (
              <div className="space-y-4">
                {applications.slice(0, 5).map((app: any) => (
                  <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:border-teal-400 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{app.job?.title}</h3>
                        <p className="text-gray-600">{app.job?.company?.name}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-sm text-gray-500">
                            Applied {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                          {app.job?.expiresAt && (
                            <p className="text-sm text-orange-600 flex items-center gap-1">
                              <FiCalendar className="text-xs" />
                              Expires: {new Date(app.job.expiresAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>
                  </div>
                ))}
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
                    <div className="mt-2 flex items-center gap-3 text-sm text-gray-500">
                      <span>{job.location}</span>
                      {job.deadline && (
                        <span className="text-orange-600">⏰ Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-gray-500">{job.salary}</span>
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
        </>
      )}

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">My Applications</h1>
          {loadingData ? (
            <p className="text-gray-600">Loading applications...</p>
          ) : applications.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
              <FiFileText className="text-6xl text-gray-300 mx-auto mb-4" />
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
                <div key={app.id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{app.job?.title}</h3>
                      <p className="text-gray-600">{app.job?.company?.name}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <p className="text-sm text-gray-500">
                          Applied on {new Date(app.appliedAt).toLocaleDateString()}
                        </p>
                        {app.job?.deadline && (
                          <p className="text-sm text-orange-600 flex items-center gap-1">
                            <FiCalendar className="text-xs" />
                            Deadline: {new Date(app.job.deadline).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  {app.coverLetter && (
                    <div className="mt-4">
                      <p className="text-sm font-semibold text-slate-900 mb-1">Cover Letter:</p>
                      <p className="text-sm text-gray-700">{app.coverLetter}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Saved Jobs Tab */}
      {activeTab === 'saved' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Saved Jobs</h1>
          {loadingData ? (
            <p className="text-gray-600">Loading saved jobs...</p>
          ) : savedJobs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-slate-200">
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {savedJobs.map((savedJob: any) => (
                <SavedJobCard
                  key={savedJob.id}
                  savedJob={savedJob}
                  onUnsave={handleUnsaveJob}
                  onApply={handleApplyToJob}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">My Profile</h1>
          
          {/* Basic Information */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-4">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Basic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left side - Inline editable fields */}
              <div className="md:col-span-2 space-y-4">
                {/* Full Name - Inline Edit */}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Full Name</label>
                    {editingField === 'basic.name' ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={tempValue}
                          onChange={(e) => setTempValue(e.target.value)}
                          className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveField('basic.name')}
                          disabled={saving || !tempValue}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Save"
                        >
                          <FiCheck size={20} />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Cancel"
                        >
                          <FiX size={20} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-base text-slate-900">{basicInfo.name || 'Not set'}</p>
                        <button
                          onClick={() => handleStartEdit('basic.name', basicInfo.name)}
                          className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <FiEdit size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Email - Read Only */}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Email</label>
                    <p className="text-base text-slate-900">{basicInfo.email}</p>
                    <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                  </div>
                </div>

                {/* Phone - Inline Edit */}
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Phone</label>
                    {editingField === 'basic.phone' ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="tel"
                          value={tempValue}
                          onChange={(e) => setTempValue(e.target.value)}
                          className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveField('basic.phone')}
                          disabled={saving}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                          title="Save"
                        >
                          <FiCheck size={20} />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Cancel"
                        >
                          <FiX size={20} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-base text-slate-900">{basicInfo.phone || 'Not set'}</p>
                        <button
                          onClick={() => handleStartEdit('basic.phone', basicInfo.phone)}
                          className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <FiEdit size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right side - Profile Picture */}
              <div className="flex flex-col items-center justify-start">
                <label className="block text-sm font-semibold text-slate-900 mb-3">Profile Picture</label>
                <ImageUpload
                  currentImage={basicInfo.avatar}
                  onUpload={async (file) => {
                    const result = await api.uploadAvatar(file);
                    setBasicInfo({ ...basicInfo, avatar: result.url });
                    showMessage('success', 'Avatar uploaded successfully!');
                  }}
                  type="avatar"
                />
              </div>
            </div>
          </div>

          {/* Job Preferences Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 mb-4">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Job Preferences</h2>
            <p className="text-sm text-gray-600 mb-4">Help employers find you by providing your job preferences</p>
            
            <div className="space-y-0">
              {/* Current Location */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Current Location</label>
                  {editingField === 'preferences.currentLocation' ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tempValue}
                        onChange={(e) => setTempValue(e.target.value)}
                        className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        placeholder="e.g. Bangalore"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveField('preferences.currentLocation')}
                        disabled={saving}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Save"
                      >
                        <FiCheck size={20} />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Cancel"
                      >
                        <FiX size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.currentLocation || 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.currentLocation', profile?.candidate?.currentLocation)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Preferred Location */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Preferred Location</label>
                  {editingField === 'preferences.preferredLocation' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. Bangalore, Mumbai, Remote"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveField('preferences.preferredLocation')}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FiCheck size={20} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.preferredLocation || 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.preferredLocation', profile?.candidate?.preferredLocation)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Current CTC */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Current CTC (LPA)</label>
                  {editingField === 'preferences.currentCTC' ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={tempValue}
                        onChange={(e) => setTempValue(e.target.value)}
                        className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                        placeholder="e.g. 8"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveField('preferences.currentCTC')}
                        disabled={saving}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Save"
                      >
                        <FiCheck size={20} />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Cancel"
                      >
                        <FiX size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.currentCTC ? `₹${profile.candidate.currentCTC} LPA` : 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.currentCTC', profile?.candidate?.currentCTC)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Expected CTC */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Expected CTC (LPA)</label>
                {editingField === 'preferences.expectedCTC' ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500"
                      placeholder="e.g. 12"
                      autoFocus
                    />
                    <button
                      onClick={() => handleSaveField('preferences.expectedCTC')}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FiCheck size={20} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.expectedCTC ? `₹${profile.candidate.expectedCTC} LPA` : 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.expectedCTC', profile?.candidate?.expectedCTC)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Notice Period */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Notice Period</label>
                {editingField === 'preferences.noticePeriod' ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500"
                      autoFocus
                    >
                      <option value="">Select</option>
                      <option value="immediate">Immediate</option>
                      <option value="15days">15 days</option>
                      <option value="30days">30 days</option>
                      <option value="60days">60 days</option>
                      <option value="90days">90 days</option>
                    </select>
                    <button
                      onClick={() => handleSaveField('preferences.noticePeriod')}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FiCheck size={20} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.noticePeriod || 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.noticePeriod', profile?.candidate?.noticePeriod)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Employment Status */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Employment Status</label>
                {editingField === 'preferences.employmentStatus' ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500"
                      autoFocus
                    >
                      <option value="">Select</option>
                      <option value="employed">Currently Employed</option>
                      <option value="unemployed">Unemployed</option>
                      <option value="serving_notice">Serving Notice</option>
                    </select>
                    <button
                      onClick={() => handleSaveField('preferences.employmentStatus')}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FiCheck size={20} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.employmentStatus || 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.employmentStatus', profile?.candidate?.employmentStatus)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Preferred Work Mode */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Preferred Work Mode</label>
                {editingField === 'preferences.workMode' ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500"
                      autoFocus
                    >
                      <option value="">Select</option>
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="onsite">On-site</option>
                    </select>
                    <button
                      onClick={() => handleSaveField('preferences.workMode')}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FiCheck size={20} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.workMode || 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.workMode', profile?.candidate?.workMode)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Willing to Relocate */}
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Willing to Relocate</label>
                {editingField === 'preferences.willingToRelocate' ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={tempValue}
                      onChange={(e) => setTempValue(e.target.value)}
                      className="flex-1 px-3 py-2 border border-teal-500 rounded-lg focus:ring-2 focus:ring-teal-500"
                      autoFocus
                    >
                      <option value="">Select</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                    <button
                      onClick={() => handleSaveField('preferences.willingToRelocate')}
                      disabled={saving}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <FiCheck size={20} />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <FiX size={20} />
                    </button>
                  </div>
                ) : (
                    <div className="flex items-center justify-between">
                      <p className="text-base text-slate-900">{profile?.candidate?.willingToRelocate || 'Not set'}</p>
                      <button
                        onClick={() => handleStartEdit('preferences.willingToRelocate', profile?.candidate?.willingToRelocate)}
                        className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Employment/Experience Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Employment</h2>
              <button
                onClick={handleAddExperience}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                + Add employment
              </button>
            </div>

            {experiences.length === 0 ? (
              <div className="py-8">
                <p className="text-gray-500 mb-4">Your employment details help recruiters know your experience</p>
              </div>
            ) : (
              <div className="space-y-6">
                {experiences.map((exp, index) => (
                  <div key={exp.id} className={index !== 0 ? 'pt-6 border-t border-gray-200' : ''}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <h3 className="text-base font-semibold text-slate-900">{exp.title}</h3>
                          <button
                            onClick={() => handleEditExperience(exp)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                        </div>
                        <p className="text-sm text-gray-700 mt-1">{exp.company}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}-
                          {exp.isCurrent ? 'Present' : new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          {exp.location && ` | ${exp.location}`}
                        </p>
                        {exp.description && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">{exp.description}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteExperience(exp.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors ml-4"
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Education</h2>
              <button
                onClick={handleAddEducation}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                + Add education
              </button>
            </div>

            {educations.length === 0 ? (
              <div className="py-8">
                <p className="text-gray-500 mb-6">Tell recruiters about your education</p>
                <div className="space-y-3">
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add doctorate/PhD
                  </button>
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add masters/post-graduation
                  </button>
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add graduation/diploma
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {educations.map((edu, index) => (
                  <div key={edu.id} className={index !== 0 ? 'pt-6 border-t border-gray-200' : ''}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <h3 className="text-base font-semibold text-slate-900">{edu.degree} {edu.field}</h3>
                          <button
                            onClick={() => handleEditEducation(edu)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                        </div>
                        <p className="text-sm text-gray-700 mt-1">{edu.institution}{edu.location && `, ${edu.location}`}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {edu.startYear}-{edu.isCurrent ? 'Present' : edu.endYear}
                          {!edu.isCurrent && edu.endYear && ` | ${edu.isCurrent ? 'Pursuing' : 'Full Time'}`}
                        </p>
                        {edu.grade && (
                          <p className="text-sm text-gray-600 mt-1">
                            Grade: {edu.grade}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteEducation(edu.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors ml-4"
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
                
                <div className="pt-6 border-t border-gray-200 space-y-3">
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add doctorate/PhD
                  </button>
                  <button
                    onClick={handleAddEducation}
                    className="block text-blue-600 hover:text-blue-700 font-medium text-sm"
                  >
                    + Add masters/post-graduation
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Certifications Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-900">Certifications</h2>
              <button
                onClick={handleAddCertification}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                + Add certification
              </button>
            </div>

            {certifications.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-6">Showcase your professional certifications</p>
                <button
                  onClick={handleAddCertification}
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                  + Add certification
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {certifications.map((cert: any) => (
                  <div key={cert.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-start gap-2">
                          <h3 className="text-base font-semibold text-slate-900">{cert.name}</h3>
                          <button
                            onClick={() => handleEditCertification(cert)}
                            className="text-gray-400 hover:text-blue-600 transition-colors"
                            title="Edit"
                          >
                            <FiEdit size={16} />
                          </button>
                        </div>
                        <p className="text-gray-600 text-sm">{cert.issuingOrg}</p>
                        <p className="text-gray-500 text-sm mt-1">
                          Issued {new Date(cert.issueDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          {cert.expiryDate && ` • Expires ${new Date(cert.expiryDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`}
                        </p>
                        {cert.credentialId && (
                          <p className="text-gray-500 text-sm mt-1">
                            Credential ID: {cert.credentialId}
                          </p>
                        )}
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal-600 hover:text-teal-700 text-sm mt-2 inline-flex items-center gap-1"
                          >
                            🔗 View Certificate
                          </a>
                        )}
                        {cert.description && (
                          <p className="text-gray-600 text-sm mt-2">{cert.description}</p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDeleteCertification(cert.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors ml-4"
                        title="Delete"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Skills */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Skills & Expertise</h2>
              <button
                onClick={handleSaveSkills}
                disabled={saving || skills.length < 3}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
              >
                <FiSave />
                {saving ? 'Saving...' : 'Save Skills'}
              </button>
            </div>
            <SkillsInput skills={skills} onChange={setSkills} />
            <p className="text-sm text-gray-500 mt-3">Add at least 3 skills and click "Save Skills" to update</p>
          </div>

          {/* Resume */}
          <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 mb-4">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Resume</h2>
            <ResumeUpload
              currentResume={profile?.candidate?.resume}
              onUpload={handleResumeUpload}
            />
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Account Settings</h1>
          
          {/* Change Password Section */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-200 mb-6">
            <div className="flex items-center gap-3 mb-6">
              <FiLock className="text-2xl text-teal-600" />
              <h2 className="text-2xl font-bold text-slate-900">Change Password</h2>
            </div>
            <p className="text-gray-600 mb-6">Update your password to keep your account secure.</p>
            
            <div className="max-w-md space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Current Password</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">New Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Enter new password (min 6 characters)"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Confirm new password"
                />
              </div>

              <button
                onClick={handleChangePassword}
                disabled={saving || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FiLock />
                {saving ? 'Changing Password...' : 'Change Password'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Experience Modal */}
      {showExperienceModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingExperience ? 'Edit Experience' : 'Add Experience'}
                </h2>
                <button
                  onClick={() => setShowExperienceModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={experienceForm.title}
                    onChange={(e) => setExperienceForm({ ...experienceForm, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Senior Software Engineer"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={experienceForm.company}
                    onChange={(e) => setExperienceForm({ ...experienceForm, company: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Google"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={experienceForm.location}
                    onChange={(e) => setExperienceForm({ ...experienceForm, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Bangalore, India"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={experienceForm.startDate}
                      onChange={(e) => setExperienceForm({ ...experienceForm, startDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date {!experienceForm.isCurrent && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="date"
                      value={experienceForm.endDate}
                      onChange={(e) => setExperienceForm({ ...experienceForm, endDate: e.target.value })}
                      disabled={experienceForm.isCurrent}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isCurrent"
                    checked={experienceForm.isCurrent}
                    onChange={(e) => setExperienceForm({ ...experienceForm, isCurrent: e.target.checked, endDate: e.target.checked ? '' : experienceForm.endDate })}
                    className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  />
                  <label htmlFor="isCurrent" className="ml-2 text-sm text-gray-700">
                    I currently work here
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={experienceForm.description}
                    onChange={(e) => setExperienceForm({ ...experienceForm, description: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="Describe your responsibilities and achievements..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowExperienceModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveExperience}
                  disabled={saving || !experienceForm.title || !experienceForm.company || !experienceForm.startDate || (!experienceForm.isCurrent && !experienceForm.endDate)}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Experience'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Education Modal */}
      {showEducationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingEducation ? 'Edit Education' : 'Add Education'}
                </h2>
                <button
                  onClick={() => setShowEducationModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Degree <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={educationForm.degree}
                    onChange={(e) => setEducationForm({ ...educationForm, degree: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Bachelor of Technology, High School"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Field of Study <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={educationForm.field}
                    onChange={(e) => setEducationForm({ ...educationForm, field: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Computer Science, General"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={educationForm.institution}
                    onChange={(e) => setEducationForm({ ...educationForm, institution: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., IIT Delhi, ABC High School"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    value={educationForm.location}
                    onChange={(e) => setEducationForm({ ...educationForm, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Delhi, India"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Year <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1950"
                      max="2100"
                      value={educationForm.startYear}
                      onChange={(e) => setEducationForm({ ...educationForm, startYear: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Year {!educationForm.isCurrent && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      type="number"
                      min="1950"
                      max="2100"
                      value={educationForm.endYear}
                      onChange={(e) => setEducationForm({ ...educationForm, endYear: parseInt(e.target.value) })}
                      disabled={educationForm.isCurrent}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isCurrentEdu"
                    checked={educationForm.isCurrent}
                    onChange={(e) => setEducationForm({ ...educationForm, isCurrent: e.target.checked })}
                    className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                  />
                  <label htmlFor="isCurrentEdu" className="ml-2 text-sm text-gray-700">
                    I currently study here
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grade/CGPA
                  </label>
                  <input
                    type="text"
                    value={educationForm.grade}
                    onChange={(e) => setEducationForm({ ...educationForm, grade: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., 8.5 CGPA, First Class"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={educationForm.description}
                    onChange={(e) => setEducationForm({ ...educationForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="Additional details, achievements, etc..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowEducationModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEducation}
                  disabled={saving || !educationForm.degree || !educationForm.field || !educationForm.institution}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Education'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Certification Modal */}
      {showCertificationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingCertification ? 'Edit Certification' : 'Add Certification'}
                </h2>
                <button
                  onClick={() => setShowCertificationModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Certification Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={certificationForm.name}
                    onChange={(e) => setCertificationForm({ ...certificationForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., AWS Certified Solutions Architect"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Issuing Organization <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={certificationForm.issuingOrg}
                    onChange={(e) => setCertificationForm({ ...certificationForm, issuingOrg: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., Amazon Web Services"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">
                      Issue Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={certificationForm.issueDate}
                      onChange={(e) => setCertificationForm({ ...certificationForm, issueDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">
                      Expiry Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={certificationForm.expiryDate}
                      onChange={(e) => setCertificationForm({ ...certificationForm, expiryDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Credential ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={certificationForm.credentialId}
                    onChange={(e) => setCertificationForm({ ...certificationForm, credentialId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g., ABC123XYZ"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Credential URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={certificationForm.credentialUrl}
                    onChange={(e) => setCertificationForm({ ...certificationForm, credentialUrl: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="https://www.credential-verification-link.com"
                  />
                  <p className="text-xs text-gray-500 mt-1">Add a link where recruiters can verify your certificate</p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={certificationForm.description}
                    onChange={(e) => setCertificationForm({ ...certificationForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                    placeholder="Additional details about the certification..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowCertificationModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCertification}
                  disabled={saving || !certificationForm.name || !certificationForm.issuingOrg || !certificationForm.issueDate}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Certification'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-6">Messages</h1>
          
          {/* Messaging Info */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="text-blue-600 mt-0.5">ℹ️</div>
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">Your Messages</h3>
                <p className="text-sm text-blue-800">
                  Connect with HRs about job opportunities. You can message HRs freely about any job posting.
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
                    <p className="text-sm text-gray-500 mt-2">Message an HR from a job page to start</p>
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
