import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../App';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Badge } from '../../components/ui/badge';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

const AdminEvents = () => {
  const { token, API } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    start_at: '',
    end_at: '',
    capacity: 100,
    banner_url: ''
  });
  const [ticketTypes, setTicketTypes] = useState([]);

  const addTicketType = () => {
    setTicketTypes([...ticketTypes, { name: '', price: 0, currency: 'INR', qty_available: 50 }]);
  };

  const removeTicketType = (index) => {
    const ticket = ticketTypes[index];
    if (ticket.id) {
      // If ticket has ID, mark for deletion
      setTicketTypes(ticketTypes.map((t, i) => 
        i === index ? { ...t, _delete: true } : t
      ));
    } else {
      // If new ticket, remove from array
      setTicketTypes(ticketTypes.filter((_, i) => i !== index));
    }
  };

  const updateTicketType = (index, field, value) => {
    const updated = ticketTypes.map((ticket, i) => 
      i === index ? { ...ticket, [field]: value } : ticket
    );
    setTicketTypes(updated);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${API}/events`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(response.data);
    } catch (error) {
      console.error('Failed to fetch events', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Update event
      await axios.put(`${API}/events/${editingEvent.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Handle ticket types
      for (const ticket of ticketTypes) {
        if (ticket._delete && ticket.id) {
          // Delete existing ticket type
          await axios.delete(`${API}/events/${editingEvent.id}/ticket-types/${ticket.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } else if (!ticket._delete) {
          if (ticket.id) {
            // Update existing ticket type
            await axios.put(`${API}/events/${editingEvent.id}/ticket-types/${ticket.id}`, {
              name: ticket.name,
              price: ticket.price,
              currency: ticket.currency,
              qty_available: ticket.qty_available
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
          } else if (ticket.name.trim()) {
            // Create new ticket type
            await axios.post(`${API}/events/${editingEvent.id}/ticket-types`, {
              name: ticket.name,
              price: ticket.price,
              currency: ticket.currency,
              qty_available: ticket.qty_available
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
          }
        }
      }
      
      toast.success('Event updated successfully');
      setShowDialog(false);
      resetForm();
      fetchEvents();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await axios.delete(`${API}/events/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Event deleted');
      fetchEvents();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleUpdateStatus = async (eventId, status) => {
    try {
      await axios.patch(`${API}/events/${eventId}/status?status=${status}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Status updated');
      fetchEvents();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      location: '',
      start_at: '',
      end_at: '',
      capacity: 100,
      banner_url: ''
    });
    setTicketTypes([]);
    setEditingEvent(null);
  };

  const openEditDialog = async (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      location: event.location,
      start_at: event.start_at,
      end_at: event.end_at,
      capacity: event.capacity,
      banner_url: event.banner_url || ''
    });
    
    // Fetch existing ticket types
    try {
      const response = await axios.get(`${API}/events/${event.id}/ticket-types`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTicketTypes(response.data.length > 0 ? response.data : [
        { name: 'General Registration', price: 0, currency: 'INR', qty_available: 100 }
      ]);
    } catch (error) {
      console.error('Failed to fetch ticket types', error);
      setTicketTypes([{ name: 'General Registration', price: 0, currency: 'INR', qty_available: 100 }]);
    }
    
    setShowDialog(true);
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="admin-events-title">Manage Events</h1>
            <p className="text-gray-600">Create and manage platform events</p>
          </div>
          <Link to="/admin/events/new">
            <Button data-testid="create-event-btn">
              <Plus className="w-4 h-4 mr-2" />
              Create Event
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <Card key={event.id} className="card-hover" data-testid={`admin-event-${event.id}`}>
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <CardTitle className="text-lg">{event.title}</CardTitle>
                  <Badge className={`status-${event.status.toLowerCase()}`}>{event.status}</Badge>
                </div>
                <CardDescription>{event.location}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
                  <div className="flex gap-2 flex-wrap">
                    {event.status === 'DRAFT' && (
                      <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(event.id, 'PUBLISHED')}>
                        Publish
                      </Button>
                    )}
                    {event.status === 'PUBLISHED' && (
                      <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(event.id, 'ARCHIVED')}>
                        Archive
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => openEditDialog(event)}>
                      <Pencil className="w-3 h-3 mr-1" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600" onClick={() => handleDelete(event.id)}>
                      <Trash2 className="w-3 h-3 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Event</DialogTitle>
              <DialogDescription>Update event details</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input id="title" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea id="description" rows={4} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required />
              </div>
              <div>
                <Label htmlFor="location">Location *</Label>
                <Input id="location" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_at">Start Date *</Label>
                  <Input id="start_at" type="datetime-local" value={formData.start_at} onChange={(e) => setFormData({...formData, start_at: e.target.value})} required />
                </div>
                <div>
                  <Label htmlFor="end_at">End Date *</Label>
                  <Input id="end_at" type="datetime-local" value={formData.end_at} onChange={(e) => setFormData({...formData, end_at: e.target.value})} required />
                </div>
              </div>
              <div>
                <Label htmlFor="capacity">Capacity *</Label>
                <Input id="capacity" type="number" min="1" value={formData.capacity} onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})} required />
              </div>
              
              {/* Ticket Types Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-semibold">Ticket Types</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addTicketType}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Ticket Type
                  </Button>
                </div>
                
                {ticketTypes.filter(t => !t._delete).map((ticket, index) => (
                  <div key={ticket.id || index} className="border rounded-lg p-3 space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium text-sm">Ticket Type {index + 1}</h4>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTicketType(ticketTypes.indexOf(ticket))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">Name *</Label>
                        <Input
                          placeholder="e.g., General Registration"
                          value={ticket.name}
                          onChange={(e) => updateTicketType(ticketTypes.indexOf(ticket), 'name', e.target.value)}
                          className="h-8 text-sm"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Quantity *</Label>
                        <Input
                          type="number"
                          min="1"
                          value={ticket.qty_available}
                          onChange={(e) => updateTicketType(ticketTypes.indexOf(ticket), 'qty_available', parseInt(e.target.value))}
                          className="h-8 text-sm"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-xs">Price *</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={ticket.price}
                          onChange={(e) => updateTicketType(ticketTypes.indexOf(ticket), 'price', parseFloat(e.target.value) || 0)}
                          className="h-8 text-sm"
                          required
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Currency</Label>
                        <select
                          value={ticket.currency}
                          onChange={(e) => updateTicketType(ticketTypes.indexOf(ticket), 'currency', e.target.value)}
                          className="h-8 w-full rounded-md border border-input bg-background px-2 text-sm"
                        >
                          <option value="INR">INR</option>
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <div className="text-xs text-gray-600">
                          {ticket.currency} {ticket.price?.toFixed(2) || '0.00'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button type="submit" className="w-full">Update Event</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminEvents;