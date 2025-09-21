import React from 'react';
import { DollarSign, BarChart3, TrendingUp } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';

const KeyMetrics: React.FC = () => {
  const { cryptoData } = useCrypto();

  if (!cryptoData) return null;

  const formatNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  const metrics = [
    {
      title: 'Total Market Cap',
      value: formatNumber(cryptoData.marketCap),
      icon: DollarSign,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
      borderColor: 'border-blue-500/30'
    },
    {
      title: '24h Volume',
      value: formatNumber(cryptoData.volume24h),
      icon: BarChart3,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
      borderColor: 'border-green-500/30'
    },
    {
      title: 'BTC Dominance',
      value: `${cryptoData.btcDominance.toFixed(1)}%`,
      icon: TrendingUp,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/20',
      borderColor: 'border-orange-500/30'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {metrics.map((metric, index) => (
        <div
          key={index}
          className={`card card-hover ${metric.bgColor} ${metric.borderColor} border`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-gray-400">{metric.title}</h3>
            <div className={`p-2 rounded-lg ${metric.bgColor}`}>
              <metric.icon className={`w-5 h-5 ${metric.color}`} />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">
            {metric.value}
          </div>
        </div>
      ))}
    </div>
  );
};

export default KeyMetrics;