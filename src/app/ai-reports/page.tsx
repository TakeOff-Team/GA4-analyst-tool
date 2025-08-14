'use client';

import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Send, Download, Save, TrendingUp, BarChart3, PieChart as PieChartIcon, Activity, Users, Globe, Smartphone, Target, FileText, Zap } from 'lucide-react';

interface ChartData {
  title: string;
  chartType: 'line' | 'bar' | 'pie';
  data: any[];
  config: any;
}

const SEO_TEMPLATES = [
  {
    id: 'organic-traffic-trends',
    title: 'Organic Traffic Trends',
    description: 'Daily organic traffic over time',
    icon: TrendingUp,
    color: 'bg-blue-500'
  },
  {
    id: 'top-performing-pages',
    title: 'Top Performing Pages',
    description: 'Pages ranked by views',
    icon: BarChart3,
    color: 'bg-green-500'
  },
  {
    id: 'bounce-rate-analysis',
    title: 'Bounce Rate Analysis',
    description: 'Bounce rate vs traffic trends',
    icon: Activity,
    color: 'bg-orange-500'
  },
  {
    id: 'device-performance',
    title: 'Device Performance',
    description: 'User engagement by device',
    icon: Smartphone,
    color: 'bg-purple-500'
  },
  {
    id: 'geographic-distribution',
    title: 'Geographic Distribution',
    description: 'Traffic by country/region',
    icon: Globe,
    color: 'bg-indigo-500'
  },
  {
    id: 'blog-performance',
    title: 'Blog Performance',
    description: 'Blog post engagement metrics',
    icon: FileText,
    color: 'bg-pink-500'
  },
  {
    id: 'conversion-funnel',
    title: 'Conversion Analysis',
    description: 'Event counts and conversions',
    icon: Target,
    color: 'bg-red-500'
  }
];

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#f97316', '#06b6d4'];

export default function AIReports() {
  const [customDescription, setCustomDescription] = useState('');
  const [generatedChart, setGeneratedChart] = useState<ChartData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const generateChart = async (templateId?: string, description?: string) => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/generate-visual', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          customDescription: description,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate chart');
      }

      const data = await response.json();
      
      if (data.success) {
        setGeneratedChart(data.chart);
      } else {
        setError('Failed to generate chart');
      }
    } catch (err) {
      setError('Failed to generate chart. Please try again.');
      console.error('Chart generation error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customDescription.trim()) {
      generateChart(undefined, customDescription);
    }
  };

  const handleTemplateClick = (templateId: string) => {
    generateChart(templateId);
  };

  const renderChart = (chartData: ChartData) => {
    const { chartType, data, config, title } = chartData;

    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-500">
          No data available for this chart
        </div>
      );
    }

    const chartProps = {
      width: '100%',
      height: 400,
      data,
      margin: { top: 20, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis?.dataKey || 'date'} />
              <YAxis />
              <Tooltip />
              <Legend />
              {config.lines?.map((line: any, index: number) => (
                <Line
                  key={line.dataKey}
                  type="monotone"
                  dataKey={line.dataKey}
                  stroke={line.stroke || CHART_COLORS[index % CHART_COLORS.length]}
                  name={line.name}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={config.xAxis?.dataKey || 'name'} />
              <YAxis />
              <Tooltip />
              <Legend />
              {config.bars?.map((bar: any, index: number) => (
                <Bar
                  key={bar.dataKey}
                  dataKey={bar.dataKey}
                  fill={bar.fill || CHART_COLORS[index % CHART_COLORS.length]}
                  name={bar.name}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={120}
                fill="#8884d8"
                dataKey={config.dataKey || 'value'}
              >
                {data.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={config.colors?.[index % config.colors.length] || CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      default:
        return <div className="text-center text-gray-500">Unsupported chart type</div>;
    }
  };

  return (
    <DashboardLayout title="AI Report Generator">
      <div className="space-y-6">
        {/* Custom Description Input */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-blue-500" />
            Describe Your Chart
          </h3>
          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div>
              <textarea
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                placeholder="Example: Show me a line chart of daily active users for the last 30 days..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !customDescription.trim()}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Generating...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Generate Chart
                </>
              )}
            </button>
          </form>
        </div>

        {/* SEO Template Buttons */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-green-500" />
            Quick SEO Templates
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {SEO_TEMPLATES.map((template) => {
              const IconComponent = template.icon;
              return (
                <button
                  key={template.id}
                  onClick={() => handleTemplateClick(template.id)}
                  disabled={isLoading}
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-left transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${template.color}`}>
                      <IconComponent className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{template.title}</div>
                      <div className="text-sm text-gray-500">{template.description}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-800">{error}</div>
          </div>
        )}

        {/* Generated Chart Display */}
        {generatedChart && (
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{generatedChart.title}</h3>
              <div className="flex space-x-2">
                <button className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                  <Download className="w-4 h-4 mr-1" />
                  Export PNG
                </button>
                <button className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                  <Save className="w-4 h-4 mr-1" />
                  Save Report
                </button>
              </div>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              {renderChart(generatedChart)}
            </div>
          </div>
        )}

        {/* Loading State */}
        {isLoading && !generatedChart && (
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-gray-600">Generating your chart...</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}