import { useState, useEffect } from 'react';
import { FiSearch, FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiHeart, FiFilter, FiUsers, FiCalendar, FiStar } from 'react-icons/fi';
import Link from 'next/link';
import { useRouter } from 'next/router';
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
  status: string;
  createdAt: string;
  company: {
    id: string;
    name: string;
    logo?: string;
  };
}

export default function JobsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchJobs();
    if (user && user.role === 'CANDIDATE') {
      fetchSavedJobs();
    }
  }, [user]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await api.getJobs();
      console.log('Jobs data received:', data); // Debug log
      
      // Handle paginated response: {jobs: [], pagination: {}}
      const jobsList = data.jobs || data;
      
      if (!Array.isArray(jobsList)) {
        console.error('Jobs data is not an array:', jobsList);
        setJobs([]);
        return;
      }
      
      // Filter only ACTIVE jobs for candidates
      const activeJobs = jobsList.filter((job: any) => job.status === 'ACTIVE');
      console.log('Active jobs:', activeJobs.length);
      setJobs(activeJobs);
    } catch (error: any) {
      console.error('Error fetching jobs:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        response: error.response
      });
      
      // Show user-friendly error
      if (error.message?.includes('fetch')) {
        alert('Network error: Unable to connect to server. Please check your connection.');
      } else {
        alert('Failed to load jobs: ' + (error.message || 'Unknown error'));
      }
      setJobs([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const savedJobs = await api.getSavedJobs();
      const ids = new Set<string>(savedJobs.map((saved: any) => saved.job.id as string));
      setSavedJobIds(ids);
    } catch (error) {
      console.error('Error fetching saved jobs:', error);
    }
  };

  const handleSaveToggle = async (e: React.MouseEvent, jobId: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push('/login');
      return;
    }

    if (user.role !== 'CANDIDATE') {
      alert('Only candidates can save jobs');
      return;
    }

    try {
      if (savedJobIds.has(jobId)) {
        // Find the saved job ID and unsave
        const savedJobs = await api.getSavedJobs();
        const savedJob = savedJobs.find((saved: any) => saved.job.id === jobId);
        if (savedJob) {
          await api.unsaveJob(savedJob.id);
          setSavedJobIds(prev => {
            const newSet = new Set(prev);
            newSet.delete(jobId);
            return newSet;
          });
        }
      } else {
        // Save the job
        await api.saveJob(jobId);
        setSavedJobIds(prev => new Set(prev).add(jobId));
      }
    } catch (error: any) {
      console.error('Error toggling save:', error);
      alert(error.message || 'Failed to save/unsave job');
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase());
    const matchesType = !typeFilter || job.type === typeFilter;
    
    return matchesSearch && matchesLocation && matchesType;
  });

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const posted = new Date(date);
    const diffInHours = Math.floor((now.getTime() - posted.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return `${Math.floor(diffInDays / 7)}w ago`;
  };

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
          <nav className="hidden md:flex space-x-8">
            <Link href="/jobs" className="text-teal-400 font-medium">Browse Jobs</Link>
            <Link href="/companies" className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Companies</Link>
            {user && (
              <Link href={user.role === 'CANDIDATE' ? '/candidate/dashboard' : user.role === 'COMPANY_ADMIN' ? '/company/dashboard' : '/'} className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Dashboard</Link>
            )}
          </nav>
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-gray-300">Welcome, {user.name}!</span>
                <Link href={user.role === 'CANDIDATE' ? '/candidate/dashboard' : user.role === 'COMPANY_ADMIN' ? '/company/dashboard' : '/'}>
                  <button className="px-5 py-2 bg-teal-500 text-white rounded-full hover:bg-teal-600 font-medium transition-all">Dashboard</button>
                </Link>
              </>
            ) : (
              <Link href="/login">
                <button className="px-5 py-2 text-teal-400 border-2 border-teal-400 rounded-full hover:bg-teal-400/10 font-medium transition-all">Login</button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Search Section */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 text-center">
            Find Your Dream Job
          </h1>
          <p className="text-gray-300 text-center mb-8 text-lg">
            {jobs.length} opportunities waiting for you
          </p>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col md:flex-row gap-2">
              <div className="flex-1 flex items-center px-4 py-3 bg-slate-50 rounded-xl">
                <FiSearch className="text-gray-400 text-xl mr-3" />
                <input
                  type="text"
                  placeholder="Job title or company"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full outline-none bg-transparent text-slate-900 placeholder-gray-400"
                />
              </div>
              <div className="flex-1 flex items-center px-4 py-3 bg-slate-50 rounded-xl">
                <FiMapPin className="text-gray-400 text-xl mr-3" />
                <input
                  type="text"
                  placeholder="Location"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full outline-none bg-transparent text-slate-900 placeholder-gray-400"
                />
              </div>
              <button 
                onClick={() => setShowFilters(!showFilters)}
                className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transition-all font-semibold flex items-center justify-center gap-2"
              >
                <FiFilter />
                Filters
              </button>
            </div>

            {/* Filters Panel */}
            {showFilters && (
              <div className="mt-4 bg-white rounded-2xl shadow-xl p-6">
                <h3 className="font-bold text-slate-900 mb-4">Job Type</h3>
                <div className="flex flex-wrap gap-2">
                  {['Full Time', 'Part Time', 'Remote', 'Contract'].map(type => (
                    <button
                      key={type}
                      onClick={() => setTypeFilter(typeFilter === type ? '' : type)}
                      className={`px-4 py-2 rounded-full font-medium transition-all ${
                        typeFilter === type
                          ? 'bg-teal-500 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Jobs List */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              {filteredJobs.length} Jobs Found
            </h2>
            <select className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 font-medium">
              <option>Most Recent</option>
              <option>Salary: High to Low</option>
              <option>Salary: Low to High</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
                  <div className="h-6 bg-slate-200 rounded w-3/4 mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2 mb-6"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-slate-200 rounded"></div>
                    <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-16">
              <FiBriefcase className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No jobs found</h3>
              <p className="text-gray-600">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => (
                <Link key={job.id} href={`/jobs/${job.id}`}>
                  <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-teal-400 cursor-pointer h-full">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-teal-600 transition-colors line-clamp-2">
                            {job.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <p className="text-gray-600 font-medium">{job.company.name}</p>
                            {/* Company Rating - Placeholder for future implementation */}
                            <div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded-full">
                              <FiStar className="text-green-600 text-xs fill-current" />
                              <span className="text-xs font-semibold text-green-700">
                                {((job.company as any).rating || 4.2).toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </div>
                        {user && user.role === 'CANDIDATE' && (
                          <button 
                            onClick={(e) => handleSaveToggle(e, job.id)}
                            className="p-2 hover:bg-teal-50 rounded-full transition-colors"
                            title={savedJobIds.has(job.id) ? 'Unsave job' : 'Save job'}
                          >
                            <FiHeart 
                              className={`${
                                savedJobIds.has(job.id) 
                                  ? 'text-red-500 fill-current' 
                                  : 'text-gray-400 hover:text-teal-500'
                              } transition-colors`}
                            />
                          </button>
                        )}
                      </div>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-center text-gray-600">
                          <FiMapPin className="mr-2 text-slate-700" />
                          <span className="text-sm">{job.location}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <span className="mr-2 text-teal-600 font-semibold">₹</span>
                          <span className="text-sm font-semibold">
                            {job.salary ? (
                              job.salary.includes('LPA') || job.salary.includes('lpa') 
                                ? job.salary 
                                : `${job.salary} LPA`
                            ) : 'Not disclosed'}
                          </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <FiBriefcase className="mr-2 text-cyan-600" />
                          <span className="text-sm">
                            {job.experience}{!job.experience.toLowerCase().includes('year') && ' Years'}
                          </span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <FiUsers className="mr-2 text-purple-600" />
                          <span className="text-sm">{(job as any).positions || 1} position{((job as any).positions || 1) > 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center justify-between text-gray-600">
                          <div className="flex items-center">
                            <FiClock className="mr-2 text-green-600" />
                            <span className="text-sm">{getTimeAgo(job.createdAt)}</span>
                          </div>
                          {(job as any)._count?.applications > 0 && (
                            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                              {(job as any)._count.applications} applied
                            </span>
                          )}
                        </div>
                        {(job as any).deadline && (
                          <div className="flex items-center text-orange-600">
                            <FiCalendar className="mr-2" />
                            <span className="text-sm font-medium">
                              Deadline: {new Date((job as any).deadline).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {job.skills.slice(0, 3).map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                        {job.skills.length > 3 && (
                          <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                            +{job.skills.length - 3} more
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">
                          {job.type}
                        </span>
                        <span className="text-teal-600 font-semibold text-sm group-hover:translate-x-1 transition-transform">
                          View Details →
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
