# Security Features

## Session Management & Authentication

### Overview
This application implements secure session management to prevent unauthorized access after server restarts or extended periods of inactivity.

### Key Security Features

#### 1. **Session Expiration**
- **Default Timeout**: 24 hours
- Sessions automatically expire after the configured timeout period
- Users are forced to re-login after session expiration
- Prevents automatic login on browser restore after server restarts

#### 2. **Token Validation**
- Tokens are validated on every app load
- Expired tokens are automatically removed from localStorage
- Backend verification ensures token authenticity

#### 3. **Session Expiry Warning**
- Users receive a warning 5 minutes before session expiration
- Real-time countdown display
- Allows users to save their work before automatic logout

### Configuration

Session timeout can be configured in `config/auth.config.ts`:

```typescript
export const AUTH_CONFIG = {
  // Session timeout in milliseconds
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  
  // Warning time before expiry
  SESSION_WARNING_TIME: 5 * 60 * 1000, // 5 minutes
};
```

### Recommended Timeout Settings

| Use Case | Recommended Timeout | Configuration |
|----------|-------------------|---------------|
| **High Security** (Banking, Healthcare) | 15-30 minutes | `15 * 60 * 1000` |
| **Standard Security** (Corporate Apps) | 1-4 hours | `1 * 60 * 60 * 1000` |
| **Low Security** (Public Content) | 24 hours | `24 * 60 * 60 * 1000` |
| **Development/Testing** | 30 minutes | `30 * 60 * 1000` |

### How It Works

#### Login Flow
1. User logs in with credentials
2. Backend returns JWT token
3. Frontend stores token + expiry timestamp in localStorage
4. User is redirected to dashboard

#### Session Validation Flow
1. On app load, check if token exists
2. Verify token hasn't expired (client-side check)
3. If expired → Clear storage and redirect to login
4. If valid → Verify with backend API
5. If backend validation fails → Clear storage and redirect to login

#### Session Expiry Flow
1. Background timer checks session expiry every 10 seconds
2. When 5 minutes remain → Show warning notification
3. When session expires → Automatic logout
4. User must re-login to continue

### Security Best Practices

✅ **Implemented:**
- Client-side token expiration validation
- Automatic session cleanup on expiry
- Secure token storage in localStorage
- Session warning before expiry
- Token removal on logout

🔒 **Additional Recommendations:**
- Use HTTPS in production
- Implement token refresh mechanism (optional)
- Add server-side session invalidation
- Consider using httpOnly cookies for tokens
- Implement rate limiting on login endpoints
- Add multi-factor authentication (MFA)

### Testing Session Expiry

To test session expiry quickly, modify `config/auth.config.ts`:

```typescript
// Test with 2-minute session
SESSION_TIMEOUT: 2 * 60 * 1000, // 2 minutes
SESSION_WARNING_TIME: 30 * 1000, // 30 seconds warning
```

### Troubleshooting

**Issue**: Users getting logged out unexpectedly
- **Solution**: Check if `SESSION_TIMEOUT` is too short
- **Solution**: Verify system clock is accurate

**Issue**: Session persists after server restart
- **Solution**: Ensure `tokenExpiry` is being set in localStorage
- **Solution**: Clear browser cache and localStorage

**Issue**: Warning not showing
- **Solution**: Verify `SessionExpiryWarning` component is imported in `_app.tsx`
- **Solution**: Check browser console for errors

### Migration from Old Sessions

If users have old sessions without expiry timestamps:
1. Old tokens without `tokenExpiry` will be rejected
2. Users will be automatically logged out
3. Users must re-login to create new session with expiry

This is the expected behavior and ensures all sessions are secure.

---

**Last Updated**: October 2025
**Version**: 1.0.0
