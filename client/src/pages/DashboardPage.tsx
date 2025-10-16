import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Welcome, {user?.name}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Manage your profile information</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{user?.role === 'employer' ? 'Posted Jobs' : 'Applications'}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {user?.role === 'employer' ? 'View your job postings' : 'Track your applications'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">Update your preferences</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
