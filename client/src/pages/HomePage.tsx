import { Link } from 'react-router-dom';
import { Search, Briefcase, Users, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-6">
              Find Your Dream Job Today
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Thousands of jobs in technology, marketing, customer support and more
            </p>
            
            <div className="flex gap-2 max-w-2xl mx-auto">
              <Input
                placeholder="Job title or keyword"
                className="bg-white text-black"
              />
              <Input
                placeholder="Location"
                className="bg-white text-black"
              />
              <Button size="lg" variant="secondary">
                <Search className="h-5 w-5 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Jobsootra?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Briefcase className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Thousands of Jobs</CardTitle>
                <CardDescription>
                  Access a wide range of job opportunities across various industries
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Top Companies</CardTitle>
                <CardDescription>
                  Connect with leading employers and startups looking for talent
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Career Growth</CardTitle>
                <CardDescription>
                  Find opportunities that match your skills and career goals
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of job seekers and employers on Jobsootra
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/register">
              <Button size="lg">Create Account</Button>
            </Link>
            <Link to="/jobs">
              <Button size="lg" variant="outline">Browse Jobs</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
