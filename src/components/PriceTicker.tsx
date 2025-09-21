import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useCrypto } from '../context/CryptoContext';

const PriceTicker: React.FC = () => {
  const { cryptoData } = useCrypto();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!cryptoData?.topCryptos) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % cryptoData.topCryptos.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [cryptoData]);

  if (!cryptoData?.topCryptos || cryptoData.topCryptos.length === 0) return null;

  const currentCrypto = cryptoData.topCryptos[currentIndex];
  const isPositive = currentCrypto.change24h >= 0;

  const formatPrice = (price: number) => {
    if (price >= 1000) return `$${price.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    if (price >= 1) return `$${price.toFixed(2)}`;
    return `$${price.toFixed(4)}`;
  };

  return (
    <div className="bg-dark-800/50 backdrop-blur-sm border-b border-dark-700 py-3">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center space-x-8">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              {currentCrypto.icon}
            </div>
            <div>
              <span className="text-white font-semibold">{currentCrypto.name}</span>
              <span className="text-gray-400 ml-2">({currentCrypto.symbol})</span>
            </div>
          </div>
          
          <div className="text-2xl font-bold text-white">
            {formatPrice(currentCrypto.price)}
          </div>
          
          <div className={`flex items-center space-x-1 ${
            isPositive ? 'text-green-400' : 'text-red-400'
          }`}>
            {isPositive ? (
              <TrendingUp className="w-5 h-5" />
            ) : (
              <TrendingDown className="w-5 h-5" />
            )}
            <span className="text-lg font-semibold">
              {isPositive ? '+' : ''}{currentCrypto.change24h.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceTicker;