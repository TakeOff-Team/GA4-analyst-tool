import { NextRequest, NextResponse } from 'next/server';
import { getAnalyticsData, getOverviewData, getContentData, getTrafficData, getAudienceData, getDeviceData, getConversionData } from '@/lib/ga4';
import { DateRange } from '@/types/analytics';

const OPENROUTER_API_KEY = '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';

// SEO Chart Templates Configuration
const SEO_TEMPLATES = {
  'organic-traffic-trends': {
    title: 'Organic Traffic Trends',
    description: 'Daily organic traffic over selected time period',
    chartType: 'line',
    dataSource: 'traffic',
    metrics: ['activeUsers', 'sessions'],
    dimensions: ['date'],
    dateRange: 'last-30-days'
  },
  'top-performing-pages': {
    title: 'Top Performing Pages',
    description: 'Pages ranked by page views',
    chartType: 'bar',
    dataSource: 'content',
    metrics: ['screenPageViews', 'engagementRate'],
    dimensions: ['pageTitle'],
    dateRange: 'last-30-days'
  },
  'bounce-rate-analysis': {
    title: 'Bounce Rate vs Traffic',
    description: 'Bounce rate trends with traffic volume',
    chartType: 'line',
    dataSource: 'traffic',
    metrics: ['bounceRate', 'sessions'],
    dimensions: ['date'],
    dateRange: 'last-30-days'
  },
  'device-performance': {
    title: 'Device Category Performance',
    description: 'User engagement by device type',
    chartType: 'pie',
    dataSource: 'devices',
    metrics: ['activeUsers', 'engagementRate'],
    dimensions: ['deviceCategory'],
    dateRange: 'last-30-days'
  },
  'geographic-distribution': {
    title: 'Geographic Traffic Distribution',
    description: 'Users by country/region',
    chartType: 'bar',
    dataSource: 'audience',
    metrics: ['activeUsers', 'sessions'],
    dimensions: ['country'],
    dateRange: 'last-30-days'
  },
  'blog-performance': {
    title: 'Blog Performance Dashboard',
    description: 'Blog post engagement metrics',
    chartType: 'bar',
    dataSource: 'content',
    metrics: ['screenPageViews', 'engagementRate', 'bounceRate'],
    dimensions: ['pageTitle'],
    dateRange: 'last-30-days',
    filter: 'blogOnly'
  },
  'conversion-funnel': {
    title: 'Conversion Events Analysis',
    description: 'Event counts and conversion rates',
    chartType: 'bar',
    dataSource: 'conversions',
    metrics: ['eventCount', 'conversions'],
    dimensions: ['eventName'],
    dateRange: 'last-30-days'
  }
};

// Helper function to get date range from string
function getDateRange(dateRangeStr: string): DateRange {
  const today = new Date();
  const endDate = today.toISOString().split('T')[0];
  
  switch (dateRangeStr) {
    case 'last-7-days':
      return {
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate
      };
    case 'last-30-days':
      return {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate
      };
    case 'last-90-days':
      return {
        startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate
      };
    default:
      return {
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate
      };
  }
}

// Helper function to fetch data based on template
async function fetchTemplateData(template: any, dateRange: DateRange) {
  const { dataSource, filter } = template;
  
  switch (dataSource) {
    case 'overview':
      return await getOverviewData(dateRange);
    case 'traffic':
      return await getTrafficData(dateRange);
    case 'content':
      return await getContentData(dateRange, filter === 'blogOnly');
    case 'audience':
      return await getAudienceData(dateRange);
    case 'devices':
      return await getDeviceData(dateRange);
    case 'conversions':
      return await getConversionData(dateRange);
    default:
      return await getOverviewData(dateRange);
  }
}

// Helper function to process template data for charts
function processTemplateData(data: any, template: any) {
  const { chartType, metrics, dimensions } = template;
  
  if (chartType === 'pie') {
    // For pie charts, return data in format: [{name: string, value: number}]
    return data.dimensions?.map((item: any) => ({
      name: item.value,
      value: item.metrics[metrics[0]] || 0,
      engagement: item.metrics.engagementRate || 0
    })).slice(0, 10) || [];
  }
  
  if (chartType === 'bar') {
    // For bar charts, return data with multiple metrics
    return data.dimensions?.map((item: any) => {
      const result: any = { name: item.value };
      metrics.forEach((metric: string) => {
        result[metric] = item.metrics[metric] || 0;
      });
      return result;
    }).slice(0, 15) || [];
  }
  
  if (chartType === 'line') {
    // For line charts (time series), return data by date
    return data.dimensions?.map((item: any) => {
      const result: any = { date: item.value };
      metrics.forEach((metric: string) => {
        result[metric] = item.metrics[metric] || 0;
      });
      return result;
    }) || [];
  }
  
  return [];
}

// Helper function to generate chart config
function generateChartConfig(template: any, processedData: any[]) {
  const { chartType, metrics, title } = template;
  
  const config = {
    title,
    chartType,
    data: processedData,
    config: {} as any
  };
  
  if (chartType === 'line') {
    config.config = {
      xAxis: { dataKey: 'date' },
      yAxis: { domain: ['dataMin', 'dataMax'] },
      lines: metrics.map((metric: string) => ({
        dataKey: metric,
        stroke: metric === 'activeUsers' ? '#3b82f6' : '#10b981',
        name: metric === 'activeUsers' ? 'Active Users' : 
              metric === 'sessions' ? 'Sessions' : 
              metric === 'bounceRate' ? 'Bounce Rate' : metric
      }))
    };
  } else if (chartType === 'bar') {
    config.config = {
      xAxis: { dataKey: 'name' },
      yAxis: { domain: ['dataMin', 'dataMax'] },
      bars: metrics.map((metric: string, index: number) => ({
        dataKey: metric,
        fill: ['#3b82f6', '#10b981', '#f59e0b'][index % 3],
        name: metric === 'screenPageViews' ? 'Page Views' : 
              metric === 'engagementRate' ? 'Engagement Rate' : 
              metric === 'bounceRate' ? 'Bounce Rate' : 
              metric === 'activeUsers' ? 'Active Users' : metric
      }))
    };
  } else if (chartType === 'pie') {
    config.config = {
      dataKey: 'value',
      nameKey: 'name',
      colors: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#f97316', '#06b6d4']
    };
  }
  
  return config;
}

export async function POST(request: NextRequest) {
  try {
    const { templateId, customDescription, dateRange: customDateRange } = await request.json();
    
    // Handle template-based generation
    if (templateId && SEO_TEMPLATES[templateId as keyof typeof SEO_TEMPLATES]) {
      const template = SEO_TEMPLATES[templateId as keyof typeof SEO_TEMPLATES];
      const dateRange = customDateRange || getDateRange(template.dateRange);
      
      // Fetch data based on template configuration
      const data = await fetchTemplateData(template, dateRange);
      
      // Process data for the specific chart type
      const processedData = processTemplateData(data, template);
      
      // Generate chart configuration
      const chartConfig = generateChartConfig(template, processedData);
      
      return NextResponse.json({
        success: true,
        chart: chartConfig,
        template: template.title
      });
    }
    
    // Handle AI-generated charts from custom descriptions
    if (customDescription) {
      // Default date range for AI queries
      const dateRange = customDateRange || getDateRange('last-30-days');
      
      // Determine what data to fetch based on description
      const dataTypes = determineDataNeeds(customDescription);
      const ga4Data = await fetchRelevantData(dataTypes, dateRange);
      
      // Send to AI for chart generation
      const aiResponse = await generateAIChart(customDescription, ga4Data);
      
      return NextResponse.json({
        success: true,
        chart: aiResponse,
        template: 'AI Generated'
      });
    }
    
    return NextResponse.json(
      { error: 'Either templateId or customDescription is required' },
      { status: 400 }
    );
    
  } catch (error) {
    console.error('Visual generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate visual. Please try again.' },
      { status: 500 }
    );
  }
}

// Helper function to determine data needs (from vibe route)
function determineDataNeeds(description: string): string[] {
  const lowerDesc = description.toLowerCase();
  const dataTypes = [];

  if (lowerDesc.includes('content') || lowerDesc.includes('blog') || lowerDesc.includes('page')) {
    dataTypes.push('content');
  }
  if (lowerDesc.includes('traffic') || lowerDesc.includes('user') || lowerDesc.includes('session')) {
    dataTypes.push('traffic');
  }
  if (lowerDesc.includes('country') || lowerDesc.includes('geographic') || lowerDesc.includes('location')) {
    dataTypes.push('audience');
  }
  if (lowerDesc.includes('device') || lowerDesc.includes('mobile') || lowerDesc.includes('desktop')) {
    dataTypes.push('devices');
  }
  if (lowerDesc.includes('conversion') || lowerDesc.includes('event')) {
    dataTypes.push('conversions');
  }

  if (dataTypes.length === 0) {
    dataTypes.push('overview');
  }

  return dataTypes;
}

// Helper function to fetch relevant data (from vibe route)
async function fetchRelevantData(dataTypes: string[], dateRange: DateRange) {
  const data: any = {};

  for (const type of dataTypes) {
    try {
      switch (type) {
        case 'overview':
          data.overview = await getOverviewData(dateRange);
          break;
        case 'content':
          data.content = await getContentData(dateRange);
          break;
        case 'traffic':
          data.traffic = await getTrafficData(dateRange);
          break;
        case 'audience':
          data.audience = await getAudienceData(dateRange);
          break;
        case 'devices':
          data.devices = await getDeviceData(dateRange);
          break;
        case 'conversions':
          data.conversions = await getConversionData(dateRange);
          break;
      }
    } catch (error) {
      console.error(`Error fetching ${type} data:`, error);
    }
  }

  return data;
}

// Helper function to generate AI chart
async function generateAIChart(description: string, data: any) {
  const prompt = `Based on this GA4 data and user request: "${description}", generate a chart configuration.

Data available: ${JSON.stringify(data, null, 2)}

Return a JSON object with this structure:
{
  "title": "Chart Title",
  "chartType": "line|bar|pie",
  "data": [...], // Processed data for the chart
  "config": {
    // Chart-specific configuration
  }
}

Make sure the data is properly formatted for the chosen chart type.`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'anthropic/claude-3-haiku',
      messages: [
        { role: 'system', content: 'You are an expert data visualization specialist. Generate proper chart configurations based on GA4 data.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 2000,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate AI chart');
  }

  const aiData = await response.json();
  const aiResponse = aiData.choices[0]?.message?.content || '';
  
  try {
    return JSON.parse(aiResponse);
  } catch (error) {
    // Fallback to a simple chart if AI response is invalid
    return {
      title: 'Generated Chart',
      chartType: 'bar',
      data: [],
      config: { error: 'Unable to generate chart from description' }
    };
  }
}