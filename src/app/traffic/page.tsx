'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import MetricCard from '@/components/MetricCard';
import { AnalyticsResponse, DateRange } from '@/types/analytics';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, MousePointer, Eye } from 'lucide-react';

export default function Traffic() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrafficData = async (dateRange: DateRange) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });

      const response = await fetch(`/api/analytics/traffic?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch traffic data');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    if (!data?.dimensions) return [];
    
    return data.dimensions.map(item => ({
      date: item.value,
      users: item.metrics.activeUsers || 0,
      sessions: item.metrics.sessions || 0,
      pageViews: item.metrics.screenPageViews || 0,
    }));
  };

  const getTotalMetrics = () => {
    if (!data?.dimensions) return { users: 0, sessions: 0, pageViews: 0, engagementRate: 0 };
    
    return data.dimensions.reduce((acc, curr) => ({
      users: acc.users + (curr.metrics.activeUsers || 0),
      sessions: acc.sessions + (curr.metrics.sessions || 0),
      pageViews: acc.pageViews + (curr.metrics.screenPageViews || 0),
      engagementRate: acc.engagementRate + (curr.metrics.engagementRate || 0),
    }), { users: 0, sessions: 0, pageViews: 0, engagementRate: 0 });
  };

  return (
    <DashboardLayout title="Traffic Analysis">
      {(dateRange: DateRange) => {
        useEffect(() => {
          fetchTrafficData(dateRange);
        }, [dateRange]);

        if (loading) {
          return (
            <div className="flex items-center justify-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          );
        }

        if (error) {
          return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">Error: {error}</p>
            </div>
          );
        }

        const totals = getTotalMetrics();
        const chartData = getChartData();

        return (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Users"
                value={totals.users}
                icon={<Users className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                title="Total Sessions"
                value={totals.sessions}
                icon={<MousePointer className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                title="Total Page Views"
                value={totals.pageViews}
                icon={<Eye className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                title="Avg Engagement Rate"
                value={totals.engagementRate / (data?.dimensions?.length || 1)}
                format="percentage"
                icon={<TrendingUp className="w-6 h-6 text-primary" />}
              />
            </div>

            {/* Traffic Trend Chart */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Traffic Trends</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="users" 
                      stroke="#0066ff" 
                      strokeWidth={2}
                      name="Users"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="sessions" 
                      stroke="#00c896" 
                      strokeWidth={2}
                      name="Sessions"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="pageViews" 
                      stroke="#ff6b6b" 
                      strokeWidth={2}
                      name="Page Views"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Traffic Summary Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Daily Traffic Breakdown</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Users
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sessions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Page Views
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Engagement Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data?.dimensions?.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.value}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(item.metrics.activeUsers || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(item.metrics.sessions || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(item.metrics.screenPageViews || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {((item.metrics.engagementRate || 0) * 100).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      }}
    </DashboardLayout>
  );
}