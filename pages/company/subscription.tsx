import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../../lib/api';
import { FiHeart, FiArrowLeft, FiCheck, FiX, FiTrendingUp, FiDownload, FiBriefcase, FiSearch } from 'react-icons/fi';

export default function SubscriptionPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState<any>(null);
  const [usageStats, setUsageStats] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user && user.role !== 'COMPANY_ADMIN') {
      router.push('/');
    } else if (user) {
      fetchData();
    }
  }, [user, loading]);

  const fetchData = async () => {
    try {
      setLoadingData(true);
      const [subscriptionData, usageData, plansData] = await Promise.all([
        api.getMySubscription(),
        api.getUsageStats(),
        api.getSubscriptionPlans(),
      ]);
      setSubscription(subscriptionData);
      setUsageStats(usageData);
      setPlans(plansData);
    } catch (error: any) {
      console.error('Error fetching data:', error);
      showMessage('error', error.message || 'Failed to load subscription data');
    } finally {
      setLoadingData(false);
    }
  };

  const handleUpgrade = async (plan: string) => {
    if (!confirm(`Are you sure you want to upgrade to ${plan} plan?`)) return;

    try {
      setUpgrading(true);
      await api.upgradePlan(plan);
      showMessage('success', `Successfully upgraded to ${plan} plan!`);
      await fetchData();
    } catch (error: any) {
      showMessage('error', error.message || 'Failed to upgrade plan');
    } finally {
      setUpgrading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-teal-500';
  };

  const calculatePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited
    return Math.min((used / limit) * 100, 100);
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading subscription...</p>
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
          <Link href="/company/dashboard-unified?tab=overview">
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Subscription & Billing</h1>
          <p className="text-gray-600">Manage your subscription plan and usage</p>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message.text}
          </div>
        )}

        {/* Current Plan */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Current Plan</h2>
              <p className="text-gray-600">Your active subscription</p>
            </div>
            <div className="text-right">
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold ${
                subscription?.plan === 'ENTERPRISE' ? 'bg-purple-100 text-purple-700' :
                subscription?.plan === 'PROFESSIONAL' ? 'bg-blue-100 text-blue-700' :
                subscription?.plan === 'BASIC' ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {subscription?.plan} PLAN
              </span>
              <p className="text-2xl font-bold text-slate-900 mt-2">
                ₹{subscription?.monthlyPrice?.toLocaleString('en-IN') || 0}/month
              </p>
            </div>
          </div>

          {/* Usage Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Candidate Searches */}
            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <FiSearch className="text-teal-600 text-xl" />
                <h3 className="font-semibold text-slate-900">Candidate Searches</h3>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Used: {usageStats?.usage?.candidateSearch?.used || 0}</span>
                  <span className="text-gray-600">
                    Limit: {usageStats?.usage?.candidateSearch?.limit === -1 ? 'Unlimited' : usageStats?.usage?.candidateSearch?.limit}
                  </span>
                </div>
                {usageStats?.usage?.candidateSearch?.limit !== -1 && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getProgressColor(
                        calculatePercentage(usageStats?.usage?.candidateSearch?.used, usageStats?.usage?.candidateSearch?.limit)
                      )}`}
                      style={{
                        width: `${calculatePercentage(usageStats?.usage?.candidateSearch?.used, usageStats?.usage?.candidateSearch?.limit)}%`,
                      }}
                    />
                  </div>
                )}
              </div>
              <p className="text-sm font-semibold text-teal-600">
                {usageStats?.usage?.candidateSearch?.remaining} remaining
              </p>
            </div>

            {/* Resume Downloads */}
            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <FiDownload className="text-cyan-600 text-xl" />
                <h3 className="font-semibold text-slate-900">Resume Downloads</h3>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Used: {usageStats?.usage?.resumeDownload?.used || 0}</span>
                  <span className="text-gray-600">
                    Limit: {usageStats?.usage?.resumeDownload?.limit === -1 ? 'Unlimited' : usageStats?.usage?.resumeDownload?.limit}
                  </span>
                </div>
                {usageStats?.usage?.resumeDownload?.limit !== -1 && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getProgressColor(
                        calculatePercentage(usageStats?.usage?.resumeDownload?.used, usageStats?.usage?.resumeDownload?.limit)
                      )}`}
                      style={{
                        width: `${calculatePercentage(usageStats?.usage?.resumeDownload?.used, usageStats?.usage?.resumeDownload?.limit)}%`,
                      }}
                    />
                  </div>
                )}
              </div>
              <p className="text-sm font-semibold text-cyan-600">
                {usageStats?.usage?.resumeDownload?.remaining} remaining
              </p>
            </div>

            {/* Job Postings */}
            <div className="p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <FiBriefcase className="text-purple-600 text-xl" />
                <h3 className="font-semibold text-slate-900">Job Postings</h3>
              </div>
              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Used: {usageStats?.usage?.jobPosting?.used || 0}</span>
                  <span className="text-gray-600">
                    Limit: {usageStats?.usage?.jobPosting?.limit === -1 ? 'Unlimited' : usageStats?.usage?.jobPosting?.limit}
                  </span>
                </div>
                {usageStats?.usage?.jobPosting?.limit !== -1 && (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${getProgressColor(
                        calculatePercentage(usageStats?.usage?.jobPosting?.used, usageStats?.usage?.jobPosting?.limit)
                      )}`}
                      style={{
                        width: `${calculatePercentage(usageStats?.usage?.jobPosting?.used, usageStats?.usage?.jobPosting?.limit)}%`,
                      }}
                    />
                  </div>
                )}
              </div>
              <p className="text-sm font-semibold text-purple-600">
                {usageStats?.usage?.jobPosting?.remaining} remaining
              </p>
            </div>
          </div>
        </div>

        {/* Available Plans */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Choose Your Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {/* Free Plan */}
            <div className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all ${
              subscription?.plan === 'FREE' ? 'border-teal-500 ring-2 ring-teal-200' : 'border-slate-200 hover:border-teal-300'
            }`}>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Free</h3>
              <p className="text-4xl font-bold text-teal-600 mb-4">
                ₹0<span className="text-sm text-gray-600">/month</span>
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">40 Candidate Searches</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">20 Resume Downloads</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">2 Active Job Postings</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">2 HR Team Members</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Basic Support</span>
                </li>
              </ul>
              {subscription?.plan === 'FREE' ? (
                <button disabled className="w-full py-3 bg-gray-100 text-gray-500 rounded-lg font-semibold cursor-not-allowed">
                  Current Plan
                </button>
              ) : (
                <button onClick={() => handleUpgrade('FREE')} disabled={upgrading}
                  className="w-full py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all font-semibold disabled:opacity-50">
                  {upgrading ? 'Processing...' : 'Select Plan'}
                </button>
              )}
            </div>

            {/* Basic Plan */}
            <div className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all ${
              subscription?.plan === 'BASIC' ? 'border-teal-500 ring-2 ring-teal-200' : 'border-slate-200 hover:border-teal-300'
            }`}>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Basic</h3>
              <p className="text-4xl font-bold text-teal-600 mb-4">
                ₹1,999<span className="text-sm text-gray-600">/month</span>
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">80 Candidate Searches</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">40 Resume Downloads</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">8 Active Job Postings</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">6 HR Team Members</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Job Analytics</span>
                </li>
              </ul>
              {subscription?.plan === 'BASIC' ? (
                <button disabled className="w-full py-3 bg-gray-100 text-gray-500 rounded-lg font-semibold cursor-not-allowed">
                  Current Plan
                </button>
              ) : (
                <button onClick={() => handleUpgrade('BASIC')} disabled={upgrading}
                  className="w-full py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all font-semibold disabled:opacity-50">
                  {upgrading ? 'Processing...' : 'Upgrade'}
                </button>
              )}
            </div>

            {/* Pro Plan */}
            <div className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all relative ${
              subscription?.plan === 'PRO' ? 'border-teal-500 ring-2 ring-teal-200' : 'border-teal-400 hover:border-teal-500'
            }`}>
              <div className="absolute -top-3 right-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                POPULAR
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Pro</h3>
              <p className="text-4xl font-bold text-teal-600 mb-4">
                ₹4,999<span className="text-sm text-gray-600">/month</span>
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">150 Candidate Searches</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">80 Resume Downloads</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">15 Active Job Postings</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">10 HR Team Members</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Job Analytics</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Email Support</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Priority Support</span>
                </li>
              </ul>
              {subscription?.plan === 'PRO' ? (
                <button disabled className="w-full py-3 bg-gray-100 text-gray-500 rounded-lg font-semibold cursor-not-allowed">
                  Current Plan
                </button>
              ) : (
                <button onClick={() => handleUpgrade('PRO')} disabled={upgrading}
                  className="w-full py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:shadow-lg transition-all font-semibold disabled:opacity-50">
                  {upgrading ? 'Processing...' : 'Upgrade'}
                </button>
              )}
            </div>
          </div>

          {/* Enterprise and Add-on Plans */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Enterprise Plan */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-xl p-6 border-2 border-slate-700 text-white">
              <h3 className="text-2xl font-bold mb-2">Enterprise</h3>
              <p className="text-4xl font-bold text-teal-400 mb-4">
                ₹29,999<span className="text-sm text-gray-400">/month</span>
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>Unlimited Candidate Searches</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>Unlimited Resume Downloads</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>Unlimited Job Postings</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>Unlimited HR Team Members</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>24/7 Priority Support</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>Custom Integrations</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-teal-400 mt-0.5 flex-shrink-0" />
                  <span>API Access</span>
                </li>
              </ul>
              {subscription?.plan === 'ENTERPRISE' ? (
                <button disabled className="w-full py-3 bg-gray-700 text-gray-400 rounded-lg font-semibold cursor-not-allowed">
                  Current Plan
                </button>
              ) : (
                <button onClick={() => handleUpgrade('ENTERPRISE')} disabled={upgrading}
                  className="w-full py-3 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-all font-semibold disabled:opacity-50">
                  {upgrading ? 'Processing...' : 'Upgrade to Enterprise'}
                </button>
              )}
            </div>

            {/* Add-on Plan */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-purple-300 hover:border-purple-400 transition-all">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-2xl font-bold text-slate-900">Add-on Credits</h3>
                <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-1 rounded">30 DAYS</span>
              </div>
              <p className="text-4xl font-bold text-purple-600 mb-4">
                ₹2,999<span className="text-sm text-gray-600">/one-time</span>
              </p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">100 Candidate Searches</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">60 Resume Downloads</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">10 Active Job Postings</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">8 HR Team Members</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <FiCheck className="text-purple-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Valid for 30 Days</span>
                </li>
              </ul>
              <button onClick={() => handleUpgrade('ADDON')} disabled={upgrading}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all font-semibold disabled:opacity-50">
                {upgrading ? 'Processing...' : 'Purchase Add-on'}
              </button>
            </div>
          </div>
        </div>

        {/* Need Help */}
        <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-2xl p-8 border border-teal-200">
          <div className="flex items-start gap-4">
            <FiTrendingUp className="text-4xl text-teal-600 flex-shrink-0" />
            <div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Need a Customized Plan?</h3>
              <p className="text-gray-700 mb-4">
                Contact our support team to discuss custom pricing, additional credits, or enterprise solutions tailored to your needs.
              </p>
              <button 
                onClick={() => window.location.href = 'mailto:support@joblomo.com?subject=Custom Plan Inquiry'}
                className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
