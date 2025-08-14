'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { AnalyticsResponse, DateRange } from '@/types/analytics';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Smartphone, Monitor, Tablet } from 'lucide-react';

const COLORS = ['#0066ff', '#00c896', '#ff6b6b'];

const getDeviceIcon = (deviceCategory: string) => {
  switch (deviceCategory.toLowerCase()) {
    case 'mobile':
      return <Smartphone className="w-4 h-4 text-gray-400 mr-2" />;
    case 'desktop':
      return <Monitor className="w-4 h-4 text-gray-400 mr-2" />;
    case 'tablet':
      return <Tablet className="w-4 h-4 text-gray-400 mr-2" />;
    default:
      return <Monitor className="w-4 h-4 text-gray-400 mr-2" />;
  }
};

export default function Devices() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDeviceData = async (dateRange: DateRange) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });

      const response = await fetch(`/api/analytics/devices?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch device data');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getDeviceData = () => {
    if (!data?.dimensions) return [];
    
    return data.dimensions
      .sort((a, b) => (b.metrics.activeUsers || 0) - (a.metrics.activeUsers || 0))
      .map((item, index) => ({
        deviceCategory: item.value,
        users: item.metrics.activeUsers || 0,
        sessions: item.metrics.sessions || 0,
        engagementRate: item.metrics.engagementRate || 0,
        fill: COLORS[index % COLORS.length],
      }));
  };

  const getPieChartData = () => {
    return getDeviceData().map(item => ({
      name: item.deviceCategory,
      value: item.users,
      fill: item.fill,
    }));
  };

  return (
    <DashboardLayout title="Device Analytics">
      {(dateRange: DateRange) => {
        useEffect(() => {
          fetchDeviceData(dateRange);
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

        const deviceData = getDeviceData();
        const pieChartData = getPieChartData();

        return (
          <div className="space-y-6">
            {/* Device Distribution Chart */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Device Distribution</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Device Performance Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Device Performance</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Device Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Users
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sessions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Engagement Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {deviceData.map((device, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          <div className="flex items-center">
                            {getDeviceIcon(device.deviceCategory)}
                            {device.deviceCategory}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {device.users.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {device.sessions.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {(device.engagementRate * 100).toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Device Summary */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Device Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {deviceData.map((device, index) => (
                  <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-center mb-2">
                      {getDeviceIcon(device.deviceCategory)}
                    </div>
                    <div className="text-xl font-bold text-gray-900">
                      {device.users.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">{device.deviceCategory} Users</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {((device.users / deviceData.reduce((sum, d) => sum + d.users, 0)) * 100).toFixed(1)}% of total
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </DashboardLayout>
  );
}