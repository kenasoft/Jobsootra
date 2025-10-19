import { FiSearch, FiMapPin, FiBriefcase, FiDollarSign, FiHeart, FiTrendingUp, FiUsers, FiAward, FiZap, FiClock } from 'react-icons/fi';
import { FaLinkedin, FaGithub, FaTwitter, FaInstagram } from 'react-icons/fa';
import Link from 'next/link';

const jobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    company: 'TechCorp',
    location: 'Bangalore, India',
    salary: '₹15-25 LPA',
    experience: '4-7 years',
    type: 'Full Time',
    posted: '2 days ago',
  },
  {
    id: 2,
    title: 'Product Designer',
    company: 'DesignHub',
    location: 'Mumbai, India',
    salary: '₹12-20 LPA',
    experience: '3-5 years',
    type: 'Full Time',
    posted: '1 day ago',
  },
  {
    id: 3,
    title: 'Backend Engineer',
    company: 'CloudTech',
    location: 'Hyderabad, India',
    salary: '₹18-30 LPA',
    experience: '5-8 years',
    type: 'Remote',
    posted: '3 days ago',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100">
      {/* Header */}
      <header className="bg-slate-900/95 backdrop-blur-md shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <FiHeart className="text-3xl text-teal-400" />
            <h1 className="text-3xl font-bold text-white">JobSootra</h1>
          </div>
          <nav className="hidden md:flex space-x-8">
            <Link href="/jobs" className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Browse Jobs</Link>
            <a href="#" className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Top Companies</a>
            <a href="#" className="text-gray-300 hover:text-teal-400 font-medium transition-colors">Career Resources</a>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/login">
              <button className="px-5 py-2 text-teal-400 border-2 border-teal-400 rounded-full hover:bg-teal-400/10 font-medium transition-all">Job Seeker Login</button>
            </Link>
            <Link href="/employer/login">
              <button className="px-5 py-2 text-cyan-400 border-2 border-cyan-400 rounded-full hover:bg-cyan-400/10 font-medium transition-all">Employer Login</button>
            </Link>
            <Link href="/register">
              <button className="px-5 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-900 rounded-full hover:shadow-xl transform hover:scale-105 transition-all font-semibold">Get Started</button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section - Bento Style */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Large Welcome Card */}
            <div className="md:col-span-2 md:row-span-2 relative bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 rounded-3xl p-10 overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full -mr-48 -mt-48"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyan-500/10 rounded-full -ml-32 -mb-32"></div>
              
              <div className="relative z-10">
                <div className="inline-block mb-4 px-4 py-2 bg-teal-500/20 border border-teal-400/30 rounded-full">
                  <span className="text-teal-300 font-semibold">✨ Your Dream Career Awaits</span>
                </div>
                <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
                  Find Jobs You Love More
                </h2>
                <p className="text-lg text-gray-300 mb-8 max-w-2xl leading-relaxed">
                  At JobSootra, we believe everyone deserves a career they're passionate about. 
                  Discover opportunities that align with your dreams and aspirations.
                </p>
                
                {/* Search Cards */}
                <div className="space-y-3">
                  <div className="flex items-center p-4 bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-teal-500/30 hover:border-teal-400/50 transition-all">
                    <FiSearch className="text-teal-400 mr-3 text-2xl" />
                    <input 
                      type="text" 
                      placeholder="What job do you love?" 
                      className="w-full outline-none text-white bg-transparent font-medium placeholder-gray-400 text-lg"
                    />
                  </div>
                  
                  <div className="flex items-center p-4 bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-teal-500/30 hover:border-teal-400/50 transition-all">
                    <FiMapPin className="text-cyan-400 mr-3 text-2xl" />
                    <input 
                      type="text" 
                      placeholder="Where do you want to work?" 
                      className="w-full outline-none text-white bg-transparent font-medium placeholder-gray-400 text-lg"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Top Companies Card */}
            <div className="group bg-gradient-to-br from-teal-500 to-cyan-500 rounded-3xl p-8 flex flex-col items-center justify-center text-center hover:shadow-2xl hover:scale-105 transition-all cursor-pointer">
              <FiUsers className="text-6xl text-slate-900 mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Top Companies</h3>
              <p className="text-slate-800">Explore leading employers</p>
            </div>

            {/* Quick Stats Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between mb-4">
                <FiTrendingUp className="text-4xl text-teal-600" />
                <span className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-sm font-semibold">Live</span>
              </div>
              <h4 className="text-3xl font-bold text-slate-900 mb-1">2,847</h4>
              <p className="text-gray-600">Jobs posted today</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-16">
            {/* Large Featured Card */}
            <div className="md:col-span-2 md:row-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white relative overflow-hidden border border-teal-500/30">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
              <div className="relative z-10">
                <FiZap className="text-5xl mb-4" />
                <h3 className="text-3xl font-bold mb-2">10,000+</h3>
                <p className="text-teal-300 text-lg">Dream Jobs Posted</p>
                <p className="text-gray-300 mt-4">Find opportunities that align with your passion and career goals</p>
              </div>
            </div>

            {/* Small Cards */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 hover:shadow-xl hover:border-teal-400 transition-all">
              <FiUsers className="text-4xl text-slate-800 mb-3" />
              <h4 className="text-2xl font-bold text-gray-800">5,000+</h4>
              <p className="text-gray-600">Companies</p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 hover:shadow-xl hover:border-teal-400 transition-all">
              <FiAward className="text-4xl text-teal-600 mb-3" />
              <h4 className="text-2xl font-bold text-gray-800">98%</h4>
              <p className="text-gray-600">Success Rate</p>
            </div>

            <div className="md:col-span-2 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-3xl p-6 border border-teal-200">
              <FiClock className="text-3xl text-cyan-600 mb-3" />
              <h4 className="text-xl font-bold text-gray-800 mb-2">Quick Apply Process</h4>
              <p className="text-gray-600">Apply to your dream jobs in under 2 minutes with our streamlined process</p>
            </div>
          </div>

          {/* Jobs Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-slate-900">
              Jobs Curated With Love
            </h2>
            <p className="text-gray-600 text-lg">Handpicked opportunities that match your passion</p>
          </div>
          
          {/* Bento Grid Jobs Layout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Featured Large Job Card */}
            <div className="md:col-span-2 md:row-span-2 group bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-teal-400">
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex-1">
                    <span className="px-4 py-1.5 bg-gradient-to-r from-slate-800 to-slate-900 text-teal-400 text-xs rounded-full font-semibold mb-3 inline-block">
                      FEATURED
                    </span>
                    <h3 className="text-3xl font-bold text-slate-900 mb-3 group-hover:text-teal-600 transition-colors">{jobs[0].title}</h3>
                    <p className="text-gray-600 font-medium text-lg">{jobs[0].company}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-8 mb-8">
                  <div className="flex items-center text-gray-600">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mr-3">
                      <FiMapPin className="text-slate-800 text-xl" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="font-semibold">{jobs[0].location}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mr-3">
                      <span className="text-teal-600 text-xl font-bold">₹</span>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Salary</p>
                      <p className="font-semibold">{jobs[0].salary?.includes('LPA') || jobs[0].salary?.includes('lpa') ? jobs[0].salary : `${jobs[0].salary} LPA`}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-12 h-12 rounded-xl bg-cyan-50 flex items-center justify-center mr-3">
                      <FiBriefcase className="text-cyan-600 text-xl" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Experience</p>
                      <p className="font-semibold">{jobs[0].experience}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mr-3">
                      <FiClock className="text-green-600 text-xl" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Posted</p>
                      <p className="font-semibold">{jobs[0].posted}</p>
                    </div>
                  </div>
                </div>
                
                <button className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-2xl hover:shadow-xl hover:from-teal-600 hover:to-cyan-600 transform hover:scale-105 transition-all font-semibold text-lg">
                  <FiHeart />
                  <span>Love This Job</span>
                </button>
              </div>
            </div>

            {/* Smaller Job Cards */}
            {jobs.slice(1).map((job) => (
              <div key={job.id} className="group bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-slate-200 hover:border-teal-400">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-teal-600 transition-colors">{job.title}</h3>
                      <p className="text-gray-600 font-medium text-sm">{job.company}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mt-4 mb-4">
                    <div className="flex items-center text-gray-600 text-sm">
                      <FiMapPin className="text-slate-700 mr-2" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center text-gray-600 text-sm">
                      <span className="text-teal-600 mr-2 font-semibold">₹</span>
                      <span>{job.salary?.includes('LPA') || job.salary?.includes('lpa') ? job.salary : `${job.salary} LPA`}</span>
                    </div>
                  </div>
                  
                  <button className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-xl hover:shadow-lg hover:from-teal-600 hover:to-cyan-600 transform hover:scale-105 transition-all font-semibold text-sm">
                    <FiHeart />
                    <span>Apply</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-slate-950 text-white py-16 mt-20 border-t border-teal-500/20">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <FiHeart className="text-3xl text-teal-300" />
                <h3 className="text-2xl font-bold">JobSootra</h3>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Your Career Journey Partner - Empowering you to find careers that ignite your passion and fuel your growth.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-lg">For Job Seekers</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-teal-400 transition-colors flex items-center space-x-2">
                  <FiTrendingUp className="text-teal-400" />
                  <span>Explore Dream Jobs</span>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-teal-400 transition-colors flex items-center space-x-2">
                  <FiTrendingUp className="text-teal-400" />
                  <span>Build Your Profile</span>
                </a></li>
                <li><a href="#" className="text-gray-400 hover:text-teal-400 transition-colors flex items-center space-x-2">
                  <FiTrendingUp className="text-teal-400" />
                  <span>Get Job Alerts</span>
                </a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-lg">For Employers</h4>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-teal-400 transition-colors">Post Opportunities</a></li>
                <li><a href="#" className="text-gray-400 hover:text-teal-400 transition-colors">Find Talent</a></li>
                <li><a href="#" className="text-gray-400 hover:text-teal-400 transition-colors">Hiring Solutions</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-lg">Connect With Us</h4>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all transform hover:scale-110">
                  <FaLinkedin size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all transform hover:scale-110">
                  <FaInstagram size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all transform hover:scale-110">
                  <FaTwitter size={20} />
                </a>
              </div>
              <div className="mt-6">
                <p className="text-gray-400 text-sm mb-2">Subscribe to our newsletter</p>
                <div className="flex gap-2">
                  <input 
                    type="email" 
                    placeholder="Your email" 
                    className="flex-1 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-gray-500 outline-none focus:border-teal-400"
                  />
                  <button className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg hover:shadow-lg transition-all">
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-12 pt-8 text-center">
            <p className="text-gray-500">© {new Date().getFullYear()} JobSootra - Your Career Journey Partner. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
