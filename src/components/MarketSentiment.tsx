import React from 'react';
import { Brain } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';

const MarketSentiment: React.FC = () => {
  const { marketSentiment } = useCrypto();

  if (!marketSentiment) return null;

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'bullish':
        return 'sentiment-bullish';
      case 'bearish':
        return 'sentiment-bearish';
      default:
        return 'sentiment-neutral';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'bullish':
        return '📈';
      case 'bearish':
        return '📉';
      default:
        return '➡️';
    }
  };

  return (
    <div className="card">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-primary-600/20 rounded-lg flex items-center justify-center">
          <Brain className="w-6 h-6 text-primary-400" />
        </div>
        <h2 className="text-2xl font-bold text-white">AI Market Sentiment</h2>
        <div className={`status-badge ${getSentimentColor(marketSentiment.sentiment)}`}>
          <span className="mr-1">{getSentimentIcon(marketSentiment.sentiment)}</span>
          {marketSentiment.sentiment}
        </div>
      </div>

      {/* Sentiment Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-400">Sentiment Score</span>
          <span className="text-sm font-semibold text-white">
            {marketSentiment.score}/100
          </span>
        </div>
        <div className="w-full bg-dark-700 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${marketSentiment.score}%` }}
          />
        </div>
      </div>

      {/* Key Factors */}
      <div>
        <h3 className="text-sm font-medium text-gray-400 mb-3">Key Factors</h3>
        <div className="flex flex-wrap gap-2">
          {marketSentiment.factors.map((factor, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-dark-700 text-gray-300 text-sm rounded-full border border-dark-600"
            >
              {factor}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MarketSentiment;