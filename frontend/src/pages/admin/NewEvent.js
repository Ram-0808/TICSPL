import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../App';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Plus, X } from 'lucide-react';

const NewEvent = () => {
  const navigate = useNavigate();
  const { token, API } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    start_at: '',
    end_at: '',
    capacity: 100,
    banner_url: ''
  });
  const [ticketTypes, setTicketTypes] = useState([
    { name: 'General Registration', price: 0, currency: 'INR', qty_available: 100 }
  ]);

  const addTicketType = () => {
    setTicketTypes([...ticketTypes, { name: '', price: 0, currency: 'INR', qty_available: 50 }]);
  };

  const removeTicketType = (index) => {
    if (ticketTypes.length > 1) {
      setTicketTypes(ticketTypes.filter((_, i) => i !== index));
    }
  };

  const updateTicketType = (index, field, value) => {
    const updated = ticketTypes.map((ticket, i) => 
      i === index ? { ...ticket, [field]: value } : ticket
    );
    setTicketTypes(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // First create the event
      const eventResponse = await axios.post(
        `${API}/events`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const eventId = eventResponse.data.id;
      
      // Then create ticket types
      for (const ticketType of ticketTypes) {
        if (ticketType.name.trim()) {
          await axios.post(
            `${API}/events/${eventId}/ticket-types`,
            ticketType,
            { headers: { Authorization: `Bearer ${token}` } }
          );
        }
      }
      
      toast.success('Event and ticket types created successfully!');
      navigate('/admin/events');
    } catch (error) {
      console.error('Failed to create event', error);
      toast.error(error.response?.data?.detail || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={() => navigate('/admin/events')} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Events
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>Create New Event</CardTitle>
            <CardDescription>
              Create a new event for users to discover and register
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="e.g., Startup India Workshop"
                />
              </div>

              <div>
                <Label htmlFor="description">Event Description *</Label>
                <Textarea
                  id="description"
                  rows={6}
                  placeholder="Provide detailed information about the event, agenda, speakers, and what attendees will learn"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  placeholder="City, State or Venue Name"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_at">Start Date & Time *</Label>
                  <Input
                    id="start_at"
                    type="datetime-local"
                    value={formData.start_at}
                    onChange={(e) => setFormData({ ...formData, start_at: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="end_at">End Date & Time *</Label>
                  <Input
                    id="end_at"
                    type="datetime-local"
                    value={formData.end_at}
                    onChange={(e) => setFormData({ ...formData, end_at: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="capacity">Event Capacity *</Label>
                <Input
                  id="capacity"
                  type="number"
                  min="1"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="banner_url">Banner Image URL (Optional)</Label>
                <Input
                  id="banner_url"
                  type="url"
                  placeholder="https://example.com/banner.jpg"
                  value={formData.banner_url}
                  onChange={(e) => setFormData({ ...formData, banner_url: e.target.value })}
                />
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
                
                {ticketTypes.map((ticket, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">Ticket Type {index + 1}</h4>
                      {ticketTypes.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTicketType(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Ticket Name *</Label>
                        <Input
                          placeholder="e.g., General Registration"
                          value={ticket.name}
                          onChange={(e) => updateTicketType(index, 'name', e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <Label>Available Quantity *</Label>
                        <Input
                          type="number"
                          min="1"
                          value={ticket.qty_available}
                          onChange={(e) => updateTicketType(index, 'qty_available', parseInt(e.target.value))}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label>Price *</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={ticket.price}
                          onChange={(e) => updateTicketType(index, 'price', parseFloat(e.target.value) || 0)}
                          required
                        />
                      </div>
                      <div>
                        <Label>Currency</Label>
                        <select
                          value={ticket.currency}
                          onChange={(e) => updateTicketType(index, 'currency', e.target.value)}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="INR">INR (₹)</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                        </select>
                      </div>
                      <div className="flex items-end">
                        <div className="text-sm text-gray-600">
                          {ticket.currency} {ticket.price.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                <Calendar className="w-4 h-4 mr-2" />
                {loading ? 'Creating Event...' : 'Create Event'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NewEvent;