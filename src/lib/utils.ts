import { format, subDays, startOfQuarter, endOfQuarter, startOfYear, endOfYear, startOfMonth } from 'date-fns';
import { DateRange } from '@/types/analytics';

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toLocaleString();
}

export function formatPercentage(num: number): string {
  return (num * 100).toFixed(2) + '%';
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function getDateRangeOptions(): { label: string; value: DateRange }[] {
  const today = new Date();
  const yesterday = subDays(today, 1);
  
  return [
    {
      label: 'Today',
      value: {
        startDate: format(today, 'yyyy-MM-dd'),
        endDate: format(today, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'Yesterday',
      value: {
        startDate: format(yesterday, 'yyyy-MM-dd'),
        endDate: format(yesterday, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'Last 7 days',
      value: {
        startDate: format(subDays(today, 7), 'yyyy-MM-dd'),
        endDate: format(yesterday, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'Last 30 days',
      value: {
        startDate: format(subDays(today, 30), 'yyyy-MM-dd'),
        endDate: format(yesterday, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'Last 90 days',
      value: {
        startDate: format(subDays(today, 90), 'yyyy-MM-dd'),
        endDate: format(yesterday, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'Month to Date',
      value: {
        startDate: format(startOfMonth(today), 'yyyy-MM-dd'),
        endDate: format(today, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'This quarter',
      value: {
        startDate: format(startOfQuarter(today), 'yyyy-MM-dd'),
        endDate: format(today, 'yyyy-MM-dd'),
      },
    },
    {
      label: 'This year',
      value: {
        startDate: format(startOfYear(today), 'yyyy-MM-dd'),
        endDate: format(today, 'yyyy-MM-dd'),
      },
    },
  ];
}

export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
}