import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiMapPin, FiBriefcase, FiClock, FiHeart, FiShare2, FiArrowLeft, FiCheckCircle, FiUsers, FiCalendar, FiX, FiHome, FiMessageSquare, FiSend } from 'react-icons/fi';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface Job {
  id: string;
  title: string;
  description: string;
  location: string;
  salary: string;
  experience: string;
  type: string;
  skills: string[];
  benefits: string[];
  status: string;
  createdAt: string;
  company: {
    id: string;
    name: string;
    description?: string;
    logo?: string;
    website?: string;
    location?: string;
  };
}

export default function JobDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [candidateProfile, setCandidateProfile] = useState<any>(null);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resumeUrl: '',
  });
  const [uploadingResume, setUploadingResume] = useState(false);
  const [alternateResumeFile, setAlternateResumeFile] = useState<File | null>(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageData, setMessageData] = useState({
    subject: '',
    content: '',
  });
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    if (id) {
      fetchJobDetails();
      if (user && user.role === 'CANDIDATE') {
        checkIfSaved();
        fetchCandidateProfile();
      }
    }
  }, [id, user]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getJob(id as string);
      setJob(data);
    } catch (error) {
      console.error('Error fetching job details:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkIfSaved = async () => {
    try {
      const result = await api.checkIfJobSaved(id as string);
      setIsSaved(result.isSaved);
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  const fetchCandidateProfile = async () => {
    try {
      const profile = await api.getCandidateProfile();
      setCandidateProfile(profile);
      // Pre-fill resume URL from profile
      if (profile.candidate?.resume) {
        setApplicationData(prev => ({
          ...prev,
          resumeUrl: profile.candidate.resume,
        }));
      }
    } catch (error) {
      console.error('Error fetching candidate profile:', error);
    }
  };

  const handleSaveToggle = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (user.role !== 'CANDIDATE') {
      alert('Only candidates can save jobs');
      return;
    }

    try {
      if (isSaved) {
        const savedJobs = await api.getSavedJobs();
        const savedJob = savedJobs.find((saved: any) => saved.job.id === id);
        if (savedJob) {
          await api.unsaveJob(savedJob.id);
          setIsSaved(false);
        }
      } else {
        await api.saveJob(id as string);
        setIsSaved(true);
      }
    } catch (error: any) {
      console.error('Error toggling save:', error);
      alert(error.message || 'Failed to save/unsave job');
    }
  };

  const handleAlternateResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a PDF or Word document');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    try {
      setUploadingResume(true);
      const response = await api.uploadResume(file);
      setApplicationData({ ...applicationData, resumeUrl: response.url });
      setAlternateResumeFile(file);
      alert('Resume uploaded successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to upload resume');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    // Check if resume exists in profile or application data
    const hasResume = candidateProfile?.candidate?.resume || applicationData.resumeUrl;
    
    if (!hasResume) {
      alert('Please upload your resume in your profile before applying');
      router.push('/candidate/dashboard-unified?tab=profile');
      return;
    }

    try {
      setApplying(true);
      await api.applyToJob({
        jobId: id,
        coverLetter: applicationData.coverLetter,
        // Only send resumeUrl if it's different from profile
        resumeUrl: applicationData.resumeUrl !== candidateProfile?.candidate?.resume 
          ? applicationData.resumeUrl 
          : undefined,
      });
      alert('Application submitted successfully!');
      setShowApplicationModal(false);
      setApplicationData({ 
        coverLetter: '', 
        resumeUrl: candidateProfile?.candidate?.resume || '' 
      });
      setAlternateResumeFile(null);
    } catch (error: any) {
      alert(error.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const handleSendMessage = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    if (!messageData.content.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      setSendingMessage(true);
      
      // Get the receiver ID - prioritize HR who posted, then company admin
      const jobData = job as any;
      let receiverId = null;
      
      // First try to get HR who posted the job
      if (jobData.postedByHr?.user?.id) {
        receiverId = jobData.postedByHr.user.id;
      } 
      // Then try career advisor who posted
      else if (jobData.postedByAdvisor?.user?.id) {
        receiverId = jobData.postedByAdvisor.user.id;
      }
      // Finally, get company's user ID
      else if (jobData.company?.userId) {
        receiverId = jobData.company.userId;
      }

      if (!receiverId) {
        alert('Unable to find HR contact for this job. Please try again later.');
        return;
      }

      console.log('Sending message to:', receiverId);
      
      await api.sendMessage({
        receiverId,
        subject: messageData.subject || `Inquiry about ${job?.title}`,
        content: messageData.content,
        jobId: id as string,
      });
      
      alert('Message sent successfully! The HR will respond to you soon.');
      setShowMessageModal(false);
      setMessageData({ subject: '', content: '' });
    } catch (error: any) {
      console.error('Error sending message:', error);
      alert(error.message || 'Failed to send message');
    } finally {
      setSendingMessage(false);
    }
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInHours = Math.floor((now.getTime() - posted.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return `${Math.floor(diffInDays / 7)} weeks ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Job not found</h2>
          <Link href="/jobs">
            <button className="text-teal-600 hover:underline">← Back to jobs</button>
          </Link>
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
              <h1 className="text-3xl font-bold text-white">JobSootra</h1>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            {user && user.role === 'CANDIDATE' && (
              <Link href="/candidate/dashboard-unified">
                <button className="flex items-center gap-2 px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors">
                  <FiHome />
                  Dashboard
                </button>
              </Link>
            )}
            <Link href="/jobs">
              <button className="flex items-center gap-2 text-gray-300 hover:text-teal-400 transition-colors">
                <FiArrowLeft />
                Back to Jobs
              </button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header Card */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
              <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold text-slate-900 mb-3">{job.title}</h1>
                  <Link href={`/companies/${job.company.id}`}>
                    <p className="text-xl text-gray-600 font-medium hover:text-teal-600 cursor-pointer transition-colors">
                      {job.company.name}
                    </p>
                  </Link>
                </div>
                <div className="flex gap-2">
                  {user && user.role === 'CANDIDATE' && (
                    <button 
                      onClick={handleSaveToggle}
                      className="p-3 bg-slate-100 hover:bg-teal-50 rounded-full transition-colors"
                      title={isSaved ? 'Unsave job' : 'Save job'}
                    >
                      <FiHeart className={`text-xl ${
                        isSaved 
                          ? 'text-red-500 fill-current' 
                          : 'text-gray-600 hover:text-teal-600'
                      } transition-colors`} />
                    </button>
                  )}
                  <button className="p-3 bg-slate-100 hover:bg-teal-50 rounded-full transition-colors">
                    <FiShare2 className="text-xl text-gray-600 hover:text-teal-600" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                    <FiMapPin className="text-slate-700 text-xl" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="font-semibold text-slate-900">{job.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-teal-50 rounded-xl flex items-center justify-center">
                    <span className="text-teal-600 text-xl font-bold">₹</span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Salary</p>
                    <p className="font-semibold text-slate-900">{job.salary} {!job.salary.includes('LPA') && !job.salary.includes('lpa') && 'LPA'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-cyan-50 rounded-xl flex items-center justify-center">
                    <FiBriefcase className="text-cyan-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Experience</p>
                    <p className="font-semibold text-slate-900">{job.experience} {!job.experience.toLowerCase().includes('year') && 'Years'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                    <FiClock className="text-green-600 text-xl" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Posted</p>
                    <p className="font-semibold text-slate-900">{getTimeAgo(job.createdAt)}</p>
                  </div>
                </div>
                {(job as any).deadline && (
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
                      <FiCalendar className="text-orange-600 text-xl" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Application Deadline</p>
                      <p className="font-semibold text-orange-600">{new Date((job as any).deadline).toLocaleDateString()}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <span className="px-4 py-2 bg-slate-100 text-slate-700 rounded-full text-sm font-medium">
                  {job.type}
                </span>
                <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  {job.status}
                </span>
              </div>
            </div>

            {/* Job Description */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Job Description</h2>
              <div className="prose prose-slate max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">{job.description}</p>
              </div>
            </div>

            {/* Required Skills */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Required Skills</h2>
              <div className="flex flex-wrap gap-3">
                {job.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-4 py-2 bg-teal-50 text-teal-700 rounded-full font-medium border border-teal-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Benefits */}
            {job.benefits && job.benefits.length > 0 && (
              <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
                <h2 className="text-2xl font-bold text-slate-900 mb-4">Benefits & Perks</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {job.benefits.map((benefit, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <FiCheckCircle className="text-teal-600 text-xl flex-shrink-0" />
                      <span className="text-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Apply Card - Only show for candidates or non-logged in users */}
            {(!user || user.role === 'CANDIDATE') && (
              <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200 sticky top-24">
                <button
                  onClick={() => setShowApplicationModal(true)}
                  className="w-full py-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-2xl hover:shadow-xl transform hover:scale-105 transition-all font-bold text-lg mb-3"
                >
                  Apply Now
                </button>
                {user && user.role === 'CANDIDATE' && (
                  <button
                    onClick={() => {
                      setMessageData({
                        subject: `Question about ${job?.title}`,
                        content: '',
                      });
                      setShowMessageModal(true);
                    }}
                    className="w-full py-3 bg-white border-2 border-teal-500 text-teal-600 rounded-2xl hover:bg-teal-50 transition-all font-semibold flex items-center justify-center gap-2 mb-4"
                  >
                    <FiMessageSquare />
                    Message HR
                  </button>
                )}
                <p className="text-sm text-gray-600 text-center">
                  Join hundreds of applicants for this role
                </p>
              </div>
            )}
            
            {/* Company/HR View */}
            {user && (user.role === 'COMPANY_ADMIN' || user.role === 'HR') && (
              <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200 sticky top-24">
                <div className="text-center">
                  <p className="text-gray-600 mb-4">Job Management</p>
                  <Link href="/company/applications">
                    <button className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl hover:shadow-lg transition-all font-semibold mb-3">
                      View Applications
                    </button>
                  </Link>
                  <p className="text-sm text-gray-500">
                    {(job as any)._count?.applications || 0} applications received
                  </p>
                </div>
              </div>
            )}

            {/* Company Info */}
            <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4">About Company</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900 mb-1">{job.company.name}</h4>
                  <p className="text-gray-600 text-sm">{job.company.description || 'No description available'}</p>
                </div>
                {job.company.location && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiMapPin className="text-teal-600" />
                    <span className="text-sm">{job.company.location}</span>
                  </div>
                )}
                {job.company.website && (
                  <a
                    href={job.company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal-600 hover:underline text-sm"
                  >
                    Visit Website →
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Application Modal */}
      {showApplicationModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-900">Apply for {job.title}</h2>
                <button
                  onClick={() => setShowApplicationModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={applying}
                >
                  <FiX size={24} className="text-gray-600" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Cover Letter
                  </label>
                  <textarea
                    value={applicationData.coverLetter}
                    onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                    rows={6}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="Tell us why you're a great fit for this role..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Resume {candidateProfile?.candidate?.resume && <span className="text-teal-600">(From Profile)</span>}
                  </label>
                  {candidateProfile?.candidate?.resume ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-4 bg-teal-50 border border-teal-200 rounded-xl">
                        <FiCheckCircle className="text-teal-600 text-xl" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-900">Resume from your profile will be used</p>
                          <a 
                            href={candidateProfile.candidate.resume} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-teal-600 hover:underline"
                          >
                            View Resume →
                          </a>
                        </div>
                      </div>
                      <details className="text-sm">
                        <summary className="cursor-pointer text-gray-600 hover:text-gray-900">Use a different resume</summary>
                        <div className="mt-3 space-y-3">
                          {/* File Upload Option */}
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">Upload from computer</label>
                            <div className="flex items-center gap-2">
                              <label className="flex-1 cursor-pointer">
                                <div className="flex items-center justify-center px-4 py-3 border-2 border-dashed border-slate-300 rounded-xl hover:border-teal-500 transition-colors">
                                  <span className="text-sm text-gray-600">
                                    {alternateResumeFile ? alternateResumeFile.name : uploadingResume ? 'Uploading...' : 'Choose file (PDF, DOC, DOCX)'}
                                  </span>
                                </div>
                                <input
                                  type="file"
                                  accept=".pdf,.doc,.docx"
                                  onChange={handleAlternateResumeUpload}
                                  className="hidden"
                                  disabled={uploadingResume}
                                />
                              </label>
                            </div>
                          </div>
                          {/* OR Divider */}
                          <div className="flex items-center gap-2">
                            <div className="flex-1 border-t border-gray-300"></div>
                            <span className="text-xs text-gray-500">OR</span>
                            <div className="flex-1 border-t border-gray-300"></div>
                          </div>
                          {/* URL Option */}
                          <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">Provide resume link</label>
                            <input
                              type="url"
                              value={applicationData.resumeUrl}
                              onChange={(e) => setApplicationData({ ...applicationData, resumeUrl: e.target.value })}
                              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                              placeholder="https://your-resume-link.com"
                            />
                          </div>
                        </div>
                      </details>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                        <p className="text-sm text-yellow-800">⚠️ No resume found in your profile</p>
                        <Link href="/candidate/dashboard-unified?tab=profile">
                          <button className="text-sm text-teal-600 hover:underline mt-1">Upload resume in profile →</button>
                        </Link>
                      </div>
                      
                      {/* File Upload Option */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-2">Upload resume from computer</label>
                        <label className="flex-1 cursor-pointer block">
                          <div className="flex items-center justify-center px-4 py-3 border-2 border-dashed border-slate-300 rounded-xl hover:border-teal-500 transition-colors">
                            <span className="text-sm text-gray-600">
                              {alternateResumeFile ? alternateResumeFile.name : uploadingResume ? 'Uploading...' : 'Choose file (PDF, DOC, DOCX)'}
                            </span>
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleAlternateResumeUpload}
                            className="hidden"
                            disabled={uploadingResume}
                          />
                        </label>
                      </div>
                      
                      {/* OR Divider */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 border-t border-gray-300"></div>
                        <span className="text-xs text-gray-500">OR</span>
                        <div className="flex-1 border-t border-gray-300"></div>
                      </div>
                      
                      {/* URL Option */}
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-2">Provide resume link</label>
                        <input
                          type="url"
                          value={applicationData.resumeUrl}
                          onChange={(e) => setApplicationData({ ...applicationData, resumeUrl: e.target.value })}
                          className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                          placeholder="https://your-resume-link.com"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => setShowApplicationModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold transition-all"
                  disabled={applying}
                >
                  Cancel
                </button>
                <button
                  onClick={handleApply}
                  disabled={applying || !applicationData.coverLetter}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Message HR Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full">
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
                    <FiMessageSquare className="text-teal-600" />
                    Message HR
                  </h2>
                  <p className="text-gray-600 mt-1">Ask questions about {job?.title}</p>
                </div>
                <button
                  onClick={() => setShowMessageModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  disabled={sendingMessage}
                >
                  <FiX size={24} className="text-gray-600" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={messageData.subject}
                    onChange={(e) => setMessageData({ ...messageData, subject: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="e.g., Question about job requirements"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={messageData.content}
                    onChange={(e) => setMessageData({ ...messageData, content: e.target.value })}
                    rows={6}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="Type your message here..."
                    required
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-sm text-blue-800">
                    💡 <strong>Tip:</strong> Be specific about your questions. The HR will respond to your message in the Messages section of your dashboard.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 mt-6">
                <button
                  onClick={() => setShowMessageModal(false)}
                  className="flex-1 px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold transition-all"
                  disabled={sendingMessage}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendMessage}
                  disabled={sendingMessage || !messageData.content.trim()}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  <FiSend />
                  {sendingMessage ? 'Sending...' : 'Send Message'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
