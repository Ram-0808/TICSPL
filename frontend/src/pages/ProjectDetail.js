import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, Briefcase, MapPin, DollarSign, Calendar, MessageSquare, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, API, user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjectDetail();
  }, [id]);

  const fetchProjectDetail = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const projectRes = await axios.get(`${API}/projects/${id}`, { headers });
      setProject(projectRes.data);

      // Find related message thread
      const threadsRes = await axios.get(`${API}/messages/threads`, { headers });
      const relatedThread = threadsRes.data.find(
        t => t.related_type === 'PROJECT' && t.related_id === id
      );
      setThread(relatedThread);
    } catch (error) {
      console.error('Failed to fetch project details', error);
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      NEW: 'bg-blue-100 text-blue-700',
      UNDER_REVIEW: 'bg-yellow-100 text-yellow-700',
      IN_PROGRESS: 'bg-indigo-100 text-indigo-700',
      ON_HOLD: 'bg-orange-100 text-orange-700',
      COMPLETED: 'bg-green-100 text-green-700',
      REJECTED: 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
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

  if (!project) {
    return (
      <div>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">Project not found</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={() => navigate('/projects')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2" data-testid="project-detail-title">{project.title}</CardTitle>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Briefcase className="w-4 h-4" />
                      <span>{project.sector}</span>
                    </div>
                  </div>
                  <Badge className={getStatusColor(project.status)}>
                    {project.status.replace('_', ' ')}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">Description</h3>
                    <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 mr-2 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Location</p>
                        <p className="font-medium">{project.location}</p>
                      </div>
                    </div>
                    {project.investment_size && (
                      <div className="flex items-start">
                        <DollarSign className="w-5 h-5 mr-2 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-600">Investment Size</p>
                          <p className="font-medium">{project.investment_size}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-start">
                      <Calendar className="w-5 h-5 mr-2 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Submitted</p>
                        <p className="font-medium">
                          {new Date(project.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <TrendingUp className="w-5 h-5 mr-2 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Last Updated</p>
                        <p className="font-medium">
                          {new Date(project.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {project.notes && (
                    <div className="pt-4 border-t border-gray-200">
                      <h3 className="font-semibold mb-2">Notes from Team</h3>
                      <p className="text-gray-700 whitespace-pre-wrap bg-blue-50 p-4 rounded-lg">
                        {project.notes}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Communication</CardTitle>
              </CardHeader>
              <CardContent>
                {thread ? (
                  <Link to={`/messages/${thread.id}`}>
                    <Button className="w-full" data-testid="view-messages-btn">
                      <MessageSquare className="w-4 h-4 mr-2" />
                      View Messages
                    </Button>
                  </Link>
                ) : (
                  <p className="text-sm text-gray-500">No message thread available</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Project Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3" />
                    <div>
                      <p className="text-sm font-medium">Submitted</p>
                      <p className="text-xs text-gray-500">
                        {new Date(project.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  {project.status !== 'NEW' && (
                    <div className="flex items-start">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3" />
                      <div>
                        <p className="text-sm font-medium">Status: {project.status.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(project.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;