import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="font-semibold">Name:</label>
              <p>{user?.name}</p>
            </div>
            <div>
              <label className="font-semibold">Email:</label>
              <p>{user?.email}</p>
            </div>
            <div>
              <label className="font-semibold">Role:</label>
              <p className="capitalize">{user?.role}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
