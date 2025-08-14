import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatNumber, formatPercentage } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: number;
  previousValue?: number;
  changePercent?: number;
  format?: 'number' | 'percentage' | 'duration';
  icon?: React.ReactNode;
}

export default function MetricCard({
  title,
  value,
  previousValue,
  changePercent,
  format = 'number',
  icon,
}: MetricCardProps) {
  const formatValue = (val: number) => {
    switch (format) {
      case 'percentage':
        return formatPercentage(val);
      case 'duration':
        return `${Math.floor(val / 60)}:${Math.floor(val % 60).toString().padStart(2, '0')}`;
      default:
        return formatNumber(val);
    }
  };

  const isPositive = changePercent ? changePercent > 0 : false;
  const isNegative = changePercent ? changePercent < 0 : false;

  return (
    <div className="metric-card bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{formatValue(value)}</p>
          
          {changePercent !== undefined && (
            <div className="flex items-center mt-2">
              {isPositive && <TrendingUp className="w-4 h-4 text-green-500 mr-1" />}
              {isNegative && <TrendingDown className="w-4 h-4 text-red-500 mr-1" />}
              <span
                className={`text-sm font-medium ${
                  isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                {changePercent > 0 ? '+' : ''}{changePercent.toFixed(1)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">vs previous period</span>
            </div>
          )}
        </div>
        
        {icon && (
          <div className="ml-4 p-3 bg-primary/10 rounded-lg">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}