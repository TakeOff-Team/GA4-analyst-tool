import { BetaAnalyticsDataClient } from '@google-analytics/data';
import { DateRange, MetricData, DimensionData } from '@/types/analytics';

let analyticsDataClient: BetaAnalyticsDataClient;

function getAnalyticsClient() {
  if (!analyticsDataClient) {
    analyticsDataClient = new BetaAnalyticsDataClient({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    });
  }
  return analyticsDataClient;
}

export async function getAnalyticsData({
  dateRange,
  metrics,
  dimensions = [],
}: {
  dateRange: DateRange;
  metrics: string[];
  dimensions?: string[];
}) {
  try {
    const client = getAnalyticsClient();
    const propertyId = process.env.GA4_PROPERTY_ID;

    if (!propertyId) {
      throw new Error('GA4_PROPERTY_ID environment variable is not set');
    }

    const [response] = await client.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [
        {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        },
      ],
      metrics: metrics.map((metric) => ({ name: metric })),
      dimensions: dimensions.map((dimension) => ({ name: dimension })),
    });

    const metricData: MetricData[] = [];
    const dimensionData: DimensionData[] = [];

    if (response.rows && response.rows.length > 0) {
      response.rows.forEach((row) => {
        if (dimensions.length === 0) {
          row.metricValues?.forEach((metricValue, index) => {
            const metricName = response.metricHeaders?.[index]?.name || `metric_${index}`;
            metricData.push({
              name: metricName,
              value: parseFloat(metricValue.value || '0'),
            });
          });
        } else {
          const dimensionValues = row.dimensionValues?.reduce((acc, dimValue, index) => {
            const dimensionName = response.dimensionHeaders?.[index]?.name || `dimension_${index}`;
            acc[dimensionName] = dimValue.value || '';
            return acc;
          }, {} as { [key: string]: string });

          const metricValues = row.metricValues?.reduce((acc, metricValue, index) => {
            const metricName = response.metricHeaders?.[index]?.name || `metric_${index}`;
            acc[metricName] = parseFloat(metricValue.value || '0');
            return acc;
          }, {} as { [key: string]: number });

          if (dimensionValues && metricValues) {
            dimensionData.push({
              dimension: dimensions[0],
              value: dimensionValues[dimensions[0]] || '',
              metrics: {
                ...metricValues,
                // Add dimension values to metrics for easy access
                ...Object.keys(dimensionValues).reduce((acc, key) => {
                  acc[key] = dimensionValues[key];
                  return acc;
                }, {} as { [key: string]: any })
              },
            });
          }
        }
      });
    }

    return {
      metrics: metricData,
      dimensions: dimensionData,
      dateRange,
    };
  } catch (error) {
    console.error('Error fetching GA4 data:', error);
    throw error;
  }
}

export async function getOverviewData(dateRange: DateRange) {
  return getAnalyticsData({
    dateRange,
    metrics: [
      'activeUsers',
      'sessions',
      'screenPageViews',
      'engagementRate',
      'bounceRate',
      'averageSessionDuration',
    ],
  });
}

export async function getTrafficData(dateRange: DateRange) {
  return getAnalyticsData({
    dateRange,
    metrics: ['activeUsers', 'sessions', 'screenPageViews', 'engagementRate'],
    dimensions: ['date'],
  });
}

export async function getContentData(dateRange: DateRange, blogOnly: boolean = false) {
  const result = await getAnalyticsData({
    dateRange,
    metrics: ['screenPageViews', 'userEngagementDuration', 'bounceRate', 'engagementRate'],
    dimensions: ['pageTitle', 'pagePath'],
  });

  if (blogOnly && result.dimensions) {
    // Filter for individual blog articles from /blogs/news/ only
    result.dimensions = result.dimensions.filter(item => {
      const pagePath = item.metrics.pagePath || '';
      const pageTitle = item.value || '';
      
      // Exclude 404 pages and error pages
      if (pageTitle.includes('404') || pageTitle.includes('Not Found')) {
        return false;
      }
      
      // Exclude blog listing/category pages
      const isBlogListingPage = (
        pageTitle.includes('Our Blog') ||
        pageTitle.includes('Blog – Page') ||
        pageTitle.includes('Blog – GoCode') ||
        pagePath === '/blogs' ||
        pagePath === '/blogs/' ||
        pagePath === '/blogs/news' ||
        pagePath === '/blogs/news/' ||
        /\/blogs\/news\/page/.test(pagePath) ||
        pageTitle.toLowerCase().trim() === 'blog'
      );
      
      if (isBlogListingPage) {
        return false;
      }
      
      // Only include articles from /blogs/news/ with specific article slugs
      return pagePath.startsWith('/blogs/news/') && pagePath.split('/').length >= 4;
    });
  }

  return result;
}

export async function getAudienceData(dateRange: DateRange) {
  return getAnalyticsData({
    dateRange,
    metrics: ['activeUsers', 'sessions', 'engagementRate'],
    dimensions: ['country'],
  });
}

export async function getDeviceData(dateRange: DateRange) {
  return getAnalyticsData({
    dateRange,
    metrics: ['activeUsers', 'sessions', 'engagementRate'],
    dimensions: ['deviceCategory'],
  });
}

export async function getConversionData(dateRange: DateRange) {
  return getAnalyticsData({
    dateRange,
    metrics: ['eventCount', 'conversions', 'totalRevenue'],
    dimensions: ['eventName'],
  });
}