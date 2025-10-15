# Social Login Implementation Guide

## Overview
The login page now supports multiple authentication methods:
1. **Email/Password** - Traditional login
2. **OTP-based Login** - Phone number verification
3. **Google OAuth** - Sign in with Google
4. **LinkedIn OAuth** - Sign in with LinkedIn

## Current Status

### ✅ Frontend Implementation (Completed)
- Login mode tabs (Email/OTP)
- Email/Password form
- OTP phone number input and verification UI
- Google login button
- LinkedIn login button
- Responsive design
- Loading states and error handling

### 🔧 Backend Implementation (To Be Completed)

## Setup Instructions

### 1. Google OAuth Setup

#### Step 1: Create Google OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Configure OAuth consent screen
6. Add authorized redirect URIs:
   - Development: `http://localhost:4000/auth/google/callback`
   - Production: `https://yourdomain.com/auth/google/callback`

#### Step 2: Add Environment Variables
```env
# .env file in backend
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback
```

#### Step 3: Install Required Packages
```bash
cd backend
npm install passport passport-google-oauth20
```

#### Step 4: Backend Implementation
Create `backend/src/auth/strategies/google.strategy.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.get('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { name, emails, photos } = profile;
    const user = {
      email: emails[0].value,
      name: `${name.givenName} ${name.familyName}`,
      avatar: photos[0].value,
      provider: 'google',
    };
    done(null, user);
  }
}
```

### 2. LinkedIn OAuth Setup

#### Step 1: Create LinkedIn App
1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Create a new app
3. Add redirect URLs:
   - Development: `http://localhost:4000/auth/linkedin/callback`
   - Production: `https://yourdomain.com/auth/linkedin/callback`

#### Step 2: Add Environment Variables
```env
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
LINKEDIN_CALLBACK_URL=http://localhost:4000/auth/linkedin/callback
```

#### Step 3: Install Required Package
```bash
npm install passport-linkedin-oauth2
```

#### Step 4: Backend Implementation
Create `backend/src/auth/strategies/linkedin.strategy.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-linkedin-oauth2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LinkedInStrategy extends PassportStrategy(Strategy, 'linkedin') {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.get('LINKEDIN_CLIENT_ID'),
      clientSecret: configService.get('LINKEDIN_CLIENT_SECRET'),
      callbackURL: configService.get('LINKEDIN_CALLBACK_URL'),
      scope: ['r_emailaddress', 'r_liteprofile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: Function,
  ): Promise<any> {
    const { name, emails, photos } = profile;
    const user = {
      email: emails[0].value,
      name: `${name.givenName} ${name.familyName}`,
      avatar: photos[0],
      provider: 'linkedin',
    };
    done(null, user);
  }
}
```

### 3. OTP-based Authentication Setup

#### Step 1: Choose SMS Provider
Options:
- **Twilio** (Recommended)
- **AWS SNS**
- **Firebase Auth**
- **MSG91** (India-focused)

#### Step 2: Twilio Setup (Example)
```bash
npm install twilio
```

#### Step 3: Add Environment Variables
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
```

#### Step 4: Backend Implementation
Create `backend/src/auth/otp.service.ts`:
```typescript
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as twilio from 'twilio';

@Injectable()
export class OtpService {
  private twilioClient;

  constructor(private configService: ConfigService) {
    this.twilioClient = twilio(
      this.configService.get('TWILIO_ACCOUNT_SID'),
      this.configService.get('TWILIO_AUTH_TOKEN'),
    );
  }

  async sendOTP(phoneNumber: string): Promise<string> {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in Redis/Database with expiry (5 minutes)
    // await this.cacheManager.set(`otp:${phoneNumber}`, otp, 300);

    await this.twilioClient.messages.create({
      body: `Your Joblomo verification code is: ${otp}`,
      from: this.configService.get('TWILIO_PHONE_NUMBER'),
      to: phoneNumber,
    });

    return otp;
  }

  async verifyOTP(phoneNumber: string, otp: string): Promise<boolean> {
    // Retrieve stored OTP from Redis/Database
    // const storedOtp = await this.cacheManager.get(`otp:${phoneNumber}`);
    // return storedOtp === otp;
    return true;
  }
}
```

### 4. Auth Controller Routes

Add to `backend/src/auth/auth.controller.ts`:
```typescript
@Get('google')
@UseGuards(AuthGuard('google'))
async googleAuth() {
  // Initiates Google OAuth flow
}

@Get('google/callback')
@UseGuards(AuthGuard('google'))
async googleAuthCallback(@Req() req, @Res() res) {
  // Handle Google OAuth callback
  const token = await this.authService.socialLogin(req.user);
  res.redirect(`http://localhost:3000/auth/callback?token=${token}`);
}

@Get('linkedin')
@UseGuards(AuthGuard('linkedin'))
async linkedinAuth() {
  // Initiates LinkedIn OAuth flow
}

@Get('linkedin/callback')
@UseGuards(AuthGuard('linkedin'))
async linkedinAuthCallback(@Req() req, @Res() res) {
  // Handle LinkedIn OAuth callback
  const token = await this.authService.socialLogin(req.user);
  res.redirect(`http://localhost:3000/auth/callback?token=${token}`);
}

@Post('otp/send')
async sendOTP(@Body() body: { phoneNumber: string }) {
  await this.otpService.sendOTP(body.phoneNumber);
  return { message: 'OTP sent successfully' };
}

@Post('otp/verify')
async verifyOTP(@Body() body: { phoneNumber: string; otp: string }) {
  const isValid = await this.otpService.verifyOTP(body.phoneNumber, body.otp);
  if (!isValid) {
    throw new UnauthorizedException('Invalid OTP');
  }
  const token = await this.authService.otpLogin(body.phoneNumber);
  return { token };
}
```

### 5. Frontend API Integration

Update `lib/api.ts`:
```typescript
// Add these methods to ApiClient class

async sendOTP(phoneNumber: string) {
  return this.request('/auth/otp/send', {
    method: 'POST',
    body: JSON.stringify({ phoneNumber }),
  });
}

async verifyOTP(phoneNumber: string, otp: string) {
  return this.request('/auth/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ phoneNumber, otp }),
  });
}
```

Update `pages/login.tsx` handlers:
```typescript
const handleSendOTP = async () => {
  if (!phone) {
    setError('Please enter your phone number');
    return;
  }
  
  setLoading(true);
  setError('');
  
  try {
    await api.sendOTP(phone);
    setOtpSent(true);
  } catch (err: any) {
    setError(err.message || 'Failed to send OTP');
  } finally {
    setLoading(false);
  }
};

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    if (loginMode === 'email') {
      await login(email, password);
    } else {
      const response = await api.verifyOTP(phone, otp);
      localStorage.setItem('token', response.token);
      window.location.href = '/';
    }
  } catch (err: any) {
    setError(err.message || 'Login failed');
  } finally {
    setLoading(false);
  }
};

const handleGoogleLogin = () => {
  window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/google`;
};

const handleLinkedInLogin = () => {
  window.location.href = `${process.env.NEXT_PUBLIC_API_URL}/auth/linkedin`;
};
```

### 6. OAuth Callback Handler

Create `pages/auth/callback.tsx`:
```typescript
import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function AuthCallback() {
  const router = useRouter();
  const { token } = router.query;

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token as string);
      router.push('/');
    }
  }, [token, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">Completing sign in...</p>
      </div>
    </div>
  );
}
```

## Security Considerations

1. **OTP Storage**: Use Redis with TTL for OTP storage
2. **Rate Limiting**: Implement rate limiting for OTP requests
3. **HTTPS**: Always use HTTPS in production
4. **Token Security**: Use secure, httpOnly cookies for tokens
5. **CSRF Protection**: Implement CSRF tokens for OAuth flows
6. **Phone Validation**: Validate phone numbers before sending OTP
7. **OTP Expiry**: Set OTP expiry to 5 minutes
8. **Max Attempts**: Limit OTP verification attempts

## Testing

### Test Accounts
- **Google**: Use your personal Google account
- **LinkedIn**: Use your LinkedIn account
- **OTP**: Use Twilio test credentials for development

### Test Flow
1. Click "Continue with Google" → Should redirect to Google
2. Click "Continue with LinkedIn" → Should redirect to LinkedIn
3. Switch to OTP tab → Enter phone → Receive OTP → Verify

## Cost Considerations

### Twilio Pricing (Approximate)
- SMS: $0.0075 per message (US)
- Phone verification: $0.05 per verification

### Alternatives
- **Firebase Auth**: Free tier available
- **AWS SNS**: Pay as you go
- **MSG91**: India-focused, competitive pricing

## Next Steps

1. ✅ Frontend UI completed
2. ⏳ Set up Google OAuth credentials
3. ⏳ Set up LinkedIn OAuth credentials
4. ⏳ Choose and configure SMS provider
5. ⏳ Implement backend OAuth strategies
6. ⏳ Implement OTP service
7. ⏳ Add auth routes to controller
8. ⏳ Test all login methods
9. ⏳ Add error handling and rate limiting
10. ⏳ Deploy and configure production URLs

## Support

For issues or questions:
- Google OAuth: https://developers.google.com/identity/protocols/oauth2
- LinkedIn OAuth: https://docs.microsoft.com/en-us/linkedin/shared/authentication/authentication
- Twilio: https://www.twilio.com/docs/sms
