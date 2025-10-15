import { useState, useEffect } from 'react';
import { FiSearch, FiMapPin, FiUsers, FiBriefcase, FiGlobe, FiHeart } from 'react-icons/fi';
import Link from 'next/link';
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
  _count?: {
    jobs: number;
  };
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const data = await api.getCompanies();
      setCompanies(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error('Error fetching companies:', error);
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (company.industry && company.industry.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
            <Link href="/jobs" className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Browse Jobs</Link>
            <Link href="/companies" className="text-teal-400 font-medium">Companies</Link>
            <Link href="/candidate/dashboard" className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Dashboard</Link>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/login">
              <button className="px-5 py-2 text-teal-400 border-2 border-teal-400 rounded-full hover:bg-teal-400/10 font-medium transition-all">Login</button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 text-center">
            Top Companies Hiring
          </h1>
          <p className="text-gray-300 text-center mb-8 text-lg">
            Explore {companies.length} leading companies and find your dream workplace
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl p-2 flex items-center">
              <FiSearch className="text-gray-400 text-xl ml-4" />
              <input
                type="text"
                placeholder="Search companies by name or industry..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-4 py-3 outline-none text-slate-900 placeholder-gray-400"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Companies Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              {filteredCompanies.length} Companies
            </h2>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-2xl p-6 animate-pulse">
                  <div className="h-16 w-16 bg-slate-200 rounded-xl mb-4"></div>
                  <div className="h-6 bg-slate-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-slate-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                </div>
              ))}
            </div>
          ) : filteredCompanies.length === 0 ? (
            <div className="text-center py-16">
              <FiUsers className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">No companies found</h3>
              <p className="text-gray-600">Try adjusting your search</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCompanies.map((company) => (
                <Link key={company.id} href={`/companies/${company.id}`}>
                  <div className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-teal-400 cursor-pointer">
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-xl flex items-center justify-center text-white text-2xl font-bold">
                          {company.logo ? (
                            <img src={company.logo} alt={company.name} className="w-full h-full object-cover rounded-xl" />
                          ) : (
                            company.name.charAt(0)
                          )}
                        </div>
                        <button className="p-2 hover:bg-teal-50 rounded-full transition-colors">
                          <FiHeart className="text-gray-400 hover:text-teal-500" />
                        </button>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-teal-600 transition-colors">
                        {company.name}
                      </h3>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {company.description || 'No description available'}
                      </p>

                      <div className="space-y-2 mb-4">
                        {company.industry && (
                          <div className="flex items-center text-gray-600 text-sm">
                            <FiBriefcase className="mr-2 text-teal-600" />
                            <span>{company.industry}</span>
                          </div>
                        )}
                        {company.location && (
                          <div className="flex items-center text-gray-600 text-sm">
                            <FiMapPin className="mr-2 text-slate-700" />
                            <span>{company.location}</span>
                          </div>
                        )}
                        {company.size && (
                          <div className="flex items-center text-gray-600 text-sm">
                            <FiUsers className="mr-2 text-cyan-600" />
                            <span>{company.size} employees</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                        <span className="text-sm text-gray-600">
                          {company._count?.jobs || 0} open positions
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
