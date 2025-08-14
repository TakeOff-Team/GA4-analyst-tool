import { NextRequest, NextResponse } from 'next/server';
import { getAnalyticsData, getOverviewData, getContentData, getTrafficData, getAudienceData, getDeviceData, getConversionData } from '@/lib/ga4';
import { DateRange } from '@/types/analytics';

// You'll need to get your OpenRouter API key from https://openrouter.ai/keys
const OPENROUTER_API_KEY = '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';

// Helper function to determine what GA4 data to fetch based on the question
function determineDataNeeds(question: string): string[] {
  const lowerQuestion = question.toLowerCase();
  const dataTypes = [];

  if (lowerQuestion.includes('seo') || lowerQuestion.includes('content') || lowerQuestion.includes('blog') || lowerQuestion.includes('article')) {
    dataTypes.push('content');
  }
  
  if (lowerQuestion.includes('traffic') || lowerQuestion.includes('visitor') || lowerQuestion.includes('session')) {
    dataTypes.push('traffic');
  }
  
  if (lowerQuestion.includes('audience') || lowerQuestion.includes('user') || lowerQuestion.includes('demographic')) {
    dataTypes.push('audience');
  }
  
  if (lowerQuestion.includes('device') || lowerQuestion.includes('mobile') || lowerQuestion.includes('desktop')) {
    dataTypes.push('devices');
  }
  
  if (lowerQuestion.includes('conversion') || lowerQuestion.includes('goal') || lowerQuestion.includes('revenue')) {
    dataTypes.push('conversions');
  }
  
  if (lowerQuestion.includes('bounce') || lowerQuestion.includes('engagement') || lowerQuestion.includes('overview')) {
    dataTypes.push('overview');
  }

  // If no specific data type is detected, fetch overview data
  if (dataTypes.length === 0) {
    dataTypes.push('overview');
  }

  return dataTypes;
}

// Helper function to fetch GA4 data based on needs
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
          data.blogContent = await getContentData(dateRange, true); // Blog-only data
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
      data[`${type}_error`] = 'Data temporarily unavailable';
    }
  }

  return data;
}

// Helper function to format GA4 data for GPT
function formatDataForGPT(data: any): string {
  let formattedData = "GA4 Analytics Data Summary:\n\n";

  if (data.overview) {
    formattedData += "OVERVIEW METRICS:\n";
    data.overview.metrics?.forEach((metric: any) => {
      formattedData += `- ${metric.name}: ${metric.value}\n`;
    });
    formattedData += "\n";
  }

  if (data.content) {
    formattedData += "CONTENT PERFORMANCE:\n";
    formattedData += `Total pages analyzed: ${data.content.dimensions?.length || 0}\n`;
    if (data.content.dimensions && data.content.dimensions.length > 0) {
      formattedData += "Top 5 performing pages:\n";
      data.content.dimensions
        .sort((a: any, b: any) => (b.metrics.screenPageViews || 0) - (a.metrics.screenPageViews || 0))
        .slice(0, 5)
        .forEach((page: any, index: number) => {
          formattedData += `${index + 1}. ${page.value} - ${page.metrics.screenPageViews || 0} views, ${((page.metrics.bounceRate || 0) * 100).toFixed(1)}% bounce rate, ${((page.metrics.engagementRate || 0) * 100).toFixed(1)}% engagement rate\n`;
        });
    }
    formattedData += "\n";
  }

  if (data.blogContent) {
    formattedData += "BLOG ARTICLES PERFORMANCE:\n";
    formattedData += `Total blog articles: ${data.blogContent.dimensions?.length || 0}\n`;
    if (data.blogContent.dimensions && data.blogContent.dimensions.length > 0) {
      formattedData += "Top blog articles:\n";
      data.blogContent.dimensions
        .sort((a: any, b: any) => (b.metrics.screenPageViews || 0) - (a.metrics.screenPageViews || 0))
        .slice(0, 5)
        .forEach((page: any, index: number) => {
          formattedData += `${index + 1}. ${page.value} - ${page.metrics.screenPageViews || 0} views, ${((page.metrics.bounceRate || 0) * 100).toFixed(1)}% bounce rate, ${((page.metrics.engagementRate || 0) * 100).toFixed(1)}% engagement rate\n`;
        });
    }
    formattedData += "\n";
  }

  if (data.traffic) {
    formattedData += "TRAFFIC DATA:\n";
    if (data.traffic.dimensions && data.traffic.dimensions.length > 0) {
      const totalViews = data.traffic.dimensions.reduce((sum: number, day: any) => sum + (day.metrics.screenPageViews || 0), 0);
      const avgDaily = Math.round(totalViews / data.traffic.dimensions.length);
      formattedData += `Average daily page views: ${avgDaily}\n`;
      formattedData += `Total page views in period: ${totalViews}\n`;
    }
    formattedData += "\n";
  }

  if (data.audience) {
    formattedData += "AUDIENCE DATA:\n";
    if (data.audience.dimensions && data.audience.dimensions.length > 0) {
      formattedData += "Top countries:\n";
      data.audience.dimensions
        .sort((a: any, b: any) => (b.metrics.activeUsers || 0) - (a.metrics.activeUsers || 0))
        .slice(0, 5)
        .forEach((country: any, index: number) => {
          formattedData += `${index + 1}. ${country.value}: ${country.metrics.activeUsers || 0} users\n`;
        });
    }
    formattedData += "\n";
  }

  return formattedData;
}

export async function POST(request: NextRequest) {
  try {
    const { question } = await request.json();

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    // Default date range (last 30 days)
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const dateRange: DateRange = { startDate, endDate };

    // Determine what data to fetch
    const dataTypes = determineDataNeeds(question);
    
    // Fetch relevant GA4 data
    const ga4Data = await fetchRelevantData(dataTypes, dateRange);
    
    // Format data for GPT
    const formattedData = formatDataForGPT(ga4Data);

    // Send to OpenRouter
    const openrouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://gocodeoverland.com', // Required by OpenRouter
        'X-Title': 'GA4 Analytics Dashboard', // Optional but helpful
      },
      body: JSON.stringify({
        model: 'anthropic/claude-3-haiku', // Fast and affordable model
        messages: [
          {
            role: 'system',
            content: `You are an expert GA4 analytics consultant for GoCode Overland, a van conversion company. Your job is to analyze GA4 data and provide actionable insights and recommendations. 

            Always be specific, data-driven, and provide concrete next steps. Focus on:
            - SEO opportunities
            - Content performance optimization
            - User engagement improvements
            - Traffic growth strategies
            
            The user's website is gocodeoverland.com and focuses on van conversion content, products, and guides. When referring to specific pages, you can mention that they can click on links in the Content section to view them.
            
            Be conversational but professional. Give 2-3 specific, actionable recommendations when possible.`
          },
          {
            role: 'user',
            content: `Based on this GA4 data for gocodeoverland.com, please answer this question: "${question}"\n\nData:\n${formattedData}`
          }
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!openrouterResponse.ok) {
      const errorText = await openrouterResponse.text();
      console.error('OpenRouter API Error Details:', errorText);
      throw new Error(`OpenRouter API error: ${openrouterResponse.status} - ${errorText}`);
    }

    const openrouterData = await openrouterResponse.json();
    const response = openrouterData.choices[0]?.message?.content || 'Sorry, I could not process your question.';

    return NextResponse.json({ response });

  } catch (error) {
    console.error('VIBE API error:', error);
    return NextResponse.json(
      { error: 'Failed to process your question. Please try again.' },
      { status: 500 }
    );
  }
}