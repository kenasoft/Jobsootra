// Authentication Configuration

export const AUTH_CONFIG = {
  // Session timeout in milliseconds
  // Default: 24 hours (86400000 ms)
  // For testing: 30 minutes (1800000 ms)
  // For high security: 1 hour (3600000 ms)
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  
  // Session warning time (show warning before expiry)
  // Default: 5 minutes before expiry
  SESSION_WARNING_TIME: 5 * 60 * 1000, // 5 minutes
  
  // Auto-refresh token interval (optional - for future implementation)
  // Set to 0 to disable auto-refresh
  AUTO_REFRESH_INTERVAL: 0,
};

// Helper function to get session timeout in a readable format
export const getSessionTimeoutDescription = () => {
  const hours = Math.floor(AUTH_CONFIG.SESSION_TIMEOUT / (60 * 60 * 1000));
  const minutes = Math.floor((AUTH_CONFIG.SESSION_TIMEOUT % (60 * 60 * 1000)) / (60 * 1000));
  
  if (hours > 0 && minutes > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''} and ${minutes} minute${minutes > 1 ? 's' : ''}`;
  } else if (hours > 0) {
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  } else {
    return `${minutes} minute${minutes > 1 ? 's' : ''}`;
  }
};
