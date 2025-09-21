import React from 'react';
import { ExternalLink, TrendingUp } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';

const MarketNews: React.FC = () => {
  const { news } = useCrypto();

  if (!news || news.length === 0) return null;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Latest Market News</h2>
        <TrendingUp className="w-6 h-6 text-gray-400" />
      </div>
      
      <div className="space-y-4">
        {news.map((item) => (
          <div
            key={item.id}
            className="p-4 bg-dark-700/50 rounded-lg hover:bg-dark-700 transition-colors duration-200 group"
          >
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors duration-200">
                {item.title}
              </h3>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors duration-200" />
            </div>
            
            <p className="text-gray-300 mb-3 leading-relaxed">
              {item.description}
            </p>
            
            <div className="flex items-center justify-between">
              <span className="px-2 py-1 bg-primary-600/20 text-primary-400 text-xs rounded-full border border-primary-500/30">
                {item.source}
              </span>
              <span className="text-sm text-gray-400">{item.timestamp}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketNews;