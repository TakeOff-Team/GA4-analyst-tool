'use client';

import { AnalyticsResponse } from '@/types/analytics';
import { TrendingUp, TrendingDown, Target, Users, Clock, Search } from 'lucide-react';

interface SEOInsightsProps {
  data: AnalyticsResponse;
  isBlogFilter: boolean;
}

export default function SEOInsights({ data, isBlogFilter }: SEOInsightsProps) {
  if (!data.dimensions || data.dimensions.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {isBlogFilter ? 'Blog SEO Insights' : 'Content SEO Insights'}
        </h3>
        <p className="text-gray-500">No data available for SEO analysis.</p>
      </div>
    );
  }

  const pages = data.dimensions;
  
  // Calculate SEO metrics
  const totalPageViews = pages.reduce((sum, page) => sum + (page.metrics.screenPageViews || 0), 0);
  const avgEngagementTime = pages.length > 0 
    ? pages.reduce((sum, page) => sum + (page.metrics.userEngagementDuration || 0), 0) / pages.length 
    : 0;
  const avgBounceRate = pages.length > 0 
    ? pages.reduce((sum, page) => sum + (page.metrics.bounceRate || 0), 0) / pages.length 
    : 0;

  // Find top performing pages
  const topPages = pages
    .sort((a, b) => (b.metrics.screenPageViews || 0) - (a.metrics.screenPageViews || 0))
    .slice(0, 3);

  // Find pages with high bounce rate (potential SEO issues)
  const highBouncePages = pages
    .filter(page => (page.metrics.bounceRate || 0) > 0.7)
    .sort((a, b) => (b.metrics.bounceRate || 0) - (a.metrics.bounceRate || 0))
    .slice(0, 3);

  // Find pages with low engagement (potential content issues)
  const lowEngagementPages = pages
    .filter(page => (page.metrics.userEngagementDuration || 0) < 30) // Less than 30 seconds
    .sort((a, b) => (a.metrics.userEngagementDuration || 0) - (b.metrics.userEngagementDuration || 0))
    .slice(0, 3);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {isBlogFilter ? 'Blog SEO Insights' : 'Content SEO Insights'}
      </h3>
      
      {/* Key SEO Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-blue-600">
            {totalPageViews.toLocaleString()}
          </div>
          <div className="text-sm text-blue-600">Total Page Views</div>
        </div>
        
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <Clock className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-green-600">
            {formatTime(avgEngagementTime)}
          </div>
          <div className="text-sm text-green-600">Avg Engagement Time</div>
        </div>
        
        <div className={`text-center p-4 rounded-lg ${avgBounceRate > 0.6 ? 'bg-red-50' : 'bg-yellow-50'}`}>
          <TrendingDown className={`w-6 h-6 mx-auto mb-2 ${avgBounceRate > 0.6 ? 'text-red-600' : 'text-yellow-600'}`} />
          <div className={`text-2xl font-bold ${avgBounceRate > 0.6 ? 'text-red-600' : 'text-yellow-600'}`}>
            {(avgBounceRate * 100).toFixed(1)}%
          </div>
          <div className={`text-sm ${avgBounceRate > 0.6 ? 'text-red-600' : 'text-yellow-600'}`}>Avg Bounce Rate</div>
        </div>
        
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <Search className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-purple-600">
            {pages.length}
          </div>
          <div className="text-sm text-purple-600">{isBlogFilter ? 'Blog Pages' : 'Total Pages'}</div>
        </div>
      </div>

      {/* SEO Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Performing Pages */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
            Top Performers
          </h4>
          <div className="space-y-2">
            {topPages.map((page, index) => (
              <a
                key={index}
                href={`https://gocodeoverland.com${page.metrics.pagePath || ''}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer"
              >
                <div className="text-sm font-medium text-gray-900 truncate">
                  {page.value.length > 40 ? page.value.substring(0, 40) + '...' : page.value}
                </div>
                <div className="text-xs text-green-600">
                  {(page.metrics.screenPageViews || 0).toLocaleString()} views
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* High Bounce Rate Pages */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900 flex items-center">
            <Target className="w-4 h-4 text-red-500 mr-2" />
            High Bounce Rate
          </h4>
          <div className="space-y-2">
            {highBouncePages.length > 0 ? (
              highBouncePages.map((page, index) => (
                <a
                  key={index}
                  href={`https://gocodeoverland.com${page.metrics.pagePath || ''}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {page.value.length > 40 ? page.value.substring(0, 40) + '...' : page.value}
                  </div>
                  <div className="text-xs text-red-600">
                    {((page.metrics.bounceRate || 0) * 100).toFixed(1)}% bounce rate
                  </div>
                </a>
              ))
            ) : (
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-600">Good news! No pages with high bounce rates.</div>
              </div>
            )}
          </div>
        </div>

        {/* Low Engagement Pages */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-900 flex items-center">
            <Clock className="w-4 h-4 text-yellow-500 mr-2" />
            Low Engagement
          </h4>
          <div className="space-y-2">
            {lowEngagementPages.length > 0 ? (
              lowEngagementPages.map((page, index) => (
                <a
                  key={index}
                  href={`https://gocodeoverland.com${page.metrics.pagePath || ''}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors cursor-pointer"
                >
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {page.value.length > 40 ? page.value.substring(0, 40) + '...' : page.value}
                  </div>
                  <div className="text-xs text-yellow-600">
                    {formatTime(page.metrics.userEngagementDuration || 0)} engagement
                  </div>
                </a>
              ))
            ) : (
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-sm text-green-600">Great! All pages have good engagement.</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Explanation */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-3">Understanding Your Metrics</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <strong className="text-blue-700">Engagement Rate:</strong> Percentage of visitors who clicked elsewhere on your site or interacted beyond the initial page load. Higher is better!
          </div>
          <div>
            <strong className="text-red-700">Bounce Rate:</strong> Percentage of visitors who left without clicking anywhere else. Lower is better (opposite of engagement rate).
          </div>
        </div>
      </div>

      {/* SEO Recommendations */}
      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-3">SEO Recommendations</h4>
        <ul className="space-y-2 text-sm text-gray-700">
          {avgBounceRate > 0.6 && (
            <li className="flex items-start">
              <span className="text-red-500 mr-2">•</span>
              High bounce rate detected. Consider improving page loading speed and content relevance.
            </li>
          )}
          {avgEngagementTime < 60 && (
            <li className="flex items-start">
              <span className="text-yellow-500 mr-2">•</span>
              Low engagement time. Consider adding more engaging content like images, videos, or interactive elements.
            </li>
          )}
          {lowEngagementPages.length > 0 && (
            <li className="flex items-start">
              <span className="text-blue-500 mr-2">•</span>
              {lowEngagementPages.length} pages have low engagement. Review content quality and user experience.
            </li>
          )}
          <li className="flex items-start">
            <span className="text-green-500 mr-2">•</span>
            {isBlogFilter 
              ? 'For blog content, focus on internal linking between related posts and clear CTAs.'
              : 'Consider adding schema markup to improve search engine understanding of your content.'
            }
          </li>
        </ul>
      </div>
    </div>
  );
}