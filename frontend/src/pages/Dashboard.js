import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Calendar, Ticket, FileText, Briefcase, MessageSquare, Plus, TrendingUp } from 'lucide-react';
import { Badge } from '../components/ui/badge';

const Dashboard = () => {
  const { user, token, API } = useContext(AuthContext);
  const [stats, setStats] = useState({
    events: 0,
    tickets: 0,
    documents: 0,
    projects: 0,
    messages: 0
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      
      const [eventsRes, ticketsRes, docsRes, projectsRes, threadsRes] = await Promise.all([
        axios.get(`${API}/events?status=PUBLISHED`, { headers }),
        axios.get(`${API}/tickets`, { headers }),
        axios.get(`${API}/documents`, { headers }),
        axios.get(`${API}/projects`, { headers }),
        axios.get(`${API}/messages/threads`, { headers })
      ]);

      setStats({
        events: eventsRes.data.length,
        tickets: ticketsRes.data.length,
        documents: docsRes.data.length,
        projects: projectsRes.data.length,
        messages: threadsRes.data.length
      });

      setRecentEvents(eventsRes.data.slice(0, 3));
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="dashboard-title">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">Here's what's happening with your account</p>
        </div>

        {/* Stats Cards - Liquid Style - Clickable */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Link to="/events">
            <div className="liquid-card liquid-card-hover cursor-pointer" data-testid="stat-events">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Events</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.events}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl flex items-center justify-center shadow-lg">
                    <Calendar className="w-7 h-7 text-white" />
                  </div>
                </div>
              </CardContent>
            </div>
          </Link>

          <Link to="/tickets">
            <div className="liquid-card liquid-card-hover cursor-pointer" data-testid="stat-tickets">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">My Tickets</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.tickets}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-green-600 rounded-3xl flex items-center justify-center shadow-lg">
                    <Ticket className="w-7 h-7 text-white" />
                  </div>
                </div>
              </CardContent>
            </div>
          </Link>

          <Link to="/documents">
            <div className="liquid-card liquid-card-hover cursor-pointer" data-testid="stat-documents">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Documents</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.documents}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-3xl flex items-center justify-center shadow-lg">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                </div>
              </CardContent>
            </div>
          </Link>

          <Link to="/projects">
            <div className="liquid-card liquid-card-hover cursor-pointer" data-testid="stat-projects">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Projects</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.projects}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl flex items-center justify-center shadow-lg">
                    <Briefcase className="w-7 h-7 text-white" />
                  </div>
                </div>
              </CardContent>
            </div>
          </Link>

          <Link to="/messages">
            <div className="liquid-card liquid-card-hover cursor-pointer" data-testid="stat-messages">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Messages</p>
                    <p className="text-3xl font-bold text-gray-900">{stats.messages}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-pink-600 rounded-3xl flex items-center justify-center shadow-lg">
                    <MessageSquare className="w-7 h-7 text-white" />
                  </div>
                </div>
              </CardContent>
            </div>
          </Link>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="liquid-card">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with common tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/events">
                <Button variant="outline" className="w-full justify-start" data-testid="quick-action-browse-events">
                  <Calendar className="mr-2 h-4 w-4" />
                  Browse Events
                </Button>
              </Link>
              <Link to="/projects/new">
                <Button variant="outline" className="w-full justify-start" data-testid="quick-action-new-project">
                  <Plus className="mr-2 h-4 w-4" />
                  Submit New Project
                </Button>
              </Link>
              <Link to="/documents">
                <Button variant="outline" className="w-full justify-start" data-testid="quick-action-view-documents">
                  <FileText className="mr-2 h-4 w-4" />
                  View Documents
                </Button>
              </Link>
              <Link to="/tickets">
                <Button variant="outline" className="w-full justify-start" data-testid="quick-action-my-tickets">
                  <Ticket className="mr-2 h-4 w-4" />
                  My Tickets
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="liquid-card">
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Events you might be interested in</CardDescription>
            </CardHeader>
            <CardContent>
              {recentEvents.length === 0 ? (
                <p className="text-sm text-gray-500">No upcoming events</p>
              ) : (
                <div className="space-y-3">
                  {recentEvents.map(event => (
                    <Link to={`/events/${event.id}`} key={event.id}>
                      <div className="p-4 glass rounded-2xl hover:shadow-lg transition-all duration-300" data-testid={`event-${event.id}`}>
                        <h4 className="font-semibold text-sm mb-1">{event.title}</h4>
                        <p className="text-xs text-gray-600">{event.location}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(event.start_at).toLocaleDateString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;