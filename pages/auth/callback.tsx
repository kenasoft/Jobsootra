import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '../../lib/api';

export default function AuthCallback() {
  const router = useRouter();
  const { token } = router.query;
  const [error, setError] = useState('');

  useEffect(() => {
    const handleAuth = async () => {
      if (token && typeof token === 'string') {
        try {
          console.log('🔐 Google OAuth Callback - Token received:', token.substring(0, 20) + '...');
          
          // Store the token
          localStorage.setItem('token', token);
          console.log('✅ Token stored in localStorage');
          
          // Fetch user profile to verify token and get user data
          console.log('📡 Fetching user profile...');
          const userData = await api.getProfile();
          console.log('✅ User data fetched:', {
            id: userData.id,
            email: userData.email,
            role: userData.role,
            name: userData.name
          });
          
          // Redirect based on user role
          const redirectPath = getRedirectPath(userData.role);
          console.log('🚀 Redirecting to:', redirectPath);
          
          // Use router.push for client-side navigation
          await router.push(redirectPath);
        } catch (err: any) {
          console.error('❌ Auth callback error:', err);
          console.error('Error details:', {
            message: err.message,
            response: err.response?.data,
            status: err.response?.status
          });
          localStorage.removeItem('token');
          setError(err.message || 'Failed to complete sign in. Please try again.');
        }
      } else if (router.isReady && !token) {
        // If router is ready but no token, something went wrong
        console.error('❌ No token received in callback');
        setError('No authentication token received. Please try logging in again.');
      }
    };

    if (router.isReady) {
      handleAuth();
    }
  }, [token, router.isReady, router]);

  const getRedirectPath = (role: string): string => {
    switch (role) {
      case 'SUPER_ADMIN':
        return '/admin/dashboard';
      case 'CAREER_ADVISOR':
        return '/advisor/dashboard';
      case 'COMPANY_ADMIN':
        return '/company/dashboard';
      case 'HR':
        return '/hr/dashboard';
      case 'CANDIDATE':
        return '/candidate/dashboard';
      default:
        return '/';
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Authentication Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/login')}
            className="px-6 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-teal-500 mx-auto mb-4"></div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Completing sign in...</h2>
        <p className="text-gray-600">Please wait while we log you in</p>
      </div>
    </div>
  );
}
