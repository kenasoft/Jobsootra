import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiHeart, FiArrowLeft, FiPlus, FiX } from 'react-icons/fi';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function PostJobPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [benefitInput, setBenefitInput] = useState('');
  const [companies, setCompanies] = useState<any[]>([]);
  const [userCompanyId, setUserCompanyId] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    salary: '',
    experience: '',
    type: 'Full Time',
    skills: [] as string[],
    benefits: [] as string[],
    companyId: '',
    positions: 1,
    deadline: '',
    expiresAt: '',
  });

  useEffect(() => {
    fetchCompanies();
  }, [user]);

  const fetchCompanies = async () => {
    try {
      const companiesData = await api.getCompanies();
      setCompanies(Array.isArray(companiesData) ? companiesData : []);
      
      // If user is COMPANY_ADMIN, find their company
      if (user?.role === 'COMPANY_ADMIN') {
        // Find company by userId
        const userCompany = companiesData.find((c: any) => c.userId === user.id);
        if (userCompany) {
          setUserCompanyId(userCompany.id);
          setFormData(prev => ({ ...prev, companyId: userCompany.id }));
        } else if ((user as any)?.company) {
          // Fallback to user.company if available
          const companyId = (user as any).company.id;
          setUserCompanyId(companyId);
          setFormData(prev => ({ ...prev, companyId }));
        }
      }
    } catch (error) {
      console.error('Error fetching companies:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.location) {
      alert('Please fill in all required fields');
      return;
    }

    // For COMPANY_ADMIN, use their company ID if not already set
    let finalCompanyId = formData.companyId;
    if (user?.role === 'COMPANY_ADMIN') {
      if (!finalCompanyId && userCompanyId) {
        finalCompanyId = userCompanyId;
      }
      
      // Debug log
      console.log('COMPANY_ADMIN Job Posting:', {
        formDataCompanyId: formData.companyId,
        userCompanyId,
        finalCompanyId,
        userId: user.id
      });
      
      if (!finalCompanyId) {
        alert('Error: Could not find your company. Please contact support or try logging in again.');
        return;
      }
    } else {
      // For HR and CAREER_ADVISOR, company must be selected
      if (!finalCompanyId) {
        alert('Please select a company');
        return;
      }
    }

    try {
      setLoading(true);
      
      // Create job data with the correct companyId
      const jobData = {
        ...formData,
        companyId: finalCompanyId,
        // Convert deadline to ISO string if provided
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : undefined,
        // Convert expiresAt to ISO string if provided
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined,
      };
      
      await api.createJob(jobData);
      alert('Job posted successfully!');
      
      // Redirect based on user role
      if (user?.role === 'COMPANY_ADMIN') {
        router.push('/company/dashboard');
      } else {
        router.push('/hr/dashboard');
      }
    } catch (error: any) {
      console.error('Job posting error:', error);
      alert(error.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const addSkill = () => {
    if (skillInput.trim() && !formData.skills.includes(skillInput.trim())) {
      setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const addBenefit = () => {
    if (benefitInput.trim() && !formData.benefits.includes(benefitInput.trim())) {
      setFormData({ ...formData, benefits: [...formData.benefits, benefitInput.trim()] });
      setBenefitInput('');
    }
  };

  const removeBenefit = (benefit: string) => {
    setFormData({ ...formData, benefits: formData.benefits.filter(b => b !== benefit) });
  };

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
          <Link href={user?.role === 'COMPANY_ADMIN' ? '/company/dashboard' : '/hr/dashboard'}>
            <button className="flex items-center gap-2 text-gray-300 hover:text-teal-400 transition-colors">
              <FiArrowLeft />
              Back to Dashboard
            </button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Post a New Job</h1>
          <p className="text-gray-600">Fill in the details to create a job posting</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <div className="space-y-6">
            {/* Company Selection - Only show for HR and Career Advisors */}
            {user?.role !== 'COMPANY_ADMIN' && (
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Company <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.companyId}
                  onChange={(e) => setFormData({ ...formData, companyId: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select a company</option>
                  {companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Job Title */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="e.g. Senior Full Stack Developer"
                required
              />
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Job Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={8}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="Describe the role, responsibilities, and requirements..."
                required
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="e.g. Bangalore, India or Remote"
                required
              />
            </div>

            {/* Salary and Experience */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Salary Range
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">₹</span>
                  <input
                    type="text"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                    placeholder="15-25 LPA"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Experience Required
                </label>
                <input
                  type="text"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  placeholder="e.g. 3-5 years"
                />
              </div>
            </div>

            {/* Positions */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Number of Positions
              </label>
              <input
                type="number"
                min="1"
                value={formData.positions}
                onChange={(e) => setFormData({ ...formData, positions: parseInt(e.target.value) || 1 })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="1"
              />
            </div>

            {/* Deadline and Expiry Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Application Deadline
                </label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  min={new Date().toISOString().split('T')[0]}
                />
                <p className="text-xs text-gray-600 mt-1">Last date to accept applications</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Job Expiry Date
                </label>
                <input
                  type="date"
                  value={formData.expiresAt}
                  onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  min={new Date().toISOString().split('T')[0]}
                />
                <p className="text-xs text-gray-600 mt-1">When this job posting will expire</p>
              </div>
            </div>

            {/* Job Type */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Job Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Remote">Remote</option>
                <option value="Contract">Contract</option>
              </select>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Required Skills
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  placeholder="Add a skill and press Enter"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-6 py-3 bg-teal-500 text-white rounded-xl hover:bg-teal-600 transition-colors"
                >
                  <FiPlus />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-700 rounded-full font-medium"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="hover:text-teal-900"
                    >
                      <FiX />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Benefits */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Benefits & Perks
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit())}
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  placeholder="Add a benefit and press Enter"
                />
                <button
                  type="button"
                  onClick={addBenefit}
                  className="px-6 py-3 bg-teal-500 text-white rounded-xl hover:bg-teal-600 transition-colors"
                >
                  <FiPlus />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.benefits.map((benefit, index) => (
                  <span
                    key={index}
                    className="flex items-center gap-2 px-4 py-2 bg-cyan-50 text-cyan-700 rounded-full font-medium"
                  >
                    {benefit}
                    <button
                      type="button"
                      onClick={() => removeBenefit(benefit)}
                      className="hover:text-cyan-900"
                    >
                      <FiX />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 mt-8">
            <Link href="/hr/dashboard" className="flex-1">
              <button
                type="button"
                className="w-full px-6 py-4 border-2 border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 font-semibold transition-all"
              >
                Cancel
              </button>
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? 'Posting...' : 'Post Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
