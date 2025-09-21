import React from 'react';
import HeroSection from './HeroSection';
import KeyMetrics from './KeyMetrics';
import MarketOverview from './MarketOverview';
import TopCryptos from './TopCryptos';
import MarketSentiment from './MarketSentiment';
import MarketInsights from './MarketInsights';
import MarketNews from './MarketNews';
import LoadingSpinner from './LoadingSpinner';
import ErrorMessage from './ErrorMessage';
import { useCrypto } from '../context/CryptoContext';

const Dashboard: React.FC = () => {
  const { loading, error } = useCrypto();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <HeroSection />
      
      {/* Key Metrics */}
      <KeyMetrics />
      
      {/* Market Overview with Chart */}
      <MarketOverview />
      
      {/* Top Cryptocurrencies */}
      <TopCryptos />
      
      {/* AI Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          <MarketSentiment />
          <MarketInsights />
        </div>
        
        {/* Right Column */}
        <div>
          <MarketNews />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;