import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiHeart, FiArrowLeft, FiUserPlus } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function CreateAdvisorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password || !formData.name) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      // Register as Career Advisor
      await api.register({
        ...formData,
        role: 'CAREER_ADVISOR',
      });
      alert('Career Advisor created successfully!');
      router.push('/admin/dashboard');
    } catch (error: any) {
      alert(error.message || 'Failed to create advisor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100">
      {/* Header */}
      <header className="bg-slate-900/95 backdrop-blur-md shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5 flex justify-between items-center">
          <Link href="/">
            <div className="flex items-center space-x-2 cursor-pointer">
              <FiHeart className="text-3xl text-teal-400" />
              <h1 className="text-3xl font-bold text-white">Joblomo Admin</h1>
            </div>
          </Link>
          <Link href="/admin/dashboard">
            <button className="flex items-center gap-2 text-gray-300 hover:text-teal-400 transition-colors">
              <FiArrowLeft />
              Back to Dashboard
            </button>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Create Career Advisor</h1>
          <p className="text-gray-600">Add a new career advisor to help your users</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="e.g. John Smith"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="advisor@joblomo.com"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="Minimum 6 characters"
                required
                minLength={6}
              />
              <p className="text-xs text-gray-500 mt-1">The advisor will use this to login</p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
                placeholder="+1234567890"
              />
            </div>

            {/* Info Box */}
            <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl">
              <h4 className="font-semibold text-teal-900 mb-2">Career Advisor Capabilities:</h4>
              <ul className="text-sm text-teal-800 space-y-1">
                <li>✓ Post jobs on behalf of companies</li>
                <li>✓ Help candidates find suitable positions</li>
                <li>✓ Manage company relationships</li>
                <li>✓ Track placement success</li>
              </ul>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 mt-8">
            <Link href="/admin/dashboard" className="flex-1">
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
              className="flex-1 px-6 py-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl hover:shadow-xl transform hover:scale-105 transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
            >
              {loading ? (
                'Creating...'
              ) : (
                <>
                  <FiUserPlus />
                  Create Career Advisor
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
