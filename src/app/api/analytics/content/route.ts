import { NextRequest, NextResponse } from 'next/server';
import { getContentData } from '@/lib/ga4';
import { DateRange } from '@/types/analytics';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const blogOnly = searchParams.get('blogOnly') === 'true';

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    const dateRange: DateRange = { startDate, endDate };
    const data = await getContentData(dateRange, blogOnly);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Content API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch content data' },
      { status: 500 }
    );
  }
}