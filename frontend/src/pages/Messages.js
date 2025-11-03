import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { MessageSquare, ChevronRight } from 'lucide-react';
import { Badge } from '../components/ui/badge';

const Messages = () => {
  const { token, API } = useContext(AuthContext);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchThreads();
  }, []);

  const fetchThreads = async () => {
    try {
      const response = await axios.get(`${API}/messages/threads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setThreads(response.data);
    } catch (error) {
      console.error('Failed to fetch message threads', error);
    } finally {
      setLoading(false);
    }
  };

  const getRelatedTypeBadge = (type) => {
    const colors = {
      PROJECT: 'bg-indigo-100 text-indigo-700',
      EVENT: 'bg-blue-100 text-blue-700',
      GENERAL: 'bg-gray-100 text-gray-700'
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="messages-title">Messages</h1>
          <p className="text-gray-600">Your conversations with the TICSPL team</p>
        </div>

        {threads.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No message threads yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {threads.map(thread => (
              <Link to={`/messages/${thread.id}`} key={thread.id}>
                <Card className="hover:shadow-md transition card-hover" data-testid={`thread-${thread.id}`}>
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <MessageSquare className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-lg truncate">{thread.subject}</h3>
                            <Badge className={getRelatedTypeBadge(thread.related_type)}>
                              {thread.related_type}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500">
                            {thread.participants.length} participant(s)
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Created {new Date(thread.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;