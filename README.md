# GA4 Analyst Dashboard

A comprehensive, live Google Analytics 4 dashboard with modern design and automated reporting capabilities.

## Features

### Core Analytics Platform
- **Multi-page dashboard** with Overview, Traffic, Content, Audience, Conversions, and Devices
- **Real-time Google Analytics 4 integration** with robust error handling
- **Flexible date range selection** (today, last 7/30/90 days, custom ranges, quarters, years)
- **Comprehensive metrics tracking** (users, sessions, pageviews, engagement rates, bounce rates)
- **Interactive data visualization** with charts and tables

### Modern Design System
- **Dark sidebar navigation** with light content areas for optimal contrast
- **Cohesive color palette** (primary blue `#0066ff`, accent teal `#00c896`)
- **Modern typography** and spacing system using Tailwind CSS
- **Responsive design** that works seamlessly across all devices
- **Micro-interactions** and hover effects for enhanced user experience

### Technical Infrastructure
- **Next.js 14** with App Router and TypeScript
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **Google Analytics Data API** for real-time data
- **Vercel-ready** for easy deployment

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Google Analytics 4 property set up
- Google Cloud Project with Analytics Reporting API enabled
- Service account with GA4 access

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd "GA4 Analyst Tool"
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```

3. **Configure your `.env.local`:**
   ```env
   GA4_PROPERTY_ID=your_ga4_property_id
   GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
   SENDGRID_API_KEY=your_sendgrid_api_key (optional, for email reports)
   FROM_EMAIL=your_email@domain.com (optional, for email reports)
   ```

4. **Add your service account JSON:**
   - Place your `service-account.json` file in the root directory
   - Ensure it has the necessary GA4 permissions

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to `http://localhost:3000`

## Pages Overview

### 📊 Overview
- Key metrics dashboard with active users, sessions, page views
- Engagement rate and bounce rate tracking
- Summary statistics and recent activity

### 📈 Traffic
- Traffic trends with interactive line charts
- Daily breakdown of users, sessions, and page views
- Engagement rate analysis over time

### 📄 Content
- Top performing pages analysis
- Page views, time on page, and bounce rate metrics
- Content performance insights with visual charts

### 🌍 Audience
- Geographic audience distribution
- Country-based user analysis with pie charts
- Engagement rates by location

### 🎯 Conversions
- Conversion events tracking
- Revenue and conversion rate analysis
- Event performance metrics

### 📱 Devices
- Device category breakdown (mobile, desktop, tablet)
- User distribution across device types
- Device-specific engagement metrics

### 📧 Reports
- Automated email reporting system (planned)
- SendGrid integration for reliable delivery
- Scheduled reports with custom templates

### ⚙️ Settings
- Configuration management
- Environment variable overview
- Dashboard preferences

## API Endpoints

All analytics data is served through REST API endpoints:

- `GET /api/analytics/overview` - Overview metrics
- `GET /api/analytics/traffic` - Traffic data with date breakdown
- `GET /api/analytics/content` - Content performance data
- `GET /api/analytics/audience` - Audience and geographic data
- `GET /api/analytics/conversions` - Conversion events data
- `GET /api/analytics/devices` - Device category data

### Query Parameters
- `startDate` (required): Start date in YYYY-MM-DD format
- `endDate` (required): End date in YYYY-MM-DD format

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Upload service account JSON as a file or encode as base64
4. Deploy automatically on push

### Other Platforms
The application is a standard Next.js app and can be deployed to any platform supporting Node.js.

## Development

### Project Structure
```
src/
├── app/                 # Next.js app router pages
├── components/          # Reusable React components
├── lib/                # Utility functions and GA4 client
├── types/              # TypeScript type definitions
```

### Key Components
- `DashboardLayout` - Main layout with sidebar and date picker
- `MetricCard` - Reusable metric display component
- `Sidebar` - Navigation sidebar component
- `DateRangePicker` - Date range selection component

### Adding New Metrics
1. Add new metric to GA4 API call in `src/lib/ga4.ts`
2. Update TypeScript types in `src/types/analytics.ts`
3. Create or update API endpoint in `src/app/api/analytics/`
4. Add visualization to relevant page component

## Troubleshooting

### Common Issues

**"Failed to fetch data" errors:**
- Verify GA4_PROPERTY_ID is correct
- Check service account permissions
- Ensure Analytics Reporting API is enabled

**Charts not rendering:**
- Check browser console for errors
- Verify data format matches chart expectations
- Ensure Recharts is properly installed

**Date range issues:**
- GA4 has a 24-48 hour delay for some data
- Use yesterday as end date for most reliable data
- Check date format is YYYY-MM-DD

## License

MIT License. See LICENSE file for details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## Support

For issues and questions, please open an issue on GitHub or refer to the Google Analytics Reporting API documentation.