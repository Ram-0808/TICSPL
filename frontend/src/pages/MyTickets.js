import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Ticket, Download, Calendar, User } from 'lucide-react';
import { Badge } from '../components/ui/badge';

const MyTickets = () => {
  const { token, API } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState({});
  const [ticketTypes, setTicketTypes] = useState({});
  const [eventTickets, setEventTickets] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`${API}/tickets`, { headers });
      setTickets(response.data);

      // Fetch all events
      const eventsRes = await axios.get(`${API}/events`, { headers });
      const eventData = {};
      eventsRes.data.forEach(e => {
        eventData[e.id] = e;
      });
      setEvents(eventData);

      // Fetch ticket types for each event
      const ticketTypeData = {};
      for (const event of eventsRes.data) {
        const ttRes = await axios.get(`${API}/events/${event.id}/ticket-types`, { headers });
        ttRes.data.forEach(tt => {
          ticketTypeData[tt.id] = tt;
        });
      }
      setTicketTypes(ticketTypeData);

      // Group tickets by event
      const eventTicketGroups = {};
      response.data.forEach(ticket => {
        const ticketType = ticketTypeData[ticket.ticket_type_id];
        if (ticketType) {
          const eventId = ticketType.event_id;
          if (!eventTicketGroups[eventId]) {
            eventTicketGroups[eventId] = [];
          }
          eventTicketGroups[eventId].push(ticket);
        }
      });
      setEventTickets(eventTicketGroups);
    } catch (error) {
      console.error('Failed to fetch tickets', error);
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="my-tickets-title">My Tickets</h1>
          <p className="text-gray-600">View and download your event tickets</p>
        </div>

        {tickets.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">You don't have any tickets yet</p>
              <Button onClick={() => window.location.href = '/events'}>Browse Events</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(eventTickets).map(([eventId, eventTicketList]) => {
              const event = events[eventId];
              if (!event) return null;

              return (
                <Card key={eventId} className="overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-xl">{event.title}</CardTitle>
                        <CardDescription className="mt-1">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {new Date(event.start_at).toLocaleDateString()} • {event.location}
                        </CardDescription>
                      </div>
                      <Badge className="bg-blue-100 text-blue-700">
                        {eventTicketList.length} Ticket{eventTicketList.length > 1 ? 's' : ''}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      {eventTicketList.map(ticket => {
                        const ticketType = ticketTypes[ticket.ticket_type_id] || {};
                        return (
                          <div key={ticket.id} className="border rounded-lg p-4 bg-gray-50">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-medium">{ticket.attendee_name}</p>
                                <p className="text-sm text-gray-600">{ticketType.name}</p>
                              </div>
                              {ticket.checked_in_at ? (
                                <Badge className="bg-green-100 text-green-700 text-xs">Checked In</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">Pending</Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 mb-3">{ticket.attendee_email}</p>
                            {ticket.qr_code && (
                              <div className="bg-white p-2 rounded border">
                                <img
                                  src={`data:image/png;base64,${ticket.qr_code}`}
                                  alt="QR Code"
                                  className="w-20 h-20 mx-auto"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <Button variant="outline" className="w-full mt-4">
                      <Download className="w-4 h-4 mr-2" />
                      Download All Tickets
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyTickets;