import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { cryptoAPI, predictionsAPI, newsAPI } from '../services/api';

export interface CryptoData {
  marketCap: number;
  volume24h: number;
  btcDominance: number;
  topCryptos: Array<{
    id: string;
    name: string;
    symbol: string;
    price: number;
    change24h: number;
    marketCap: number;
    icon: string;
  }>;
}

export interface MarketSentiment {
  score: number;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  factors: string[];
}

export interface MarketInsight {
  id: string;
  title: string;
  description: string;
  confidence: number;
  timeframe: string;
  significance: 'HIGH' | 'MEDIUM' | 'LOW';
  type: 'positive' | 'negative' | 'neutral';
}

export interface NewsItem {
  id: string;
  title: string;
  description: string;
  source: string;
  timestamp: string;
  url: string;
}

interface CryptoContextType {
  cryptoData: CryptoData | null;
  marketSentiment: MarketSentiment | null;
  marketInsights: MarketInsight[];
  news: NewsItem[];
  loading: boolean;
  error: string | null;
  refreshData: () => void;
}

const CryptoContext = createContext<CryptoContextType | undefined>(undefined);

export const useCrypto = () => {
  const context = useContext(CryptoContext);
  if (context === undefined) {
    throw new Error('useCrypto must be used within a CryptoProvider');
  }
  return context;
};

interface CryptoProviderProps {
  children: ReactNode;
}

export const CryptoProvider: React.FC<CryptoProviderProps> = ({ children }) => {
  const [cryptoData, setCryptoData] = useState<CryptoData | null>(null);
  const [marketSentiment, setMarketSentiment] = useState<MarketSentiment | null>(null);
  const [marketInsights, setMarketInsights] = useState<MarketInsight[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [cryptoResponse, insightsResponse, newsResponse] = await Promise.all([
        cryptoAPI.getMarketData(),
        predictionsAPI.getInsights(),
        newsAPI.getLatest({ limit: 10 })
      ]);
      
      const crypto = cryptoResponse.data.data;
      const insights = insightsResponse.data.data;
      const newsData = newsResponse.data.data;
      
      setCryptoData({
        marketCap: crypto.marketCap,
        volume24h: crypto.volume24h,
        btcDominance: crypto.btcDominance,
        topCryptos: [] // Will be fetched separately
      });
      
      setMarketSentiment(insights.sentiment);
      setMarketInsights(insights.insights);
      setNews(newsData);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = () => {
    fetchData();
  };

  useEffect(() => {
    fetchData();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const value: CryptoContextType = {
    cryptoData,
    marketSentiment,
    marketInsights,
    news,
    loading,
    error,
    refreshData,
  };

  return (
    <CryptoContext.Provider value={value}>
      {children}
    </CryptoContext.Provider>
  );
};