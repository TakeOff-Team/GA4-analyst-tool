'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import MetricCard from '@/components/MetricCard';
import { AnalyticsResponse, DateRange } from '@/types/analytics';
import { Users, Eye, MousePointer, Clock } from 'lucide-react';

export default function Overview() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverviewData = async (dateRange: DateRange) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      });

      const response = await fetch(`/api/analytics/overview?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch overview data');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getMetricValue = (metricName: string): number => {
    const metric = data?.metrics.find(m => m.name === metricName);
    return metric?.value || 0;
  };

  return (
    <DashboardLayout title="Overview">
      {(dateRange: DateRange) => {
        useEffect(() => {
          fetchOverviewData(dateRange);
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

        return (
          <div className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Active Users"
                value={getMetricValue('activeUsers')}
                icon={<Users className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                title="Sessions"
                value={getMetricValue('sessions')}
                icon={<MousePointer className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                title="Page Views"
                value={getMetricValue('screenPageViews')}
                icon={<Eye className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                title="Avg Session Duration"
                value={getMetricValue('averageSessionDuration')}
                format="duration"
                icon={<Clock className="w-6 h-6 text-primary" />}
              />
            </div>

            {/* Engagement Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <MetricCard
                title="Engagement Rate"
                value={getMetricValue('engagementRate')}
                format="percentage"
              />
              <MetricCard
                title="Bounce Rate"
                value={getMetricValue('bounceRate')}
                format="percentage"
              />
            </div>

            {/* Summary Stats */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary</h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p>
                  <strong>Date Range:</strong> {dateRange.startDate} to {dateRange.endDate}
                </p>
                <p>
                  <strong>Total Metrics:</strong> {data?.metrics.length || 0} metrics loaded
                </p>
                <p>
                  <strong>Last Updated:</strong> {new Date().toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        );
      }}
    </DashboardLayout>
  );
}