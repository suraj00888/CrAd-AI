import React from 'react';
import { TrendingUp, Lightbulb, AlertTriangle } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';

const MarketInsights: React.FC = () => {
  const { marketInsights } = useCrypto();

  if (!marketInsights || marketInsights.length === 0) return null;

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive':
        return <TrendingUp className="w-5 h-5 text-green-400" />;
      case 'negative':
        return <AlertTriangle className="w-5 h-5 text-red-400" />;
      default:
        return <Lightbulb className="w-5 h-5 text-blue-400" />;
    }
  };

  const getSignificanceClass = (significance: string) => {
    switch (significance) {
      case 'HIGH':
        return 'status-high';
      case 'MEDIUM':
        return 'status-medium';
      case 'LOW':
        return 'status-low';
      default:
        return 'status-medium';
    }
  };

  const getTypeBorderColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'border-green-500/30';
      case 'negative':
        return 'border-red-500/30';
      default:
        return 'border-blue-500/30';
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-white mb-6">AI Market Insights</h2>
      <div className="space-y-4">
        {marketInsights.map((insight) => (
          <div
            key={insight.id}
            className={`p-4 bg-dark-700/50 rounded-lg border-l-4 ${getTypeBorderColor(insight.type)}`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                {getInsightIcon(insight.type)}
                <h3 className="text-lg font-semibold text-white">
                  {insight.title}
                </h3>
              </div>
              <div className={`status-badge ${getSignificanceClass(insight.significance)}`}>
                {insight.significance}
              </div>
            </div>
            
            <p className="text-gray-300 mb-4 leading-relaxed">
              {insight.description}
            </p>
            
            <div className="flex items-center justify-between text-sm text-gray-400">
              <span>Confidence: <span className="text-white font-medium">{insight.confidence}%</span></span>
              <span>Timeframe: <span className="text-white font-medium">{insight.timeframe}</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketInsights;