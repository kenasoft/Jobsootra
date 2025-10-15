// API Client for Joblomo Backend

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error: any) {
      // Handle network errors or JSON parsing errors
      if (error.message && !error.message.includes('Failed to fetch')) {
        throw error; // Re-throw if it's already a formatted error
      }
      throw new Error('Unable to connect to the server. Please check your connection and try again.');
    }
  }

  // Auth endpoints
  async register(userData: any) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: { email: string; password: string }) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  // Jobs endpoints
  async getJobs(filters?: any) {
    const queryParams = new URLSearchParams(filters).toString();
    return this.request(`/jobs${queryParams ? `?${queryParams}` : ''}`);
  }

  async getJob(id: string) {
    return this.request(`/jobs/${id}`);
  }

  async createJob(jobData: any) {
    return this.request('/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });
  }

  async updateJob(id: string, jobData: any) {
    return this.request(`/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(jobData),
    });
  }

  async updateJobStatus(id: string, status: string) {
    return this.request(`/jobs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async deleteJob(id: string) {
    return this.request(`/jobs/${id}`, {
      method: 'DELETE',
    });
  }

  // Applications endpoints
  async getApplications() {
    return this.request('/applications');
  }

  async applyToJob(applicationData: any) {
    return this.request('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  async updateApplicationStatus(id: string, status: string, notes?: string) {
    return this.request(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes }),
    });
  }

  // Companies endpoints
  async getCompanies(search?: string) {
    return this.request(`/companies${search ? `?search=${search}` : ''}`);
  }

  async getMyCompany() {
    return this.request('/companies/me');
  }

  async getCompany(id: string) {
    return this.request(`/companies/${id}`);
  }

  async createCompany(companyData: any) {
    return this.request('/companies', {
      method: 'POST',
      body: JSON.stringify(companyData),
    });
  }

  async updateCompany(id: string, companyData: any) {
    return this.request(`/companies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(companyData),
    });
  }

  async inviteHR(companyId: string, hrData: any) {
    return this.request(`/companies/${companyId}/invite-hr`, {
      method: 'POST',
      body: JSON.stringify(hrData),
    });
  }

  async updateHR(companyId: string, hrId: string, hrData: any) {
    return this.request(`/companies/${companyId}/hr/${hrId}`, {
      method: 'PATCH',
      body: JSON.stringify(hrData),
    });
  }

  // Career Advisors endpoints
  async getCareerAdvisors() {
    return this.request('/career-advisors');
  }

  async getAdvisorStats(id: string) {
    return this.request(`/career-advisors/${id}/stats`);
  }

  async getAdvisorActivities(id: string) {
    return this.request(`/career-advisors/${id}/activities`);
  }

  // Users endpoints
  async getUsers(role?: string) {
    return this.request(`/users${role ? `?role=${role}` : ''}`);
  }

  async updateUser(userData: any) {
    return this.request('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(userData),
    });
  }

  async changePassword(passwordData: { currentPassword: string; newPassword: string }) {
    return this.request('/users/change-password', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  }

  async deleteUser(id: string) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  async updateUserStatus(id: string, isActive: boolean) {
    return this.request(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async shortlistCandidate(candidateId: string, jobId: string, notes?: string) {
    return this.request('/shortlisted-candidates', {
      method: 'POST',
      body: JSON.stringify({ candidateId, jobId, notes }),
    });
  }

  async getShortlistedCandidates() {
    return this.request('/shortlisted-candidates');
  }

  async removeShortlistedCandidate(id: string) {
    return this.request(`/shortlisted-candidates/${id}`, {
      method: 'DELETE',
    });
  }

  // Candidates endpoints
  async getCandidateProfile() {
    return this.request('/candidates/me');
  }

  async updateCandidateProfile(profileData: any) {
    return this.request('/candidates/me', {
      method: 'PATCH',
      body: JSON.stringify(profileData),
    });
  }

  async uploadResume(file: File) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/candidates/resume`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload resume');
    }

    return data;
  }

  async getSkillsSuggestions(query?: string) {
    return this.request(`/candidates/skills/suggestions${query ? `?q=${query}` : ''}`);
  }

  // Saved Jobs endpoints
  async saveJob(jobId: string) {
    return this.request('/saved-jobs', {
      method: 'POST',
      body: JSON.stringify({ jobId }),
    });
  }

  async getSavedJobs() {
    return this.request('/saved-jobs');
  }

  async checkIfJobSaved(jobId: string) {
    return this.request(`/saved-jobs/check/${jobId}`);
  }

  async unsaveJob(savedJobId: string) {
    return this.request(`/saved-jobs/${savedJobId}`, {
      method: 'DELETE',
    });
  }

  // Upload endpoints
  async uploadAvatar(file: File) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/users/avatar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload avatar');
    }

    return data;
  }

  async uploadCompanyLogo(file: File) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/companies/logo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload logo');
    }

    return data;
  }

  // Subscription endpoints
  async getSubscriptionPlans() {
    return this.request('/subscriptions/plans');
  }

  async getMySubscription() {
    return this.request('/subscriptions/my-subscription');
  }

  async getUsageStats() {
    return this.request('/subscriptions/usage');
  }

  async upgradePlan(plan: string) {
    return this.request('/subscriptions/upgrade', {
      method: 'POST',
      body: JSON.stringify({ plan }),
    });
  }

  // Admin subscription endpoints
  async getAllCompanySubscriptions() {
    return this.request('/subscriptions/admin/companies');
  }

  async addCredits(companyId: string, action: string, credits: number) {
    return this.request(`/subscriptions/admin/add-credits/${companyId}`, {
      method: 'POST',
      body: JSON.stringify({ action, credits }),
    });
  }

  async setCustomLimits(companyId: string, limits: any) {
    return this.request(`/subscriptions/admin/set-limits/${companyId}`, {
      method: 'POST',
      body: JSON.stringify(limits),
    });
  }

  async extendSubscription(companyId: string, months: number) {
    return this.request(`/subscriptions/admin/extend/${companyId}`, {
      method: 'POST',
      body: JSON.stringify({ months }),
    });
  }

  async getUsageLogs(month?: number, year?: number) {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    const queryString = params.toString();
    return this.request(`/subscriptions/usage-logs${queryString ? `?${queryString}` : ''}`);
  }

  async debugUsageLogs() {
    return this.request('/subscriptions/usage-logs/debug');
  }

  // Experience endpoints
  async createExperience(experienceData: any) {
    return this.request('/candidates/me/experiences', {
      method: 'POST',
      body: JSON.stringify(experienceData),
    });
  }

  async getExperiences() {
    return this.request('/candidates/me/experiences');
  }

  async updateExperience(id: string, experienceData: any) {
    return this.request(`/candidates/me/experiences/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(experienceData),
    });
  }

  async deleteExperience(id: string) {
    return this.request(`/candidates/me/experiences/${id}`, {
      method: 'DELETE',
    });
  }

  // Education endpoints
  async createEducation(educationData: any) {
    return this.request('/candidates/me/educations', {
      method: 'POST',
      body: JSON.stringify(educationData),
    });
  }

  async getEducations() {
    return this.request('/candidates/me/educations');
  }

  async updateEducation(id: string, educationData: any) {
    return this.request(`/candidates/me/educations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(educationData),
    });
  }

  async deleteEducation(id: string) {
    return this.request(`/candidates/me/educations/${id}`, {
      method: 'DELETE',
    });
  }

  // Notifications endpoints
  async getNotifications(limit?: number) {
    const url = limit ? `/notifications?limit=${limit}` : '/notifications';
    return this.request(url);
  }

  async getUnreadNotificationsCount() {
    return this.request('/notifications/unread-count');
  }

  async markNotificationAsRead(id: string) {
    return this.request(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  }

  async markAllNotificationsAsRead() {
    return this.request('/notifications/read-all', {
      method: 'PATCH',
    });
  }

  async deleteNotification(id: string) {
    return this.request(`/notifications/${id}`, {
      method: 'DELETE',
    });
  }

  // Messages endpoints
  async sendMessage(messageData: any) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async getMyMessages() {
    return this.request('/messages');
  }

  async getConversation(userId: string) {
    return this.request(`/messages/conversation/${userId}`);
  }

  async getUnreadMessageCount() {
    return this.request('/messages/unread-count');
  }

  async markMessageAsRead(messageId: string) {
    return this.request(`/messages/${messageId}/read`, {
      method: 'PATCH',
    });
  }

  async deleteMessage(messageId: string) {
    return this.request(`/messages/${messageId}`, {
      method: 'DELETE',
    });
  }

  // Certifications endpoints
  async getCertifications() {
    return this.request('/candidates/me/certifications');
  }

  async createCertification(certificationData: any) {
    return this.request('/candidates/me/certifications', {
      method: 'POST',
      body: JSON.stringify(certificationData),
    });
  }

  async updateCertification(id: string, certificationData: any) {
    return this.request(`/candidates/me/certifications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(certificationData),
    });
  }

  async deleteCertification(id: string) {
    return this.request(`/candidates/me/certifications/${id}`, {
      method: 'DELETE',
    });
  }

  // Bulk upload jobs
  async bulkUploadJobs(file: File) {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/jobs/bulk-upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload jobs');
    }

    return data;
  }
}

export const api = new ApiClient(API_URL);
