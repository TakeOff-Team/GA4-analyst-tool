export interface MetricData {
  name: string;
  value: number;
  previousValue?: number;
  change?: number;
  changePercent?: number;
}

export interface DimensionData {
  dimension: string;
  value: string;
  metrics: { [key: string]: number };
}

export interface DateRange {
  startDate: string;
  endDate: string;
  label?: string;
}

export interface AnalyticsResponse {
  metrics: MetricData[];
  dimensions?: DimensionData[];
  dateRange: DateRange;
}

export interface TrafficData {
  users: number;
  sessions: number;
  pageViews: number;
  engagementRate: number;
  bounceRate: number;
  avgSessionDuration: number;
}

export interface ContentData {
  pageTitle: string;
  pagePath: string;
  pageViews: number;
  uniquePageViews: number;
  avgTimeOnPage: number;
  bounceRate: number;
}

export interface AudienceData {
  country: string;
  users: number;
  sessions: number;
  engagementRate: number;
}

export interface DeviceData {
  deviceCategory: string;
  users: number;
  sessions: number;
  engagementRate: number;
}

export interface ConversionData {
  eventName: string;
  eventCount: number;
  conversionRate: number;
  revenue?: number;
}