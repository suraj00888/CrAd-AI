import React from 'react';
import { TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';
import PriceChart from './PriceChart';

const MarketOverview: React.FC = () => {
  const { cryptoData } = useCrypto();

  if (!cryptoData) return null;

  // Generate mock price history for the chart
  const generatePriceHistory = (basePrice: number, days: number = 7) => {
    const history = [];
    const now = new Date();
    
    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Add some realistic price variation
      const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
      const price = basePrice * (1 + variation);
      
      history.push({
        time: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        price: price
      });
    }
    
    return history;
  };

  const btcHistory = generatePriceHistory(cryptoData.topCryptos[0]?.price || 50000);
  const totalMarketCap = cryptoData.marketCap;
  const volume24h = cryptoData.volume24h;
  const btcDominance = cryptoData.btcDominance;

  const formatNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
    return `$${num.toLocaleString()}`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Market Stats */}
      <div className="space-y-6">
        <div className="card">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center">
            <Activity className="w-6 h-6 text-primary-400 mr-2" />
            Market Overview
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-dark-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <DollarSign className="w-5 h-5 text-blue-400" />
                <span className="text-gray-300">Total Market Cap</span>
              </div>
              <span className="text-xl font-bold text-white">
                {formatNumber(totalMarketCap)}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-dark-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-gray-300">24h Volume</span>
              </div>
              <span className="text-xl font-bold text-white">
                {formatNumber(volume24h)}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-dark-700/50 rounded-lg">
              <div className="flex items-center space-x-3">
                <TrendingDown className="w-5 h-5 text-orange-400" />
                <span className="text-gray-300">BTC Dominance</span>
              </div>
              <span className="text-xl font-bold text-white">
                {btcDominance.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Price Chart */}
      <div className="card">
        <h3 className="text-xl font-bold text-white mb-4 flex items-center">
          <TrendingUp className="w-6 h-6 text-primary-400 mr-2" />
          Bitcoin Price Trend
        </h3>
        <PriceChart data={btcHistory} color="#f7931a" height={250} />
      </div>
    </div>
  );
};

export default MarketOverview;