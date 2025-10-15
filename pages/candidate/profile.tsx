import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';
import { ProfileCompletionBar } from '../../components/candidate/ProfileCompletionBar';
import { SkillsInput } from '../../components/candidate/SkillsInput';
import { ResumeUpload } from '../../components/candidate/ResumeUpload';
import { SavedJobCard } from '../../components/candidate/SavedJobCard';
import ImageUpload from '../../components/ImageUpload';
import { 
  FiUser, 
  FiBriefcase, 
  FiCode, 
  FiFileText, 
  FiHeart, 
  FiLogOut,
  FiSave,
  FiArrowLeft,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiX,
  FiCalendar,
  FiMapPin,
  FiAward
} from 'react-icons/fi';

type TabType = 'basic' | 'professional' | 'skills' | 'resume' | 'experience' | 'education' | 'saved';

export default function CandidateProfile() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('basic');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Profile data
  const [profile, setProfile] = useState<any>(null);
  const [profileCompletion, setProfileCompletion] = useState(0);

  // Form data
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    email: '',
    phone: '',
    avatar: '',
  });

  const [professionalInfo, setProfessionalInfo] = useState({
    currentRole: '',
    currentCompany: '',
    experience: 0,
    expectedSalary: '',
    noticePeriod: '',
    education: '',
    location: '',
  });

  const [skills, setSkills] = useState<string[]>([]);
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  
  // Experience and Education data
  const [experiences, setExperiences] = useState<any[]>([]);
  const [educations, setEducations] = useState<any[]>([]);
  
  // Modal states
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [editingExperience, setEditingExperience] = useState<any>(null);
  const [editingEducation, setEditingEducation] = useState<any>(null);
  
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

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'CANDIDATE') {
      router.push('/');
    } else if (user) {
      // Check for tab query parameter
      const tabParam = router.query.tab as TabType;
      if (tabParam && ['basic', 'professional', 'skills', 'resume', 'experience', 'education', 'saved'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
      
      fetchProfile();
      if (activeTab === 'saved') {
        fetchSavedJobs();
      }
      if (activeTab === 'experience') {
        fetchExperiences();
      }
      if (activeTab === 'education') {
        fetchEducations();
      }
    }
  }, [user, authLoading, activeTab, router.query.tab]);

  const fetchProfile = async () => {
    try {
      const data = await api.getCandidateProfile();
      console.log('=== FETCH PROFILE ===');
      console.log('Full profile data:', data);
      console.log('Avatar from data.avatar:', data.avatar);
      console.log('Avatar type:', typeof data.avatar);
      
      setProfile(data);
      setProfileCompletion(data.profileCompletion || 0);

      // Populate form fields - avatar is at top level of user object
      const avatarUrl = data.avatar || '';
      console.log('Final avatar URL to be used:', avatarUrl);
      console.log('Avatar URL length:', avatarUrl.length);
      console.log('===================');
      
      setBasicInfo({
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        avatar: avatarUrl,
      });

      if (data.candidate) {
        setProfessionalInfo({
          currentRole: data.candidate.currentRole || '',
          currentCompany: data.candidate.currentCompany || '',
          experience: data.candidate.experience || 0,
          expectedSalary: data.candidate.expectedSalary || '',
          noticePeriod: data.candidate.noticePeriod || '',
          education: data.candidate.education || '',
          location: data.candidate.location || '',
        });
        setSkills(data.candidate.skills || []);
      }
    } catch (error: any) {
      console.error('Error fetching profile:', error);
      showMessage('error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const data = await api.getSavedJobs();
      setSavedJobs(data);
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  };

  const fetchExperiences = async () => {
    try {
      const data = await api.getExperiences();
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

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleSaveBasicInfo = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      await api.updateUser({
        name: basicInfo.name,
        phone: basicInfo.phone,
        avatar: basicInfo.avatar,
      });
      showMessage('success', 'Basic information updated successfully!');
      await fetchProfile();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update basic information');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfessionalInfo = async () => {
    setSaving(true);
    try {
      await api.updateCandidateProfile(professionalInfo);
      showMessage('success', 'Professional details updated successfully!');
      await fetchProfile();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update professional details');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSkills = async () => {
    setSaving(true);
    try {
      await api.updateCandidateProfile({ skills });
      showMessage('success', 'Skills updated successfully!');
      await fetchProfile();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to update skills');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (file: File) => {
    try {
      await api.uploadResume(file);
      showMessage('success', 'Resume uploaded successfully!');
      await fetchProfile();
    } catch (error: any) {
      throw error;
    }
  };

  const handleUnsaveJob = async (savedJobId: string) => {
    try {
      await api.unsaveJob(savedJobId);
      showMessage('success', 'Job removed from saved list');
      fetchSavedJobs();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to unsave job');
    }
  };

  const handleApplyToJob = (jobId: string) => {
    router.push(`/jobs/${jobId}`);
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
      setShowExperienceModal(false);
      await fetchExperiences();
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
      setShowEducationModal(false);
      await fetchEducations();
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
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to delete education');
    }
  };

  const tabs = [
    { id: 'basic' as TabType, label: 'Basic Info', icon: FiUser },
    { id: 'professional' as TabType, label: 'Professional', icon: FiBriefcase },
    { id: 'experience' as TabType, label: 'Experience', icon: FiBriefcase },
    { id: 'education' as TabType, label: 'Education', icon: FiAward },
    { id: 'skills' as TabType, label: 'Skills', icon: FiCode },
    { id: 'resume' as TabType, label: 'Resume', icon: FiFileText },
    { id: 'saved' as TabType, label: 'Saved Jobs', icon: FiHeart },
  ];

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100">
      {/* Header */}
      <header className="bg-slate-900 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/candidate/dashboard')}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <FiArrowLeft className="text-xl text-white" />
              </button>
              <h1 className="text-2xl font-bold text-white">My Profile</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-300">Welcome, {user?.name}!</span>
              <button
                onClick={logout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                <FiLogOut />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Profile Completion */}
        <div className="mb-8">
          <ProfileCompletionBar percentage={profileCompletion} />
        </div>

        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200 bg-gray-50">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'text-teal-600 border-b-2 border-teal-600 bg-white'
                        : 'text-gray-600 hover:text-teal-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {/* Basic Info Tab */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Basic Information</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={basicInfo.name}
                      onChange={(e) => setBasicInfo({ ...basicInfo, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="John Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={basicInfo.email}
                      disabled
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={basicInfo.phone}
                      onChange={(e) => setBasicInfo({ ...basicInfo, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="+91 9876543210"
                    />
                  </div>

                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">
                    Profile Picture
                  </label>
                  <ImageUpload
                    currentImage={basicInfo.avatar}
                    onUpload={async (file) => {
                      try {
                        console.log('Starting upload...');
                        const result = await api.uploadAvatar(file);
                        console.log('Upload result:', result);
                        const newAvatar = result.url;
                        
                        console.log('Saving to database...');
                        // Immediately save to database
                        const updateResult = await api.updateUser({ avatar: newAvatar });
                        console.log('Update result:', updateResult);
                        
                        // Update local state AFTER saving to ensure it persists
                        setBasicInfo(prev => {
                          console.log('Updating local state with avatar:', newAvatar);
                          return { ...prev, avatar: newAvatar };
                        });
                        
                        showMessage('success', 'Profile picture uploaded and saved successfully!');
                        
                        // Don't refresh profile - it causes the image to disappear
                        // setTimeout(() => fetchProfile(), 500);
                      } catch (error: any) {
                        console.error('Upload error:', error);
                        showMessage('error', error.message || 'Failed to upload image');
                        throw error;
                      }
                    }}
                    type="avatar"
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleSaveBasicInfo}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    <FiSave />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}

            {/* Professional Details Tab */}
            {activeTab === 'professional' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Professional Details</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Role <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={professionalInfo.currentRole}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, currentRole: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="Software Engineer"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Company
                    </label>
                    <input
                      type="text"
                      value={professionalInfo.currentCompany}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, currentCompany: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="Tech Corp"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Experience (Years) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={professionalInfo.experience}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, experience: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={professionalInfo.location}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, location: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="Bangalore, India"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expected CTC <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={professionalInfo.expectedSalary}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, expectedSalary: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="10-15 LPA"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notice Period <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={professionalInfo.noticePeriod}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, noticePeriod: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    >
                      <option value="">Select notice period</option>
                      <option value="Immediate">Immediate</option>
                      <option value="15 days">15 days</option>
                      <option value="1 month">1 month</option>
                      <option value="2 months">2 months</option>
                      <option value="3 months">3 months</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Education <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={professionalInfo.education}
                      onChange={(e) => setProfessionalInfo({ ...professionalInfo, education: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="B.Tech in Computer Science from XYZ University"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleSaveProfessionalInfo}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    <FiSave />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            )}

            {/* Skills Tab */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Skills & Expertise</h2>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-blue-700">
                    💡 Add at least 3 skills to complete this section. Type and press Enter or click Add.
                  </p>
                </div>

                <SkillsInput skills={skills} onChange={setSkills} />

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleSaveSkills}
                    disabled={saving || skills.length < 3}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    <FiSave />
                    {saving ? 'Saving...' : 'Save Skills'}
                  </button>
                </div>
              </div>
            )}

            {/* Resume Tab */}
            {activeTab === 'resume' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Resume</h2>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-yellow-700">
                    📄 Upload your resume in PDF or DOCX format (max 5MB)
                  </p>
                </div>

                <ResumeUpload
                  currentResume={profile?.candidate?.resume}
                  onUpload={handleResumeUpload}
                />
              </div>
            )}

            {/* Experience Tab */}
            {activeTab === 'experience' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Employment</h2>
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
              </div>
            )}

            {/* Education Tab */}
            {activeTab === 'education' && (
              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Education</h2>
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
              </div>
            )}

            {/* Saved Jobs Tab */}
            {activeTab === 'saved' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Saved Jobs</h2>
                
                {savedJobs.length === 0 ? (
                  <div className="text-center py-12">
                    <FiHeart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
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
                    {savedJobs.map((savedJob) => (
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
          </div>
        </div>
      </div>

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
    </div>
  );
}
