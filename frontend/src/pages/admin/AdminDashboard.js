import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../App';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Users, Calendar, FileText, Briefcase, DollarSign, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const { token, API } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch admin stats', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="admin-dashboard-title">Admin Dashboard</h1>
          <p className="text-gray-600">Manage your TICSPL Hub platform</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card data-testid="admin-stat-users">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-gray-900">{stats?.total_users || 0}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="admin-stat-events">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Published Events</p>
                  <p className="text-3xl font-bold text-gray-900">{stats?.total_events || 0}</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="admin-stat-projects">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Projects</p>
                  <p className="text-3xl font-bold text-gray-900">{stats?.total_projects || 0}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <Briefcase className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="admin-stat-orders">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Orders</p>
                  <p className="text-3xl font-bold text-gray-900">{stats?.total_orders || 0}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="admin-stat-revenue">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">₹{stats?.total_revenue?.toFixed(2) || 0}</p>
                </div>
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/admin/events">
            <Button variant="outline" className="w-full justify-start h-auto py-4" data-testid="admin-nav-events">
              <Calendar className="mr-3 h-5 w-5" />
              <div className="text-left">
                <p className="font-semibold">Manage Events</p>
                <p className="text-xs text-gray-500">Create and manage events</p>
              </div>
            </Button>
          </Link>

          <Link to="/admin/documents">
            <Button variant="outline" className="w-full justify-start h-auto py-4" data-testid="admin-nav-documents">
              <FileText className="mr-3 h-5 w-5" />
              <div className="text-left">
                <p className="font-semibold">Manage Documents</p>
                <p className="text-xs text-gray-500">Upload and organize documents</p>
              </div>
            </Button>
          </Link>

          <Link to="/admin/projects">
            <Button variant="outline" className="w-full justify-start h-auto py-4" data-testid="admin-nav-projects">
              <Briefcase className="mr-3 h-5 w-5" />
              <div className="text-left">
                <p className="font-semibold">Manage Projects</p>
                <p className="text-xs text-gray-500">Review and assign projects</p>
              </div>
            </Button>
          </Link>

          <Link to="/admin/users">
            <Button variant="outline" className="w-full justify-start h-auto py-4" data-testid="admin-nav-users">
              <Users className="mr-3 h-5 w-5" />
              <div className="text-left">
                <p className="font-semibold">Manage Users</p>
                <p className="text-xs text-gray-500">User roles and permissions</p>
              </div>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;