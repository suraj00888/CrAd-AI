import React from 'react';
import { RefreshCw } from 'lucide-react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-dark-700 rounded-full animate-spin border-t-primary-600"></div>
        <RefreshCw className="w-6 h-6 text-primary-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
      </div>
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Loading Market Data</h3>
        <p className="text-gray-400">Fetching real-time cryptocurrency information...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;