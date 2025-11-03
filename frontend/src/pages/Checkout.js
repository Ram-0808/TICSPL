import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import Navbar from '../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { ArrowLeft, CreditCard } from 'lucide-react';

const Checkout = () => {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token, API } = useContext(AuthContext);
  const [event, setEvent] = useState(null);
  const [ticketType, setTicketType] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [attendees, setAttendees] = useState([{ name: '', email: '' }]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const ticketTypeId = searchParams.get('ticketType');

  useEffect(() => {
    fetchCheckoutData();
  }, [eventId, ticketTypeId]);

  useEffect(() => {
    const newAttendees = Array.from({ length: quantity }, (_, i) => attendees[i] || { name: '', email: '' });
    setAttendees(newAttendees);
  }, [quantity]);

  const fetchCheckoutData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [eventRes, ticketTypesRes] = await Promise.all([
        axios.get(`${API}/events/${eventId}`, { headers }),
        axios.get(`${API}/events/${eventId}/ticket-types`, { headers })
      ]);
      setEvent(eventRes.data);
      const selectedTicket = ticketTypesRes.data.find(t => t.id === ticketTypeId);
      setTicketType(selectedTicket);
    } catch (error) {
      console.error('Failed to fetch checkout data', error);
      toast.error('Failed to load checkout data');
    } finally {
      setLoading(false);
    }
  };

  const handleAttendeeChange = (index, field, value) => {
    const newAttendees = [...attendees];
    newAttendees[index][field] = value;
    setAttendees(newAttendees);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    
    // Validate all attendees
    for (let i = 0; i < attendees.length; i++) {
      if (!attendees[i].name || !attendees[i].email) {
        toast.error(`Please fill in details for attendee ${i + 1}`);
        return;
      }
    }

    setProcessing(true);
    try {
      const response = await axios.post(
        `${API}/orders`,
        {
          event_id: eventId,
          ticket_type_id: ticketTypeId,
          quantity,
          attendees
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success('Order placed successfully!');
      navigate('/tickets');
    } catch (error) {
      console.error('Checkout failed', error);
      toast.error(error.response?.data?.detail || 'Checkout failed');
    } finally {
      setProcessing(false);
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

  if (!event || !ticketType) {
    return (
      <div>
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">Invalid checkout session</p>
              <Button onClick={() => navigate('/events')} className="mt-4">
                Back to Events
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const totalAmount = ticketType.price * quantity;

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={() => navigate(`/events/${eventId}`)} className="mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Event
        </Button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8" data-testid="checkout-title">Checkout</h1>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Event:</span>
                    <span className="font-semibold">{event.title}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Ticket Type:</span>
                    <span className="font-semibold">{ticketType.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <Label>Quantity:</Label>
                    <Input
                      type="number"
                      min="1"
                      max={Math.min(ticketType.qty_available, 10)}
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                      className="w-20"
                      data-testid="quantity-input"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Attendee Information</CardTitle>
                <CardDescription>Please provide details for all attendees</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCheckout} className="space-y-6">
                  {attendees.map((attendee, index) => (
                    <div key={index} className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="font-semibold mb-3">Attendee {index + 1}</h3>
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor={`name-${index}`}>Full Name</Label>
                          <Input
                            id={`name-${index}`}
                            type="text"
                            value={attendee.name}
                            onChange={(e) => handleAttendeeChange(index, 'name', e.target.value)}
                            required
                            data-testid={`attendee-name-${index}`}
                          />
                        </div>
                        <div>
                          <Label htmlFor={`email-${index}`}>Email</Label>
                          <Input
                            id={`email-${index}`}
                            type="email"
                            value={attendee.email}
                            onChange={(e) => handleAttendeeChange(index, 'email', e.target.value)}
                            required
                            data-testid={`attendee-email-${index}`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-semibold">Total:</span>
                      <span className="text-2xl font-bold">
                        {ticketType.currency} {totalAmount.toFixed(2)}
                      </span>
                    </div>
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={processing}
                      data-testid="complete-purchase-btn"
                    >
                      <CreditCard className="w-4 h-4 mr-2" />
                      {processing ? 'Processing...' : 'Complete Purchase (Mock Payment)'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Payment Info</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Mock Payment Mode</strong>
                  </p>
                  <p className="text-xs text-gray-600">
                    This is a demo environment. Your order will be automatically processed without requiring actual payment.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;