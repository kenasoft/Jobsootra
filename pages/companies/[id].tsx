import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiMapPin, FiBriefcase, FiUsers, FiGlobe, FiHeart, FiArrowLeft } from 'react-icons/fi';
import { api } from '../../lib/api';

interface Company {
  id: string;
  name: string;
  description?: string;
  logo?: string;
  website?: string;
  industry?: string;
  size?: string;
  location?: string;
  jobs?: any[];
}

export default function CompanyDetailsPage() {
  const router = useRouter();
  const { id } = router.query;
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchCompanyDetails();
    }
  }, [id]);

  const fetchCompanyDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getCompany(id as string);
      setCompany(data);
    } catch (error) {
      console.error('Error fetching company details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading company details...</p>
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Company not found</h2>
          <Link href="/companies">
            <button className="text-teal-600 hover:underline">← Back to companies</button>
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
              <h1 className="text-3xl font-bold text-white">Joblomo</h1>
            </div>
          </Link>
          <Link href="/companies">
            <button className="flex items-center gap-2 text-gray-300 hover:text-teal-400 transition-colors">
              <FiArrowLeft />
              Back to Companies
            </button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Company Header */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-slate-200">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white text-4xl font-bold flex-shrink-0">
              {company.logo ? (
                <img src={company.logo} alt={company.name} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                company.name.charAt(0)
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-4xl font-bold text-slate-900 mb-3">{company.name}</h1>
              <div className="flex flex-wrap gap-4 mb-4">
                {company.industry && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiBriefcase className="text-teal-600" />
                    <span>{company.industry}</span>
                  </div>
                )}
                {company.location && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiMapPin className="text-slate-700" />
                    <span>{company.location}</span>
                  </div>
                )}
                {company.size && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <FiUsers className="text-cyan-600" />
                    <span>{company.size} employees</span>
                  </div>
                )}
              </div>
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-teal-600 hover:underline font-medium"
                >
                  <FiGlobe />
                  Visit Website
                </a>
              )}
            </div>

            <button className="px-6 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-semibold">
              Follow Company
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">About {company.name}</h2>
              <p className="text-gray-700 leading-relaxed">
                {company.description || 'No description available for this company.'}
              </p>
            </div>

            {/* Open Positions */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Open Positions</h2>
              {company.jobs && company.jobs.length > 0 ? (
                <div className="space-y-4">
                  {company.jobs.map((job: any) => (
                    <Link key={job.id} href={`/jobs/${job.id}`}>
                      <div className="p-6 border border-slate-200 rounded-2xl hover:border-teal-400 hover:shadow-lg transition-all cursor-pointer group">
                        <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-teal-600 transition-colors">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <FiMapPin className="text-slate-700" />
                            {job.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <FiBriefcase className="text-teal-600" />
                            {job.experience}
                          </span>
                          <span className="font-semibold text-teal-600">{job.salary}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {job.skills?.slice(0, 3).map((skill: string, index: number) => (
                            <span key={index} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No open positions at the moment.</p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-3xl shadow-xl p-6 border border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 mb-4">Company Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Open Positions</span>
                  <span className="text-2xl font-bold text-teal-600">{company.jobs?.length || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Company Size</span>
                  <span className="text-lg font-semibold text-slate-900">{company.size || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Industry</span>
                  <span className="text-lg font-semibold text-slate-900">{company.industry || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="bg-gradient-to-br from-teal-500 to-cyan-500 rounded-3xl shadow-xl p-6 text-white">
              <h3 className="text-xl font-bold mb-4">Interested in joining?</h3>
              <p className="mb-4 text-teal-50">
                Explore our open positions and find the perfect role for you.
              </p>
              <Link href="/jobs">
                <button className="w-full py-3 bg-white text-teal-600 rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-bold">
                  Browse All Jobs
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
