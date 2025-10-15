import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiSearch, FiMapPin, FiMail, FiPhone, FiArrowLeft, FiExternalLink, FiFileText } from 'react-icons/fi';

export default function CandidatesSearchPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [candidates, setCandidates] = useState<any[]>([]);
  const [filteredCandidates, setFilteredCandidates] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'COMPANY_ADMIN' && user.role !== 'HR') {
      router.push('/');
    } else if (user) {
      fetchCandidates();
    }
  }, [user, loading]);

  useEffect(() => {
    filterCandidates();
  }, [searchTerm, locationFilter, skillFilter, candidates]);

  const fetchCandidates = async () => {
    try {
      setLoadingData(true);
      // Fetch all candidates
      const users = await api.getUsers('CANDIDATE');
      setCandidates(users);
      setFilteredCandidates(users);
    } catch (error) {
      console.error('Error fetching candidates:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const filterCandidates = () => {
    let filtered = [...candidates];

    // Search by name or email
    if (searchTerm) {
      filtered = filtered.filter(c => 
        c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by location
    if (locationFilter) {
      filtered = filtered.filter(c => 
        c.candidate?.location?.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    // Filter by skill
    if (skillFilter) {
      filtered = filtered.filter(c => 
        c.candidate?.skills?.some((skill: string) => 
          skill.toLowerCase().includes(skillFilter.toLowerCase())
        )
      );
    }

    setFilteredCandidates(filtered);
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
          <Link href={user.role === 'HR' ? '/hr/dashboard' : '/company/dashboard'}>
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Search Candidates</h1>
          <p className="text-gray-600">Find the perfect candidate for your job openings</p>
        </div>

        {/* Search Filters */}
        <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Search by Name/Email
              </label>
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  placeholder="Search candidates..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Location
              </label>
              <div className="relative">
                <FiMapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                  placeholder="e.g. Bangalore"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Skills
              </label>
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="e.g. React, Node.js"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-between items-center">
            <p className="text-sm text-gray-600">
              Found <span className="font-bold text-teal-600">{filteredCandidates.length}</span> candidates
            </p>
            {(searchTerm || locationFilter || skillFilter) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setLocationFilter('');
                  setSkillFilter('');
                }}
                className="text-sm text-teal-600 hover:text-teal-700 font-medium"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Candidates List */}
        <div className="space-y-4">
          {loadingData ? (
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200 text-center">
              <p className="text-gray-600">Loading candidates...</p>
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-xl p-12 border border-slate-200 text-center">
              <FiSearch className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No candidates found</h3>
              <p className="text-gray-600">Try adjusting your search filters</p>
            </div>
          ) : (
            filteredCandidates.map((candidate: any) => (
              <div key={candidate.id} className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200 hover:border-teal-400 transition-all">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Candidate Info */}
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-slate-900 mb-3">{candidate.name}</h3>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <FiMail className="text-teal-600" />
                        <span className="text-sm">{candidate.email}</span>
                      </div>
                      {candidate.phone && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <FiPhone className="text-teal-600" />
                          <span className="text-sm">{candidate.phone}</span>
                        </div>
                      )}
                      {candidate.candidate?.location && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <FiMapPin className="text-teal-600" />
                          <span className="text-sm">{candidate.candidate.location}</span>
                        </div>
                      )}
                    </div>

                    {/* Experience */}
                    {candidate.candidate?.experience && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-slate-900 mb-1">Experience:</p>
                        <p className="text-sm text-gray-700">{candidate.candidate.experience}</p>
                      </div>
                    )}

                    {/* Skills */}
                    {candidate.candidate?.skills && candidate.candidate.skills.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-slate-900 mb-2">Skills:</p>
                        <div className="flex flex-wrap gap-2">
                          {candidate.candidate.skills.map((skill: string, index: number) => (
                            <span key={index} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Bio */}
                    {candidate.candidate?.bio && (
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-slate-900 mb-1">About:</p>
                        <p className="text-sm text-gray-700">{candidate.candidate.bio}</p>
                      </div>
                    )}

                    {/* Resume */}
                    {candidate.candidate?.resume && (
                      <div className="flex gap-3">
                        <a
                          href={candidate.candidate.resume}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-medium text-sm"
                        >
                          <FiExternalLink />
                          View Resume
                        </a>
                        <a
                          href={candidate.candidate.resume}
                          download
                          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                        >
                          <FiFileText />
                          Download Resume
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="lg:w-48 flex flex-col gap-3">
                    <div className="p-4 bg-slate-50 rounded-xl text-center">
                      <p className="text-xs text-gray-600 mb-1">Member since</p>
                      <p className="text-sm font-semibold text-slate-900">
                        {new Date(candidate.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-2 rounded-lg text-xs font-semibold text-center ${
                      candidate.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {candidate.isActive ? 'Active' : 'Inactive'}
                    </span>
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
