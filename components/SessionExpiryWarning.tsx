import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { AUTH_CONFIG } from '../config/auth.config';

export default function SessionExpiryWarning() {
  const { user, logout } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    if (!user) return;

    const checkSessionExpiry = () => {
      const tokenExpiry = localStorage.getItem('tokenExpiry');
      if (!tokenExpiry) return;

      const expiryTime = parseInt(tokenExpiry, 10);
      const currentTime = Date.now();
      const timeLeft = expiryTime - currentTime;

      // Show warning if less than SESSION_WARNING_TIME remains
      if (timeLeft > 0 && timeLeft <= AUTH_CONFIG.SESSION_WARNING_TIME) {
        setShowWarning(true);
        
        // Format time remaining
        const minutes = Math.floor(timeLeft / (60 * 1000));
        const seconds = Math.floor((timeLeft % (60 * 1000)) / 1000);
        setTimeRemaining(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      } else if (timeLeft <= 0) {
        // Session expired - force logout
        logout();
      } else {
        setShowWarning(false);
      }
    };

    // Check immediately
    checkSessionExpiry();

    // Check every 10 seconds
    const interval = setInterval(checkSessionExpiry, 10000);

    return () => clearInterval(interval);
  }, [user, logout]);

  if (!showWarning || !user) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-yellow-50 border-2 border-yellow-400 rounded-lg shadow-xl p-4 max-w-sm animate-pulse">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="text-sm font-bold text-yellow-900 mb-1">
            ⚠️ Session Expiring Soon
          </h3>
          <p className="text-sm text-yellow-800 mb-2">
            Your session will expire in <strong>{timeRemaining}</strong> minutes.
          </p>
          <p className="text-xs text-yellow-700">
            Please save your work. You'll be logged out automatically.
          </p>
        </div>
        <button
          onClick={() => setShowWarning(false)}
          className="flex-shrink-0 text-yellow-600 hover:text-yellow-800"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
