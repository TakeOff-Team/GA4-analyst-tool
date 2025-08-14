'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import SEOInsights from '@/components/SEOInsights';
import { AnalyticsResponse, DateRange } from '@/types/analytics';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { FileText, Eye, Clock, TrendingDown, Filter, BookOpen, ExternalLink, TrendingUp } from 'lucide-react';

export default function Content() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blogFilter, setBlogFilter] = useState(false);

  const fetchContentData = async (dateRange: DateRange) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        blogOnly: blogFilter.toString(),
      });

      const response = await fetch(`/api/analytics/content?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch content data');
      }

      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getTopPages = () => {
    if (!data?.dimensions) return [];
    
    return data.dimensions
      .sort((a, b) => (b.metrics.screenPageViews || 0) - (a.metrics.screenPageViews || 0))
      .slice(0, 10)
      .map(item => ({
        pageTitle: item.value.length > 50 ? item.value.substring(0, 50) + '...' : item.value,
        fullPageTitle: item.value,
        pagePath: item.metrics.pagePath || '',
        pageViews: item.metrics.screenPageViews || 0,
        avgTimeOnPage: item.metrics.userEngagementDuration || 0,
        bounceRate: item.metrics.bounceRate || 0,
        engagementRate: item.metrics.engagementRate || 0,
      }));
  };

  const getChartData = () => {
    return getTopPages().slice(0, 5);
  };

  return (
    <DashboardLayout title="Content Performance">
      {(dateRange: DateRange) => {
        useEffect(() => {
          fetchContentData(dateRange);
        }, [dateRange, blogFilter]);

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

        const topPages = getTopPages();
        const chartData = getChartData();

        return (
          <div className="space-y-6">
            {/* Filter Controls */}
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Content Filters</h3>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setBlogFilter(!blogFilter)}
                    className={`flex items-center px-4 py-2 rounded-lg border transition-colors ${
                      blogFilter 
                        ? 'bg-blue-50 border-blue-200 text-blue-700' 
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Blog Pages Only
                    {blogFilter && <Filter className="w-4 h-4 ml-2" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Top Content Chart */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {blogFilter ? 'Top Performing Blog Articles' : 'Top Performing Pages'}
              </h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="pageTitle" type="category" width={200} />
                    <Tooltip />
                    <Bar 
                      dataKey="pageViews" 
                      fill="#0066ff" 
                      name="Page Views"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Content Performance Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  {blogFilter ? 'Blog Article Performance Details' : 'Content Performance Details'}
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Page Title
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Page Views
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Avg Time on Page
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bounce Rate
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Engagement Rate
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {topPages.map((page, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <FileText className="w-4 h-4 text-gray-400 mr-2" />
                              <span title={page.fullPageTitle}>{page.pageTitle}</span>
                            </div>
                            {page.pagePath && (
                              <a
                                href={`https://gocodeoverland.com${page.pagePath}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-2 p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
                                title="View article on gocodeoverland.com"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <Eye className="w-4 h-4 text-gray-400 mr-1" />
                            {page.pageViews.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 text-gray-400 mr-1" />
                            {Math.floor(page.avgTimeOnPage / 60)}:{Math.floor(page.avgTimeOnPage % 60).toString().padStart(2, '0')}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <TrendingDown className="w-4 h-4 text-gray-400 mr-1" />
                            {(page.bounceRate * 100).toFixed(1)}%
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                            {(page.engagementRate * 100).toFixed(1)}%
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SEO Insights */}
            {data && <SEOInsights data={data} isBlogFilter={blogFilter} />}

            {/* Content Summary */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Content Insights</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {topPages.length}
                  </div>
                  <div className="text-sm text-blue-600">Total Pages</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {topPages.reduce((sum, page) => sum + page.pageViews, 0).toLocaleString()}
                  </div>
                  <div className="text-sm text-green-600">Total Page Views</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {topPages.length > 0 ? Math.floor(topPages.reduce((sum, page) => sum + page.avgTimeOnPage, 0) / topPages.length / 60) : 0}:{topPages.length > 0 ? Math.floor((topPages.reduce((sum, page) => sum + page.avgTimeOnPage, 0) / topPages.length) % 60).toString().padStart(2, '0') : '00'}
                  </div>
                  <div className="text-sm text-purple-600">Avg Time on Page</div>
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </DashboardLayout>
  );
}