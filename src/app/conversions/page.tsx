'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { AnalyticsResponse, DateRange } from '@/types/analytics';
import { Target, TrendingUp, DollarSign } from 'lucide-react';

export default function Conversions() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversionData = async (dateRange: DateRange) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });

      const response = await fetch(`/api/analytics/conversions?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch conversion data');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getConversionEvents = () => {
    if (!data?.dimensions) return [];
    
    return data.dimensions
      .sort((a, b) => (b.metrics.eventCount || 0) - (a.metrics.eventCount || 0))
      .map(item => ({
        eventName: item.value,
        eventCount: item.metrics.eventCount || 0,
        conversions: item.metrics.conversions || 0,
        revenue: item.metrics.totalRevenue || 0,
        conversionRate: item.metrics.eventCount ? (item.metrics.conversions || 0) / (item.metrics.eventCount || 1) : 0,
      }));
  };

  return (
    <DashboardLayout title="Conversion Analytics">
      {(dateRange: DateRange) => {
        useEffect(() => {
          fetchConversionData(dateRange);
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

        const conversionEvents = getConversionEvents();

        return (
          <div className="space-y-6">
            {/* Conversion Events Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Conversion Events</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Event Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Event Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Conversions
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Conversion Rate
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Revenue
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {conversionEvents.map((event, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          <div className="flex items-center">
                            <Target className="w-4 h-4 text-gray-400 mr-2" />
                            {event.eventName}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.eventCount.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {event.conversions.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 text-gray-400 mr-1" />
                            {(event.conversionRate * 100).toFixed(2)}%
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <DollarSign className="w-4 h-4 text-gray-400 mr-1" />
                            ${event.revenue.toFixed(2)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Conversion Summary */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {conversionEvents.length}
                  </div>
                  <div className="text-sm text-blue-600">Total Events</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {conversionEvents.reduce((sum, event) => sum + event.eventCount, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-green-600">Total Event Count</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {conversionEvents.reduce((sum, event) => sum + event.conversions, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-purple-600">Total Conversions</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    ${conversionEvents.reduce((sum, event) => sum + event.revenue, 0).toFixed(2)}
                  </div>
                  <div className="text-sm text-yellow-600">Total Revenue</div>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </DashboardLayout>
  );
}