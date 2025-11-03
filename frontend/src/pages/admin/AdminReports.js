import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../App';
import axios from 'axios';
import Navbar from '../../components/Navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { BarChart, FileText, Download } from 'lucide-react';

const AdminReports = () => {
  const { token, API } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ordersRes, projectsRes] = await Promise.all([
        axios.get(`${API}/orders`, { headers }),
        axios.get(`${API}/projects`, { headers })
      ]);
      setOrders(ordersRes.data);
      setProjects(projectsRes.data);
    } catch (error) {
      console.error('Failed to fetch report data', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (data, filename) => {
    if (data.length === 0) return;
    
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(obj => Object.values(obj).join(','));
    const csv = [headers, ...rows].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  const getProjectStats = () => {
    const stats = {};
    projects.forEach(p => {
      stats[p.status] = (stats[p.status] || 0) + 1;
    });
    return stats;
  };

  const getRevenueByMonth = () => {
    const revenue = {};
    orders.filter(o => o.status === 'PAID').forEach(o => {
      const month = new Date(o.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
      revenue[month] = (revenue[month] || 0) + o.total_amount;
    });
    return revenue;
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

  const projectStats = getProjectStats();
  const revenueByMonth = getRevenueByMonth();

  return (
    <div>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2" data-testid="admin-reports-title">Reports & Analytics</h1>
          <p className="text-gray-600">View platform insights and export data</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Project Pipeline</CardTitle>
              <CardDescription>Projects by status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(projectStats).map(([status, count]) => (
                  <div key={status} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{status.replace('_', ' ')}</span>
                    <span className="text-2xl font-bold">{count}</span>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => exportToCSV(projects, 'projects-report.csv')}
                data-testid="export-projects-btn"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Projects
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Revenue by Month</CardTitle>
              <CardDescription>Monthly revenue breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(revenueByMonth).map(([month, revenue]) => (
                  <div key={month} className="flex justify-between items-center">
                    <span className="text-sm font-medium">{month}</span>
                    <span className="text-lg font-bold">₹{revenue.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => exportToCSV(orders, 'orders-report.csv')}
                data-testid="export-orders-btn"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Orders
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest ticket purchases</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-200">
                  <tr className="text-left">
                    <th className="pb-2">Order ID</th>
                    <th className="pb-2">Amount</th>
                    <th className="pb-2">Status</th>
                    <th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 10).map(order => (
                    <tr key={order.id} className="border-b border-gray-100">
                      <td className="py-3 font-mono text-xs">{order.id.substring(0, 8)}</td>
                      <td className="py-3">{order.currency} {order.total_amount.toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`status-badge status-${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3">{new Date(order.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminReports;