import { NextRequest, NextResponse } from 'next/server';
import { getDeviceData } from '@/lib/ga4';
import { DateRange } from '@/types/analytics';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'startDate and endDate are required' },
        { status: 400 }
      );
    }

    const dateRange: DateRange = { startDate, endDate };
    const data = await getDeviceData(dateRange);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Devices API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch device data' },
      { status: 500 }
    );
  }
}