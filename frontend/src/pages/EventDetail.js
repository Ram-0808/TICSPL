import React, { useContext, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Calendar, MapPin, Users, Clock, ArrowLeft, Ticket } from 'lucide-react';
import { toast } from 'sonner';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, API } = useContext(AuthContext);
  const [event, setEvent] = useState(null);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [eventRes, ticketTypesRes] = await Promise.all([
        axios.get(`${API}/events/${id}`, { headers }),
        axios.get(`${API}/events/${id}/ticket-types`, { headers })
      ]);
      setEvent(eventRes.data);
      setTicketTypes(ticketTypesRes.data);
    } catch (error) {
      console.error('Failed to fetch event details', error);
      toast.error('Failed to load event details');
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

  if (!event) {
    return (
      <div>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">Event not found</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={() => navigate('/events')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Events
        </Button>

        <div className="h-64 bg-gradient-to-br from-orange-500 to-blue-600 rounded-xl flex items-center justify-center mb-8">
          <Calendar className="w-24 h-24 text-white opacity-80" />
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4" data-testid="event-detail-title">{event.title}</h1>
          <div className="flex flex-wrap gap-4 text-gray-600">
            <div className="flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              {event.location}
            </div>
            <div className="flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              {new Date(event.start_at).toLocaleString()}
            </div>
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Capacity: {event.capacity}
            </div>
          </div>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle>About This Event</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ticket Types</CardTitle>
            <CardDescription>Select a ticket type to proceed with purchase</CardDescription>
          </CardHeader>
          <CardContent>
            {ticketTypes.length === 0 ? (
              <p className="text-gray-500">No tickets available</p>
            ) : (
              <div className="space-y-4">
                {ticketTypes.map(ticket => (
                  <div
                    key={ticket.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition"
                    data-testid={`ticket-type-${ticket.id}`}
                  >
                    <div>
                      <h3 className="font-semibold text-lg">{ticket.name}</h3>
                      <p className="text-sm text-gray-600">
                        Available: {ticket.qty_available} tickets
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {ticket.currency} {ticket.price.toFixed(2)}
                      </p>
                      <Button
                        onClick={() => navigate(`/checkout/${event.id}?ticketType=${ticket.id}`)}
                        disabled={ticket.qty_available === 0}
                        className="mt-2"
                        data-testid={`buy-ticket-${ticket.id}`}
                      >
                        {ticket.qty_available === 0 ? 'Sold Out' : 'Buy Tickets'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EventDetail;