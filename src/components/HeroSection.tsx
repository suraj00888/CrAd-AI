import React from 'react';
import { Brain, TrendingUp, Shield } from 'lucide-react';

const HeroSection: React.FC = () => {
  return (
    <div className="text-center py-12">
      <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
        <span className="gradient-text">AI-Powered</span> Crypto Intelligence
      </h1>
      <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
        Real-time market analysis, AI insights, and comprehensive news to guide your investment decisions
      </p>
      
      {/* Feature Icons */}
      <div className="flex justify-center space-x-12 mb-8">
        <div className="flex flex-col items-center space-y-2">
          <div className="w-12 h-12 bg-primary-600/20 rounded-full flex items-center justify-center">
            <Brain className="w-6 h-6 text-primary-400" />
          </div>
          <span className="text-sm text-gray-400">AI Analysis</span>
        </div>
        
        <div className="flex flex-col items-center space-y-2">
          <div className="w-12 h-12 bg-green-600/20 rounded-full flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-green-400" />
          </div>
          <span className="text-sm text-gray-400">Real-time Data</span>
        </div>
        
        <div className="flex flex-col items-center space-y-2">
          <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <span className="text-sm text-gray-400">Secure & Reliable</span>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;