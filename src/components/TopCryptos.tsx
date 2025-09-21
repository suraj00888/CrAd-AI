import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';

const TopCryptos: React.FC = () => {
  const { cryptoData } = useCrypto();

  if (!cryptoData) return null;

  const formatPrice = (price: number) => {
    if (price >= 1000) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    if (price >= 1) return `$${price.toFixed(2)}`;
    return `$${price.toFixed(4)}`;
  };

  const formatChange = (change: number) => {
    const isPositive = change >= 0;
    return {
      value: `${isPositive ? '+' : ''}${change.toFixed(2)}%`,
      isPositive
    };
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-white mb-6">Top Cryptocurrencies</h2>
      <div className="space-y-4">
        {cryptoData.topCryptos.map((crypto, index) => {
          const change = formatChange(crypto.change24h);
          
          return (
            <div
              key={crypto.id}
              className="flex items-center justify-between p-4 bg-dark-700/50 rounded-lg hover:bg-dark-700 transition-colors duration-200"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold">
                  {crypto.icon}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{crypto.name}</h3>
                  <p className="text-sm text-gray-400">{crypto.symbol}</p>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-lg font-semibold text-white">
                  {formatPrice(crypto.price)}
                </div>
                <div className={`flex items-center space-x-1 ${
                  change.isPositive ? 'text-green-400' : 'text-red-400'
                }`}>
                  {change.isPositive ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span className="text-sm font-medium">{change.value}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TopCryptos;