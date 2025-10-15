import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function AdvisorDashboard() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the new unified dashboard with sidebar and bulk upload
    router.replace('/advisor/dashboard-unified');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting to new dashboard...</p>
      </div>
    </div>
  );
}
